import Link from 'next/link';
import SmartImage from './smart-image';
export function ContentBlocks({items}:{items:any[]}){return <>{(items||[]).filter(s=>s.visible!==false).map((s,i)=><section className="content-block" key={s.id||i}>{s.title&&<h2>{s.title}</h2>}{s.image&&<SmartImage src={s.image} alt={s.alt||s.title||''} width={1100} height={700} sizes="(max-width: 760px) 100vw, 760px"/>}{String(s.body||'').split('\n').filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}{s.path&&<Link className="text-link" href={s.path}>{s.label||'اقرأ المزيد'}</Link>}</section>)}</>}
export function RichText({text}:{text:string}){return <>{String(text||'').split('\n').filter(Boolean).map((p,i)=>p.length<55&&!/[.،؛؟!?]$/.test(p)&&!/^\d|^[١٢٣٤٥]/.test(p)?<h2 key={i}>{p}</h2>:<p key={i}>{p}</p>)}</>}
