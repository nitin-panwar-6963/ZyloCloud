import {useEffect,useState} from "react";
import {Navigate,NavLink,Route,Routes,useNavigate} from "react-router-dom";
import {BarChart,Bar,XAxis,YAxis,Tooltip,Legend,CartesianGrid,ResponsiveContainer,PieChart,Pie,Cell,LineChart,Line} from "recharts";
import {Home,File as FileIcon,Settings,LogOut,Mail,Lock,Eye,EyeOff,Download,Trash2,Database,Minimize2,CheckCircle2,BarChart3,X,Zap,ShieldCheck,UploadCloud,FolderOpen} from "lucide-react";
import {supabase,api,fmt,uploadToS3} from "./lib";
import Cloud,{Logo} from "./Cloud";

const PILL={compressed:"bg-violet-100 text-violet-700",uploading:"bg-emerald-100 text-emerald-700",processing:"bg-amber-100 text-amber-700",failed:"bg-red-100 text-red-700"};
const Pill=({s})=><span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${PILL[s]||PILL.uploading}`}>{s}</span>;

function Login(){
  const [mode,setMode]=useState("in"),[email,setEmail]=useState(""),[pw,setPw]=useState(""),[name,setName]=useState(""),[show,setShow]=useState(false),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[canResend,setCanResend]=useState(false);
  useEffect(()=>{const d=new URLSearchParams(location.hash.slice(1)).get("error_description");if(d){setMsg(d+". Enter your email and press Resend verification email.");setCanResend(true);history.replaceState(null,"",location.pathname)}},[]);
  const submit=async e=>{e.preventDefault();setBusy(true);setMsg("");
    const r=mode==="in"?await supabase.auth.signInWithPassword({email,password:pw}):await supabase.auth.signUp({email,password:pw,options:{data:{full_name:name},emailRedirectTo:location.origin}});
    setBusy(false);if(r.error){setMsg(r.error.message);if(/confirm/i.test(r.error.message))setCanResend(true)}else if(mode==="up"){setMsg("Check your email and open the newest verification link.");setCanResend(true)}};
  const forgot=async()=>{if(!email)return setMsg("Enter your email first.");const r=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin});setMsg(r.error?r.error.message:"Password reset email sent.")};
  const resend=async()=>{if(!email)return setMsg("Enter your email first.");const r=await supabase.auth.resend({type:"signup",email,options:{emailRedirectTo:location.origin}});setMsg(r.error?r.error.message:"Verification email sent. Open the newest email.")};
  const F=[[Zap,"Smart Compression","Reduce file size instantly"],[ShieldCheck,"Secure Storage","Your files are always protected"],[UploadCloud,"Cloud Access","Get your files from anywhere"]];
  return(<div className="min-h-screen grid lg:grid-cols-2" style={{background:"linear-gradient(135deg,#F5F3FF,#FFFFFF 50%,#EDE9FE)"}}>
    <div className="hidden lg:flex flex-col justify-between p-12"><Logo size="text-2xl"/>
      <div><h1 className="text-5xl font-extrabold leading-tight">Compress. Store. Access.<br/><span className="text-[#6D28D9]">Anywhere.</span></h1>
        <p className="mt-4 text-slate-500 max-w-md">Your secure cloud file compression platform for smarter storage and easy access.</p>
        <div className="mt-8 space-y-4">{F.map(([I,t,d])=><div key={t} className="flex items-center gap-4"><span className="p-3 rounded-xl bg-violet-100 text-[#6D28D9]"><I size={20}/></span><div><div className="font-semibold">{t}</div><div className="text-sm text-slate-500">{d}</div></div></div>)}</div></div>
      <Cloud className="w-56 self-center"/></div>
    <div className="flex items-center justify-center p-6">
    <form onSubmit={submit} className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md space-y-4">
      <div className="flex justify-center"><Logo size="text-2xl"/></div>
      <div className="text-center"><h1 className="text-2xl font-extrabold">{mode==="in"?"Welcome Back!":"Create your account"}</h1><p className="text-slate-500 text-sm">{mode==="in"?"Sign in to your account to continue":"Sign up to start compressing files"}</p></div>
      {mode==="up"&&<input className="inp" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} required/>}
      <label className="relative block"><Mail size={18} className="absolute left-3 top-3.5 text-slate-500"/><input className="inp pl-10" type="email" placeholder="Email Address" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
      <label className="relative block"><Lock size={18} className="absolute left-3 top-3.5 text-slate-500"/><input className="inp pl-10 pr-10" type={show?"text":"password"} placeholder="Password" minLength={6} value={pw} onChange={e=>setPw(e.target.value)} required/>
        <button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-3 text-slate-500">{show?<Eye size={20}/>:<EyeOff size={20}/>}</button></label>
      <div className="flex justify-between text-sm"><label className="flex gap-2 items-center"><input type="checkbox"/>Remember me</label><button type="button" onClick={forgot} className="text-[#6D28D9] font-medium">Forgot Password?</button></div>
      {msg&&<p className="text-sm text-[#6D28D9] bg-violet-50 rounded-lg p-3">{msg}</p>}
      {canResend&&<button type="button" onClick={resend} className="text-sm text-[#6D28D9] font-semibold underline">Resend verification email</button>}
      <button className="btn w-full" disabled={busy}>{mode==="in"?"Sign In →":"Sign Up →"}</button>
      <div className="text-center text-xs text-slate-500">or continue with</div>
      <button type="button" className="inp flex justify-center gap-2 font-medium" onClick={()=>supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin}})}>
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.7 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6C12.3 13.5 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z"/><path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.4-5.7c-2 1.4-4.7 2.3-7.8 2.3-6.4 0-11.7-4-13.6-9.9l-7.8 6C6.5 42.6 14.6 48 24 48z"/></svg>Continue with Google</button>
      <p className="text-sm text-center text-slate-500">{mode==="in"?"Don't have an account? ":"Have an account? "}<button type="button" className="text-[#6D28D9] font-semibold" onClick={()=>setMode(mode==="in"?"up":"in")}>{mode==="in"?"Sign Up":"Sign In"}</button></p>
    </form></div></div>);
}

function Shell({children,name,email}){
  const nav=useNavigate();
  const L=({to,i:I,t})=><NavLink to={to} end className={({isActive})=>`flex items-center gap-3 px-4 py-3 rounded-xl whitespace-nowrap ${isActive?"bg-[#6D28D9] text-white font-semibold":"text-slate-600 hover:bg-violet-50"}`}><I size={18}/>{t}</NavLink>;
  return(<div className="min-h-screen md:flex"><aside className="bg-white border-r border-[#E9E5FF] md:w-64 p-4 flex md:flex-col gap-1 md:sticky md:top-0 md:h-screen overflow-x-auto">
    <div className="hidden md:flex justify-center my-4 mb-8"><Logo/></div>
    <L to="/" i={Home} t="Dashboard"/><L to="/upload" i={UploadCloud} t="Upload Files"/><L to="/files" i={FolderOpen} t="My Files"/><L to="/analytics" i={BarChart3} t="Analytics"/><L to="/settings" i={Settings} t="Settings"/>
    <div className="md:mt-auto md:border-t md:border-[#E9E5FF] md:pt-4 flex md:flex-col gap-2">
      <div className="hidden md:flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-[#6D28D9] text-white flex items-center justify-center font-bold">{(name||"?")[0].toUpperCase()}</div><div className="min-w-0"><div className="font-semibold truncate">{name}</div><div className="text-xs text-slate-500 truncate">{email}</div></div></div>
      <button onClick={async()=>{await supabase.auth.signOut();nav("/")}} className="flex items-center gap-3 px-4 py-2.5 text-slate-600 whitespace-nowrap"><LogOut size={18}/>Logout</button></div></aside>
    <main className="flex-1 p-6 space-y-6 min-w-0">{children}</main></div>);
}

const Stat=({i:I,t,v,c,g})=><div className="card p-4"><div className="flex items-center gap-3 text-sm text-slate-600"><span className={`p-2 rounded-lg ${c}`}><I size={16}/></span>{t}</div><div className={`text-2xl font-bold mt-2 ${g?"text-emerald-600":""}`}>{v}</div></div>;

async function download(id,orig){try{const {url}=await api(`/api/files/${id}/download${orig?"-original":""}`);window.open(url)}catch(e){alert(e.message)}}

function FileTable({files,onDelete,onOpen}){
  return(<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-3">File Name</th><th>Original</th><th>Compressed</th><th>Saved</th><th>Status</th><th></th></tr></thead><tbody>
    {files.map(f=><tr key={f.id} className="border-t border-[#E2E8F0]"><td className="p-3 flex items-center gap-2"><FileIcon size={16} className="text-[#6D28D9]"/>{onOpen?<button className="hover:underline text-left" onClick={()=>onOpen(f.id)}>{f.original_filename}</button>:f.original_filename}</td><td>{fmt(f.original_size)}</td><td>{f.compressed_size?fmt(f.compressed_size):"—"}</td><td>{f.storage_saved!=null?fmt(f.storage_saved):"—"}</td><td><Pill s={f.status}/></td>
    <td className="space-x-2 whitespace-nowrap"><button title="Download original" onClick={()=>download(f.id,true)}><Download size={16}/></button>
    <button title="Download compressed (.gz)" disabled={f.status!=="compressed"} onClick={()=>download(f.id)} className="text-[#6D28D9] disabled:opacity-30"><Minimize2 size={16}/></button>
    {onDelete&&<button title="Delete" onClick={()=>onDelete(f.id)} className="text-red-500"><Trash2 size={16}/></button>}</td></tr>)}
    {!files.length&&<tr><td colSpan="6" className="p-6 text-center text-slate-400">No files yet.</td></tr>}</tbody></table></div>);
}

function Uploader({onDone}){
  const [items,setItems]=useState([]),[drag,setDrag]=useState(false);
  const setP=(i,p)=>setItems(a=>a.map((x,j)=>j===i?{...x,...p}:x));
  const run=async list=>{const base=items.length;setItems(a=>[...a,...list.map(f=>({name:f.name,p:0}))]);
    for(let i=0;i<list.length;i++){const f=list[i],k=base+i;
      try{const r=await api("/api/upload",{method:"POST",body:JSON.stringify({filename:f.name,size:f.size,content_type:f.type||"application/octet-stream"})});
        await uploadToS3(r.upload_url,f,r.content_type,p=>setP(k,{p}));setP(k,{p:100});}
      catch(e){setP(k,{err:e.message})}}
    onDone();};
  return(<div><label onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);run([...e.dataTransfer.files])}}
    className={`block border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer bg-white ${drag?"border-[#6D28D9] bg-violet-50":"border-violet-300"}`}><UploadCloud size={52} className="mx-auto text-[#6D28D9]"/>
    <p className="text-xl font-bold mt-2">Upload Your Files</p><p className="text-slate-500 text-sm">Drag & drop files here or click to browse</p><span className="btn inline-block mt-4">Choose Files</span>
    <p className="text-xs text-slate-500 mt-3">Supports: PDF, DOC, DOCX, JPG, PNG, ZIP, TXT, CSV and more (Max 50MB)</p>
    <input type="file" multiple hidden onChange={e=>{run([...e.target.files]);e.target.value=""}}/></label>
    {items.length>0&&<div className="card p-4 mt-3">{items.map((x,i)=><div key={i} className="mb-3 last:mb-0 text-sm"><div className="flex justify-between"><span>{x.name}</span><span className={x.err?"text-red-600":""}>{x.err||x.p+"%"}</span></div>
    <div className="h-2 bg-slate-100 rounded"><div className="h-2 bg-[#6D28D9] rounded" style={{width:x.p+"%"}}/></div></div>)}</div>}</div>);
}

function useFiles(){const [files,setFiles]=useState([]);const load=()=>api("/api/files").then(setFiles).catch(()=>{});
  useEffect(()=>{load();const t=setInterval(load,4000);return()=>clearInterval(t)},[]);return[files,load];}

function Dashboard({name}){
  const [files,load]=useFiles(),[a,setA]=useState(null);
  const sig=files.map(f=>f.id+f.status).join();
  useEffect(()=>{api("/api/analytics").then(setA).catch(()=>{})},[sig]);
  return(<>
    <div className="relative overflow-hidden rounded-2xl p-8 flex items-center justify-between" style={{background:"linear-gradient(120deg,#FFFFFF,#F5F3FF 60%,#EDE9FE)"}}>
      <div><h1 className="text-4xl font-extrabold leading-tight">Welcome back,<br/><span className="text-[#6D28D9]">{name}! 👋</span></h1><p className="mt-3 text-slate-500">Compress. Store. Access. Anywhere.</p></div><Cloud className="w-48 hidden md:block"/></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Stat i={FolderOpen} t="Total Files" v={a?.total_files??0} c="bg-violet-100 text-violet-600"/><Stat i={Database} t="Storage Used" v={fmt(a?.original_storage)} c="bg-violet-100 text-violet-600"/>
      <Stat i={CheckCircle2} t="Storage Saved" v={(a?.savings_percent??0)+"%"} c="bg-emerald-100 text-emerald-600" g/><Stat i={Zap} t="Compressed" v={fmt(a?.compressed_storage)} c="bg-violet-100 text-violet-600"/></div>
    <Uploader onDone={load}/>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card p-4"><h3 className="font-bold mb-3">Storage Optimization</h3><ResponsiveContainer width="100%" height={260}><BarChart data={(a?.monthly||[]).map(m=>({...m,original:+(m.original/1048576).toFixed(2),compressed:+(m.compressed/1048576).toFixed(2)}))}>
        <CartesianGrid stroke="#E2E8F0" vertical={false}/><XAxis dataKey="month"/><YAxis unit=" MB"/><Tooltip/><Legend verticalAlign="top"/><Bar dataKey="original" name="Original" fill="#C4B5FD" radius={[4,4,0,0]}/><Bar dataKey="compressed" name="Compressed" fill="#6D28D9" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
      <div className="card p-4"><h3 className="font-bold mb-3">Recent Files</h3><FileTable files={files.slice(0,5)}/></div></div></>);
}

function UploadPage(){
  const [files,load]=useFiles();
  return(<><h1 className="text-2xl font-extrabold">Upload Files</h1><Uploader onDone={load}/><div className="card p-4"><h3 className="font-bold mb-3">Recent uploads</h3><FileTable files={files.slice(0,8)}/></div></>);
}

function Details({id,onClose}){
  const [f,setF]=useState(null);
  useEffect(()=>{api(`/api/files/${id}`).then(setF).catch(()=>onClose())},[id,onClose]);
  const row=(k,v)=><div className="flex justify-between py-2 border-b border-[#E2E8F0] text-sm"><span className="text-slate-500">{k}</span><span className="font-medium text-right break-all">{v}</span></div>;
  return(<div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-4" onClick={onClose}><div className="card p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
    <div className="flex justify-between items-center mb-3"><h3 className="font-bold text-lg">File details</h3><button onClick={onClose}><X size={18}/></button></div>
    {f&&<>{row("Name",f.original_filename)}{row("Status",<Pill s={f.status}/>)}{row("Original size",fmt(f.original_size))}{row("Compressed size",f.compressed_size?fmt(f.compressed_size):"—")}
    {row("Storage saved",f.storage_saved!=null?fmt(f.storage_saved):"—")}{row("Compression ratio",f.compression_ratio!=null?(f.compression_ratio*100).toFixed(1)+"%":"—")}
    {row("Uploaded",new Date(f.uploaded_at).toLocaleString())}{row("Compressed at",f.compressed_at?new Date(f.compressed_at).toLocaleString():"—")}</>}</div></div>);
}

function Files(){
  const [sel,setSel]=useState(null);
  const [files,load]=useFiles(),[q,setQ]=useState(""),[st,setSt]=useState(""),[sort,setSort]=useState("date");
  const list=files.filter(f=>f.original_filename.toLowerCase().includes(q.toLowerCase())&&(!st||f.status===st)).sort((a,b)=>sort==="size"?b.original_size-a.original_size:sort==="name"?a.original_filename.localeCompare(b.original_filename):0);
  const del=async id=>{if(confirm("Delete this file from storage?")){await api(`/api/files/${id}`,{method:"DELETE"});load()}};
  return(<><h1 className="text-2xl font-extrabold">My Files</h1><Uploader onDone={load}/>
    <div className="card p-4"><div className="flex flex-wrap gap-3 mb-3"><input className="inp max-w-xs" placeholder="Search files" value={q} onChange={e=>setQ(e.target.value)}/>
      <select className="inp w-auto" value={st} onChange={e=>setSt(e.target.value)}><option value="">All statuses</option><option>compressed</option><option>processing</option><option>failed</option></select>
      <select className="inp w-auto" value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Newest</option><option value="name">Name</option><option value="size">Size</option></select></div>
      <FileTable files={list} onDelete={del} onOpen={setSel}/></div>{sel&&<Details id={sel} onClose={()=>setSel(null)}/>}</>);
}

const COLORS=["#6D28D9","#C4B5FD","#10B981","#8B5CF6","#F59E0B","#EC4899"];
function Analytics(){
  const [a,setA]=useState(null),[h,setH]=useState([]);
  useEffect(()=>{api("/api/analytics").then(setA).catch(()=>{});api("/api/compression/history").then(setH).catch(()=>{})},[]);
  const monthly=(a?.monthly||[]).map(m=>({...m,original:+(m.original/1048576).toFixed(2),compressed:+(m.compressed/1048576).toFixed(2)}));
  return(<><h1 className="text-2xl font-extrabold">Analytics</h1>
    <div className="grid sm:grid-cols-3 gap-4"><Stat i={CheckCircle2} t="Storage Savings" v={(a?.savings_percent??0)+"%"} c="bg-emerald-100 text-emerald-600" g/><Stat i={Database} t="Original" v={fmt(a?.original_storage)} c="bg-indigo-100 text-indigo-600"/><Stat i={Minimize2} t="Compressed" v={fmt(a?.compressed_storage)} c="bg-teal-100 text-teal-600"/></div>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card p-4"><h3 className="font-bold mb-3">Original vs Compressed</h3><ResponsiveContainer width="100%" height={240}><BarChart data={monthly}><CartesianGrid stroke="#E2E8F0" vertical={false}/><XAxis dataKey="month"/><YAxis unit=" MB"/><Tooltip/><Legend verticalAlign="top"/><Bar dataKey="original" name="Original" fill="#C4B5FD" radius={[4,4,0,0]}/><Bar dataKey="compressed" name="Compressed" fill="#6D28D9" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>
      <div className="card p-4"><h3 className="font-bold mb-3">File Type Distribution</h3><ResponsiveContainer width="100%" height={240}><PieChart><Pie data={a?.types||[]} dataKey="count" nameKey="type" outerRadius={90} label>{(a?.types||[]).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div>
      <div className="card p-4 lg:col-span-2"><h3 className="font-bold mb-3">Upload Activity</h3><ResponsiveContainer width="100%" height={220}><LineChart data={a?.activity||[]}><CartesianGrid stroke="#E2E8F0" vertical={false}/><XAxis dataKey="date"/><YAxis allowDecimals={false}/><Tooltip/><Line type="monotone" dataKey="count" name="Uploads" stroke="#6D28D9" strokeWidth={2}/></LineChart></ResponsiveContainer></div></div>
    <div className="card p-4"><h3 className="font-bold mb-3">Compression History</h3><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-3">File</th><th>Status</th><th>Processing time</th><th>Date</th></tr></thead><tbody>
      {h.map(r=><tr key={r.id} className="border-t border-[#E2E8F0]"><td className="p-3">{r.files?.original_filename||"(deleted)"}</td><td><Pill s={r.status}/></td><td>{r.processing_time}s</td><td>{new Date(r.created_at).toLocaleString()}</td></tr>)}
      {!h.length&&<tr><td colSpan="4" className="p-6 text-center text-slate-400">No history yet.</td></tr>}</tbody></table></div></div></>);
}

function SettingsPage({user,profile,onSaved}){
  const [name,setName]=useState(profile?.full_name||""),[theme,setTheme]=useState(localStorage.getItem("theme")||"light"),[msg,setMsg]=useState(""),nav=useNavigate();
  useEffect(()=>setName(profile?.full_name||""),[profile]);
  const pick=t=>{setTheme(t);localStorage.setItem("theme",t);document.body.classList.toggle("pastel",t==="pastel")};
  const save=async()=>{const {error}=await supabase.from("profiles").update({full_name:name}).eq("id",user.id);if(!error)onSaved(name);setMsg(error?error.message:"Saved.")};
  return(<><h1 className="text-2xl font-extrabold">Settings</h1>
    <div className="card p-6 space-y-3 max-w-xl"><h3 className="font-bold">Profile</h3><input className="inp" value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"/>
      <button className="btn" onClick={save}>Save profile</button>{msg&&<p className="text-sm text-[#6D28D9]">{msg}</p>}</div>
    <div className="card p-6 space-y-2 max-w-xl"><h3 className="font-bold">Account</h3><p><b>Email:</b> {user.email}</p><p><b>Email verification:</b> {user.email_confirmed_at?<span className="text-emerald-600 font-semibold">Verified</span>:"Not verified"}</p></div>
    <div className="card p-6 max-w-xl"><h3 className="font-bold mb-3">Theme</h3><div className="flex gap-3">{[["light","Clean Light"],["pastel","Soft Pastel Tint"]].map(([k,l])=><button key={k} onClick={()=>pick(k)} className={`px-4 py-2 rounded-xl border ${theme===k?"border-[#6D28D9] bg-violet-50 font-semibold":"border-[#E2E8F0]"}`}>{l}</button>)}</div></div>
    <button className="btn" onClick={async()=>{await supabase.auth.signOut();nav("/")}}>Logout</button></>);
}

function ResetPassword({done}){
  const [pw,setPw]=useState(""),[msg,setMsg]=useState("");
  const go=async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password:pw});if(error)setMsg(error.message);else done()};
  return(<div className="min-h-screen flex items-center justify-center"><form onSubmit={go} className="card p-8 w-full max-w-sm space-y-4"><Logo/><h1 className="text-xl font-bold">Set a new password</h1>
    <input className="inp" type="password" minLength={6} placeholder="New password" value={pw} onChange={e=>setPw(e.target.value)} required/>{msg&&<p className="text-sm text-red-600">{msg}</p>}<button className="btn w-full">Update password</button></form></div>);
}

export default function App(){
  const [session,setSession]=useState(undefined),[profile,setProfile]=useState(null),[recovery,setRecovery]=useState(false);
  useEffect(()=>{supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:s}=supabase.auth.onAuthStateChange((ev,x)=>{if(ev==="PASSWORD_RECOVERY")setRecovery(true);setSession(x)});return()=>s.subscription.unsubscribe()},[]);
  useEffect(()=>{if(!session)return;(async()=>{const u=session.user;let {data}=await supabase.from("profiles").select("*").eq("id",u.id).maybeSingle();
    if(!data){const row={id:u.id,email:u.email,full_name:u.user_metadata?.full_name||u.user_metadata?.name||u.email.split("@")[0],onboarding_completed:false};
      const r=await supabase.from("profiles").insert(row).select().maybeSingle();data=r.data||row}
    setProfile(data)})()},[session]);
  const nav=useNavigate();
  if(session===undefined)return null;
  if(session&&recovery)return<ResetPassword done={()=>setRecovery(false)}/>;
  if(!session)return<Routes><Route path="*" element={<Login/>}/></Routes>;
  const name=profile?.full_name||session.user.email.split("@")[0];
  const finish=async()=>{await supabase.from("profiles").update({onboarding_completed:true}).eq("id",session.user.id);setProfile({...profile,onboarding_completed:true});nav("/files")};
  return(<Shell name={name} email={session.user.email}>
    {profile&&!profile.onboarding_completed&&<div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50"><div className="card p-8 text-center max-w-sm"><Cloud className="w-40 mx-auto"/>
      <h2 className="text-2xl font-extrabold">Welcome to ZyloCloud!</h2><p className="mt-1">{name}</p><span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Email Verified</span>
      <button className="btn w-full mt-5" onClick={finish}>Upload Your First File</button></div></div>}
    <Routes><Route path="/" element={<Dashboard name={name}/>}/><Route path="/upload" element={<UploadPage/>}/><Route path="/files" element={<Files/>}/><Route path="/analytics" element={<Analytics/>}/><Route path="/settings" element={<SettingsPage user={session.user} profile={profile} onSaved={n=>setProfile({...profile,full_name:n})}/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></Shell>);
}
