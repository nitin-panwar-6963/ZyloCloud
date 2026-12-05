import gzip, json, os, time, urllib.parse, urllib.request, boto3
s3 = boto3.client("s3")
URL, KEY, OUT = os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"], os.environ["COMPRESSED_BUCKET"]
H = {"apikey": KEY, "Authorization": f"Bearer {KEY}", "Content-Type": "application/json", "Prefer": "return=representation"}

def rest(method, path, body=None):
    req = urllib.request.Request(f"{URL}/rest/v1/{path}", method=method, headers=H, data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read() or "[]")

def handler(event, _):
    for rec in event["Records"]:
        bucket, key = rec["s3"]["bucket"]["name"], urllib.parse.unquote_plus(rec["s3"]["object"]["key"])
        rows = rest("GET", f"files?raw_s3_key=eq.{urllib.parse.quote(key)}&select=id,user_id,original_size")
        if not rows: continue
        f = rows[0]; start = time.time()
        # idempotency: only one invocation can move uploading -> processing
        claimed = rest("PATCH", f"files?id=eq.{f['id']}&status=eq.uploading", {"status": "processing"})
        if not claimed: continue
        try:
            data = s3.get_object(Bucket=bucket, Key=key)["Body"].read()
            gz = gzip.compress(data, 9); ckey = key + ".gz"
            s3.put_object(Bucket=OUT, Key=ckey, Body=gz, ContentType="application/gzip")
            size = len(data)
            rest("PATCH", f"files?id=eq.{f['id']}", {"status": "compressed", "compressed_s3_key": ckey, "original_size": size, "compressed_size": len(gz),
                 "compression_ratio": round(len(gz) / size, 4) if size else 1, "storage_saved": size - len(gz), "compressed_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
            status = "compressed"
        except Exception as e:
            print("error", e); rest("PATCH", f"files?id=eq.{f['id']}", {"status": "failed"}); status = "failed"
        rest("POST", "compression_history", {"user_id": f["user_id"], "file_id": f["id"], "processing_time": round(time.time() - start, 3), "status": status})
