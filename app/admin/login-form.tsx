'use client';
import {useEffect,useState,type FormEvent} from 'react';
import {callbackFailure} from '../lib/login-errors';
const throttleKey='future-paints-admin-email-next-at';
export default function LoginForm({loginReason}:{loginReason?:string}){
 const [error,setError]=useState(callbackFailure(loginReason)),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[remaining,setRemaining]=useState(0);
 useEffect(()=>{
  const tick=()=>{try{setRemaining(Math.max(0,Math.ceil((Number(localStorage.getItem(throttleKey)||0)-Date.now())/1000)));}catch{/* Storage may be disabled. */}};
  tick();const interval=setInterval(tick,1000);return()=>clearInterval(interval);
 },[]);
 function pause(seconds:number){
  const duration=Math.min(3600,Math.max(1,Math.ceil(seconds)));setRemaining(duration);
  try{localStorage.setItem(throttleKey,String(Date.now()+duration*1000));}catch{/* Storage may be disabled. */}
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy||remaining>0)return;setBusy(true);setError('');setSent(false);
  try{
   const r=await fetch('/auth/login',{method:'POST',body:new FormData(e.currentTarget)});
   const result=await r.json() as {error?:string;retryAfter?:number};
   if(!r.ok){if(r.status===429)pause(result.retryAfter||60);throw new Error(result.error||'تعذر تسجيل الدخول');}
   pause(60);setSent(true);
  }catch(e){setError(e instanceof Error?e.message:'تعذر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.');}finally{setBusy(false);}
 }
 return <form onSubmit={submit} style={{display:'grid',gap:'1rem',maxWidth:'24rem',margin:'1.5rem auto',textAlign:'right'}}>
  <label>البريد الإلكتروني<input name="email" type="email" autoComplete="username" required defaultValue="glassalriyad.ksa@gmail.com" style={{width:'100%',padding:12}}/></label>
  <button className="button" disabled={busy||remaining>0}>{busy?'جارٍ الإرسال…':remaining>0?`إعادة الإرسال بعد ${remaining} ثانية`:sent?'إعادة إرسال رابط الدخول':'إرسال رابط دخول آمن'}</button>
  {sent&&<p role="status">أُرسل الرابط. افتح أحدث رسالة مرة واحدة في نفس المتصفح الذي طلبت الرابط منه.</p>}
  {error&&<p role="alert">{error}</p>}
  <p>على الجوال: افتح هذه الصفحة في Chrome واطلب الرابط منه، ثم افتح رابط الرسالة في Chrome نفسه. روابط الدخول تُستخدم مرة واحدة.</p>
 </form>;
}
