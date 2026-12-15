import {sameOrigin} from '../../lib/admin-auth';
import {env,SUPABASE_URL} from '../../lib/backend';
import {SITE_ORIGIN} from '../../lib/routes';
import {createClient} from '@supabase/supabase-js';
import {NextResponse} from 'next/server';
import {ADMIN_SESSION_COOKIE,adminSessionCookieOptions,createAdminSession} from '../../lib/admin-session';
import {adminSessionSecret} from '../../lib/admin-auth';
import {callbackFailure} from '../../lib/login-errors';
export const dynamic='force-dynamic';
export const maxDuration=30;
// Password sign-in is a plain form POST answered with an explicit 303:
// success goes straight to /admin with the session cookies set on that very
// response, failure returns to the login page with a visible reason. No
// client JS or swallowed cookie write sits between the owner and the panel.
// Failure is answered with the login page itself and the reason embedded,
// never a redirect whose query/cookie could be lost and leave a silent form.
function back(reason:string){
 const message=callbackFailure(reason)||'تعذر تسجيل الدخول. حاول مرة أخرى.';
 const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لوحة الإدارة | دهانات المستقبل</title></head><body style="font-family:system-ui,sans-serif;background:#f7f3ec;margin:0;padding:2rem 1rem"><main style="max-width:24rem;margin:auto;background:#fff;border-radius:20px;padding:2rem;box-shadow:0 10px 40px rgba(0,0,0,.08)"><h1 style="font-size:1.4rem;text-align:center">مساحة إدارة دهانات المستقبل</h1><p role="alert" style="background:#fdecec;border:1px solid #d33;color:#8b0000;border-radius:12px;padding:12px 16px;font-weight:700">'+message+'</p><form method="post" action="/auth/login" style="display:grid;gap:1rem"><input type="hidden" name="method" value="password"><label>البريد الإلكتروني<input name="email" type="email" autocomplete="username" required value="booodyb9@gmail.com" style="width:100%;padding:12px;box-sizing:border-box"></label><label>كلمة المرور<input name="password" type="password" autocomplete="current-password" required maxlength="128" style="width:100%;padding:12px;box-sizing:border-box"></label><button style="background:#2563eb;color:#fff;border:0;border-radius:999px;padding:14px;font-size:1rem;font-weight:700">دخول لوحة التحكم</button></form></main></body></html>';
 const r=new NextResponse(html,{status:401,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}});
 r.cookies.set('fp-login-reason',reason,{httpOnly:true,sameSite:'lax',path:'/admin',maxAge:120});
 return r;
}
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:'طلب غير مسموح'},{status:403});
 if(Number(request.headers.get('content-length')||0)>4096)return Response.json({error:'طلب غير صالح'},{status:413});
 const form=await request.formData(),email=String(form.get('email')||'').trim().toLowerCase();
 const password=String(form.get('password')||'');
 // Verify the password with a stateless client: no Supabase session cookies
 // are written at all. Their chunked multi-KB Set-Cookie headers rode on the
 // redirect and the browser arrived at /admin with zero cookies, losing the
 // small signed session cookie with them. Only fp-admin-session is set.
 const client=createClient(SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 if(form.get('method')==='password'){
  if(email!==env.ADMIN_EMAIL.toLowerCase()){console.warn('Admin password sign-in rejected',{reason:'email'});return back('account');}
  if(!password||password.length>128)return back('invalid');
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error){console.warn('Admin password sign-in rejected',{code:error.code,status:error.status});return back(error.code==='invalid_credentials'?'invalid':error.status===429?'rate':'unavailable');}
  if(!data.user?.email_confirmed_at||data.user.email?.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase()){await client.auth.signOut();console.warn('Admin password sign-in rejected',{reason:'unauthorized'});return back('account');}
  const secret=adminSessionSecret();
  if(!secret){console.error('Admin session cookie not issued: no server secret configured');return back('unavailable');}
  const response=NextResponse.redirect(new URL('/admin?login=ok',SITE_ORIGIN),{status:303,headers:{'Cache-Control':'private, no-store'}});
  response.cookies.set('fp-login-reason','',{httpOnly:true,sameSite:'lax',path:'/admin',maxAge:0});
  response.cookies.set(ADMIN_SESSION_COOKIE,createAdminSession(data.user.id,data.user.email!,secret),adminSessionCookieOptions());
  console.info('Admin password sign-in succeeded',{sessionCookie:true,setCookies:response.headers.getSetCookie().map(c=>c.split('=')[0])});
  return response;
 }
 return Response.json({error:'الدخول بالبريد وكلمة المرور فقط'},{status:400,headers:{'Cache-Control':'private, no-store'}});
}
