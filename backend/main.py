import os
import re
import uuid
from collections import Counter

import boto3
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
from supabase import create_client

load_dotenv()
sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_KEY"])
s3 = boto3.client("s3", region_name=os.environ["AWS_REGION"])
RAW, COMP = os.environ["RAW_BUCKET"], os.environ["COMPRESSED_BUCKET"]
MAX = int(os.getenv("MAX_FILE_MB", "50")) * 1024 * 1024
ALLOWED = {"pdf", "txt", "csv", "json", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "png", "jpg", "jpeg", "svg", "zip", "log", "md", "xml", "sql"}
app = FastAPI(title="CloudZip")
app.add_middleware(CORSMiddleware, allow_origins=[os.getenv("CORS_ORIGIN", "http://localhost:5173")], allow_methods=["*"], allow_headers=["*"])
bearer = HTTPBearer()


def user(c: HTTPAuthorizationCredentials = Depends(bearer)):  # noqa: B008
    try:
        return sb.auth.get_user(c.credentials).user.id
    except Exception:  # noqa: BLE001
        raise HTTPException(401, "Invalid or expired token")


def owned(fid, uid):
    r = sb.table("files").select("*").eq("id", fid).eq("user_id", uid).execute().data
    if not r:
        raise HTTPException(404, "File not found")
    return r[0]


class UploadReq(BaseModel):
    filename: str
    size: int
    content_type: str = "application/octet-stream"


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/upload")
def upload(r: UploadReq, uid: str = Depends(user)):  # noqa: B008
    name = re.sub(r"[^\w.\- ]", "_", r.filename)[:200]
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in ALLOWED:
        raise HTTPException(400, f"File type .{ext} not allowed")
    if r.size <= 0 or r.size > MAX:
        raise HTTPException(400, f"File must be between 1 byte and {MAX // 1048576} MB")
    fid = str(uuid.uuid4())
    key = f"{uid}/{fid}/{name}"
    row = sb.table("files").insert({"id": fid, "user_id": uid, "original_filename": name, "raw_s3_key": key, "original_size": r.size, "status": "uploading"}).execute().data[0]
    url = s3.generate_presigned_url("put_object", Params={"Bucket": RAW, "Key": key, "ContentType": r.content_type}, ExpiresIn=600)
    return {"file": row, "upload_url": url, "content_type": r.content_type}


@app.get("/api/files")
def files(uid: str = Depends(user)):  # noqa: B008
    return sb.table("files").select("*").eq("user_id", uid).order("uploaded_at", desc=True).execute().data


@app.get("/api/files/{fid}")
def one(fid: str, uid: str = Depends(user)):  # noqa: B008
    return owned(fid, uid)


@app.delete("/api/files/{fid}")
def delete(fid: str, uid: str = Depends(user)):  # noqa: B008
    f = owned(fid, uid)
    s3.delete_object(Bucket=RAW, Key=f["raw_s3_key"])
    if f["compressed_s3_key"]:
        s3.delete_object(Bucket=COMP, Key=f["compressed_s3_key"])
    sb.table("files").delete().eq("id", fid).execute()
    return {"deleted": True}


def presign(bucket, key, name):
    return s3.generate_presigned_url("get_object", Params={"Bucket": bucket, "Key": key, "ResponseContentDisposition": f'attachment; filename="{name}"'}, ExpiresIn=300)


@app.get("/api/files/{fid}/download")
def dl(fid: str, uid: str = Depends(user)):  # noqa: B008
    f = owned(fid, uid)
    if f["status"] != "compressed" or not f["compressed_s3_key"]:
        raise HTTPException(409, "Compression not finished")
    return {"url": presign(COMP, f["compressed_s3_key"], f["original_filename"] + ".gz")}


@app.get("/api/files/{fid}/download-original")
def dlo(fid: str, uid: str = Depends(user)):  # noqa: B008
    f = owned(fid, uid)
    if f["status"] == "uploading":
        raise HTTPException(409, "Upload not finished")
    return {"url": presign(RAW, f["raw_s3_key"], f["original_filename"])}


@app.get("/api/analytics")
def analytics(uid: str = Depends(user)):  # noqa: B008
    fs = sb.table("files").select("*").eq("user_id", uid).execute().data
    done = [f for f in fs if f["status"] == "compressed"]
    orig = sum(f["original_size"] for f in done)
    comp = sum(f["compressed_size"] or 0 for f in done)
    month = {}
    for f in done:
        m = f["uploaded_at"][:7]
        d = month.setdefault(m, {"month": m, "original": 0, "compressed": 0})
        d["original"] += f["original_size"]
        d["compressed"] += f["compressed_size"] or 0
    types = Counter((f["original_filename"].rsplit(".", 1)[-1].lower() if "." in f["original_filename"] else "none") for f in fs)
    activity = Counter(f["uploaded_at"][:10] for f in fs)
    return {
        "total_files": len(fs),
        "original_storage": orig,
        "compressed_storage": comp,
        "storage_saved": orig - comp,
        "savings_percent": round((orig - comp) / orig * 100, 1) if orig else 0,
        "monthly": sorted(month.values(), key=lambda x: x["month"]),
        "types": [{"type": k, "count": v} for k, v in types.items()],
        "activity": [{"date": k, "count": v} for k, v in sorted(activity.items())],
    }


@app.get("/api/compression/history")
def history(uid: str = Depends(user)):  # noqa: B008
    return sb.table("compression_history").select("*, files(original_filename)").eq("user_id", uid).order("created_at", desc=True).limit(100).execute().data
