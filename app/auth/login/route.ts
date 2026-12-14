import {sameOrigin} from '../../lib/admin-auth';
import {env,SUPABASE_URL} from '../../lib/backend';
import {SITE_ORIGIN} from '../../lib/routes';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {NextResponse} from 'next/server';
import {cookieWriteBuffer} from '../../lib/auth-cookie-buffer';
import {loginFailure} from '../../lib/login-errors';
export const dynamic='force-dynamic';
export const maxDuration=30;
// Password sign-in is a plain form POST answered with an explicit 303:
// success goes straight to /admin with the session cookies set on that very
// response, failure returns to the login page with a visible reason. No
// client JS or swallowed cookie write sits between the owner and the panel.
function back(reason:string){const r=NextResponse.redirect(new URL('/admin?login='+reason,SITE_ORIGIN),{status:303,headers:{'Cache-Control':'private, no-store'}});r.cookies.set('fp-login-reason',reason,{httpOnly:true,sameSite:'lax',path:'/admin',maxAge:120});return r;}
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:'طلب غير مسموح'},{status:403});
 if(Number(request.headers.get('content-length')||0)>4096)return Response.json({error:'طلب غير صالح'},{status:413});
 const form=await request.formData(),email=String(form.get('email')||'').trim().toLowerCase();
 const password=String(form.get('password')||'');
 const store=await cookies(),pending=cookieWriteBuffer();
 const client=createServerClient(SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{getAll:()=>store.getAll(),setAll:pending.setAll}});
 if(form.get('method')==='password'){
  if(email!==env.ADMIN_EMAIL.toLowerCase()){console.warn('Admin password sign-in rejected',{reason:'email'});return back('account');}
  if(!password||password.length>128)return back('invalid');
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error){pending.discard();console.warn('Admin password sign-in rejected',{code:error.code,status:error.status});return back(error.code==='invalid_credentials'?'invalid':error.status===429?'rate':'unavailable');}
  if(!data.user?.email_confirmed_at||data.user.email?.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase()){await client.auth.signOut();pending.discard();console.warn('Admin password sign-in rejected',{reason:'unauthorized'});return back('account');}
  const response=NextResponse.redirect(new URL('/admin',SITE_ORIGIN),{status:303,headers:{'Cache-Control':'private, no-store'}});
  pending.commit(({name,value,options})=>response.cookies.set(name,value,options));response.cookies.set('fp-login-reason','',{httpOnly:true,sameSite:'lax',path:'/admin',maxAge:0});
  console.info('Admin password sign-in succeeded');
  return response;
 }
 if(email!==env.ADMIN_EMAIL.toLowerCase())return Response.json({error:'استخدم بريد مالك الموقع'},{status:401});
 const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:SITE_ORIGIN+'/auth/callback'}});
 if(error){
  pending.discard();
  const failure=loginFailure(error);
  console.warn('Admin sign-in rejected',{code:error.code,status:error.status});
  return Response.json(failure,{status:failure.status,headers:{'Cache-Control':'private, no-store',...(failure.retryAfter?{'Retry-After':String(failure.retryAfter)}:{})}});
 }
 const response=NextResponse.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
 pending.commit(({name,value,options})=>response.cookies.set(name,value,options));
 return response;
}
