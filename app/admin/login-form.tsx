'use client';
import {useState,type FormEvent} from 'react';
export default function LoginForm(){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError('');
  try{const r=await fetch('/auth/login',{method:'POST',body:new FormData(e.currentTarget)});const result=await r.json() as {error?:string};if(!r.ok)throw new Error(result.error||'تعذر تسجيل الدخول');setSent(true);}
  catch(e){setError(e instanceof Error?e.message:'تعذر تسجيل الدخول');}finally{setBusy(false);}
 }
 return <form onSubmit={submit} style={{display:'grid',gap:'1rem',maxWidth:'24rem',margin:'1.5rem auto',textAlign:'right'}}><label>البريد الإلكتروني<input name="email" type="email" autoComplete="username" required defaultValue="glassalriyad.ksa@gmail.com" style={{width:'100%',padding:12}}/></label><button className="button" disabled={busy||sent}>{busy?'جارٍ الإرسال…':sent?'تم إرسال رابط الدخول':'إرسال رابط دخول آمن'}</button>{sent&&<p role="status">افتح رسالة البريد واضغط رابط الدخول في المتصفح نفسه لإدارة الموقع.</p>}{error&&<p role="alert">{error}</p>}</form>;
}
