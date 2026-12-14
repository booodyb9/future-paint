'use client';
import {useEffect,useState,type FormEvent} from 'react';
import {callbackFailure} from '../lib/login-errors';
const throttleKey='future-paints-admin-email-next-at';
export default function LoginForm({loginReason}:{loginReason?:string}){
 const [error,setError]=useState(callbackFailure(loginReason)),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[remaining,setRemaining]=useState(0),[mode,setMode]=useState<'password'|'email'>('password');
 useEffect(()=>{
  const tick=()=>{try{setRemaining(Math.max(0,Math.ceil((Number(localStorage.getItem(throttleKey)||0)-Date.now())/1000)));}catch{/* Storage may be disabled. */}};
  tick();const interval=setInterval(tick,1000);return()=>clearInterval(interval);
 },[]);
 function pause(seconds:number){
  const duration=Math.min(3600,Math.max(1,Math.ceil(seconds)));setRemaining(duration);
  try{localStorage.setItem(throttleKey,String(Date.now()+duration*1000));}catch{/* Storage may be disabled. */}
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  // Password mode submits natively: the server answers with a 303 straight
  // to the panel (or back here with a visible reason), so no client JS can
  // swallow the result and leave the owner staring at the login page.
  if(mode==='password'){setBusy(true);setError('');setTimeout(()=>{setBusy(false);setError('طال تحميل اللوحة. اضغط الدخول مرة أخرى، وإن تكرر أغلق الصفحة وافتح /admin من جديد.');},20000);return;}
  e.preventDefault();if(busy||remaining>0)return;setBusy(true);setError('');setSent(false);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);
  try{
   const r=await fetch('/auth/login',{method:'POST',body:new FormData(e.currentTarget),signal:controller.signal,cache:'no-store'});
   const result=await r.json().catch(()=>({error:'تعذر قراءة رد الخادم. حاول مرة أخرى.'})) as {error?:string;retryAfter?:number;redirect?:string};
   if(!r.ok){if(r.status===429&&mode==='email')pause(result.retryAfter||60);throw new Error(result.error||'تعذر تسجيل الدخول');}
   if(result.redirect==='/admin'){window.location.assign('/admin');return;}
   pause(60);setSent(true);
  }catch(e){setError((e as Error)?.name==='AbortError'?'طال الانتظار ولم يرد الخادم. تحقق من الإنترنت واضغط الدخول مرة أخرى.':e instanceof Error?e.message:'تعذر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.');}finally{clearTimeout(timer);setBusy(false);}
 }
 return <form onSubmit={submit} method="post" action="/auth/login" style={{display:'grid',gap:'1rem',maxWidth:'24rem',margin:'1.5rem auto',textAlign:'right'}}>
  {error&&<p role="alert" style={{background:'#fdecec',border:'1px solid #d33',color:'#8b0000',borderRadius:12,padding:'12px 16px',margin:0,fontWeight:700}}>{error}</p>}
  <input type="hidden" name="method" value={mode}/>
  <label>البريد الإلكتروني<input name="email" type="email" autoComplete="username" required defaultValue="booodyb9@gmail.com" style={{width:'100%',padding:12}}/></label>
  {mode==='password'&&<label>كلمة المرور<input name="password" type="password" autoComplete="current-password" required maxLength={128} style={{width:'100%',padding:12}}/></label>}
  <button className="button" disabled={busy||(mode==='email'&&remaining>0)}>{busy?'جارٍ تسجيل الدخول…':mode==='password'?'دخول لوحة التحكم':remaining>0?`إعادة الإرسال بعد ${remaining} ثانية`:'إرسال رابط تأكيد البريد'}</button>
  {sent&&<p role="status">أُرسل الرابط. افتح أحدث رسالة مرة واحدة في نفس المتصفح لتعيين كلمة مرور لوحة التحكم.</p>}
  <button type="button" className="text-link" onClick={()=>{setMode(mode==='password'?'email':'password');setError('');setSent(false);}}>{mode==='password'?'أول دخول / تعيين أو نسيت كلمة المرور':'العودة للدخول بكلمة مرور'}</button>
  {mode==='email'&&<p>هذه الخطوة لتعيين كلمة المرور أو استعادتها. افتح الصفحة في Chrome واطلب الرابط منه، ثم افتح أحدث رسالة في Chrome نفسه. لا تحتاج إلى رسالة في مرات الدخول التالية.</p>}
 </form>;
}
