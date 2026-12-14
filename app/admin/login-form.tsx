'use client';
import {useState,type FormEvent} from 'react';
// Direct admin sign-in only: email + password, answered by the server with
// an explicit 303 to the panel or back here with a visible reason.
export default function LoginForm(){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 function submit(_e:FormEvent<HTMLFormElement>){
  setBusy(true);setError('');
  setTimeout(()=>{setBusy(false);setError('طال تحميل اللوحة. اضغط الدخول مرة أخرى، وإن تكرر أغلق الصفحة وافتح /admin من جديد.');},20000);
 }
 return <form onSubmit={submit} method="post" action="/auth/login" style={{display:'grid',gap:'1rem',maxWidth:'24rem',margin:'1.5rem auto',textAlign:'right'}}>
  {error&&<p role="alert" style={{background:'#fdecec',border:'1px solid #d33',color:'#8b0000',borderRadius:12,padding:'12px 16px',margin:0,fontWeight:700}}>{error}</p>}
  <input type="hidden" name="method" value="password"/>
  <label>البريد الإلكتروني<input name="email" type="email" autoComplete="username" required defaultValue="booodyb9@gmail.com" style={{width:'100%',padding:12}}/></label>
  <label>كلمة المرور<input name="password" type="password" autoComplete="current-password" required maxLength={128} style={{width:'100%',padding:12}}/></label>
  <button className="button" disabled={busy}>{busy?'جارٍ تسجيل الدخول…':'دخول لوحة التحكم'}</button>
 </form>;
}
