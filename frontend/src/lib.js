import {createClient} from "@supabase/supabase-js";
export const supabase=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY);
export async function api(path,opts={}){
  const {data}=await supabase.auth.getSession();
  const r=await fetch(path,{...opts,headers:{"Content-Type":"application/json",Authorization:`Bearer ${data.session?.access_token}`}});
  if(!r.ok)throw new Error((await r.json().catch(()=>({}))).detail||"Request failed");
  return r.json();
}
export const fmt=b=>{if(!b)return"0 B";const u=["B","KB","MB","GB","TB"];const i=Math.min(4,Math.floor(Math.log(b)/Math.log(1024)));return(b/1024**i).toFixed(i?1:0)+" "+u[i]};
export function uploadToS3(url,file,type,onProgress){
  return new Promise((res,rej)=>{const x=new XMLHttpRequest();x.open("PUT",url);x.setRequestHeader("Content-Type",type);
  x.upload.onprogress=e=>e.lengthComputable&&onProgress(Math.round(e.loaded/e.total*100));
  x.onload=()=>x.status<300?res():rej(new Error("S3 upload failed"));x.onerror=()=>rej(new Error("Network error"));x.send(file)});
}
