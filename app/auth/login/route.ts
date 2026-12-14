import {authClient} from '../../lib/supabase-auth';
import {sameOrigin} from '../../lib/admin-auth';
import {env} from '../../lib/backend';
import {SITE_ORIGIN} from '../../lib/routes';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {SUPABASE_URL} from '../../lib/backend';
import {cookieWriteBuffer} from '../../lib/auth-cookie-buffer';
import {loginFailure} from '../../lib/login-errors';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:'طلب غير مسموح'},{status:403});
 if(Number(request.headers.get('content-length')||0)>4096)return Response.json({error:'طلب غير صالح'},{status:413});
 const form=await request.formData(),email=String(form.get('email')||'').trim().toLowerCase();
 if(email!==env.ADMIN_EMAIL.toLowerCase())return Response.json({error:'استخدم بريد مالك الموقع'},{status:401});
 const password=String(form.get('password')||'');
 if(form.get('method')==='password'){
  if(!password||password.length>128)return Response.json({error:'أدخل كلمة المرور الصحيحة'},{status:400});
  const client=await authClient();
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error){const failure=loginFailure(error);return Response.json(failure,{status:failure.status,headers:{'Cache-Control':'private, no-store'}});}
  if(!data.user?.email_confirmed_at||data.user.email?.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase()){await client.auth.signOut();return Response.json({error:'هذا الحساب غير مخول لإدارة الموقع'},{status:403});}
  return Response.json({ok:true,redirect:'/admin'},{headers:{'Cache-Control':'private, no-store'}});
 }
 const store=await cookies(),pending=cookieWriteBuffer();
 const client=createServerClient(SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{getAll:()=>store.getAll(),setAll:pending.setAll}});
 const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:SITE_ORIGIN+'/auth/callback'}});
 if(error){
  pending.discard();
  const failure=loginFailure(error);
  console.warn('Admin sign-in rejected',{code:error.code,status:error.status});
  return Response.json(failure,{status:failure.status,headers:{'Cache-Control':'private, no-store',...(failure.retryAfter?{'Retry-After':String(failure.retryAfter)}:{})}});
 }
 pending.commit(({name,value,options})=>store.set(name,value,options));
 return Response.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}
