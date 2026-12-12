'use client';
import {useState,type FormEvent} from 'react';
export default function PasswordForm(){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setError('');const form=new FormData(e.currentTarget);
  if(form.get('password')!==form.get('confirmation')){setError('كلمتا المرور غير متطابقتين.');return;}
  setBusy(true);
  try{const response=await fetch('/auth/password',{method:'POST',body:form});const result=await response.json() as {error?:string};if(!response.ok)throw new Error(result.error||'تعذر حفظ كلمة المرور');window.location.assign('/admin');}
  catch(e){setError(e instanceof Error?e.message:'تعذر حفظ كلمة المرور');}finally{setBusy(false);}
 }
 return <form onSubmit={submit} style={{display:'grid',gap:'1rem',maxWidth:'24rem',margin:'1.5rem auto',textAlign:'right'}}>
  <label>كلمة المرور الجديدة<input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required style={{width:'100%',padding:12}}/></label>
  <label>تأكيد كلمة المرور<input name="confirmation" type="password" minLength={12} maxLength={128} autoComplete="new-password" required style={{width:'100%',padding:12}}/></label>
  <p>استخدم 12 حرفًا على الأقل. لا تشارك كلمة المرور في المحادثة.</p>
  <button className="button" disabled={busy}>{busy?'جارٍ الحفظ…':'حفظ كلمة المرور وفتح لوحة التحكم'}</button>
  {error&&<p role="alert">{error}</p>}
 </form>;
}
