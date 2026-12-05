export default function Cloud({className="w-64"}){return(
<svg viewBox="0 0 300 240" className={className}><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A78BFA"/><stop offset="1" stopColor="#6D28D9"/></linearGradient></defs>
<ellipse cx="150" cy="222" rx="115" ry="13" fill="#C4B5FD" opacity=".55"/>
<path d="M75 198a50 50 0 0 1 0-100 70 70 0 0 1 135-18 55 55 0 0 1 22 118z" fill="#4C1D95"/>
<path d="M75 186a50 50 0 0 1 0-100 70 70 0 0 1 135-18 55 55 0 0 1 22 118z" fill="url(#cg)"/>
<text x="150" y="152" textAnchor="middle" fontSize="84" fontWeight="900" fill="#fff" fontFamily="Inter,sans-serif">Z</text></svg>)}
export const Logo=({size="text-xl"})=>(<div className={`flex items-center gap-2 font-extrabold ${size}`}><svg width="38" height="30" viewBox="0 0 38 30" fill="none"><path d="M10 26a8 8 0 0 1-1-16 10 10 0 0 1 19-2 8.5 8.5 0 0 1 1 18z" stroke="#6D28D9" strokeWidth="3" strokeLinejoin="round"/><text x="19" y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="#6D28D9">Z</text></svg><span>Zylo<span className="text-[#6D28D9]">Cloud</span></span></div>);
