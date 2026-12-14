import {authClient} from '../../lib/supabase-auth';
import {NextResponse} from 'next/server';
import {env} from '../../lib/backend';
import {SITE_ORIGIN} from '../../lib/routes';
import {ADMIN_SESSION_COOKIE,adminSessionCookieOptions,createAdminSession} from '../../lib/admin-session';
import {adminSessionSecret} from '../../lib/admin-auth';
export async function GET(request:Request){
 const params=new URL(request.url).searchParams;
 const code=params.get('code');
 let reason='expired';
 if(code){
  const client=await authClient();const {data,error}=await client.auth.exchangeCodeForSession(code);
  if(!error&&data.user?.email_confirmed_at&&data.user.email?.toLowerCase()===env.ADMIN_EMAIL.toLowerCase()){const r=NextResponse.redirect(new URL('/admin/password',SITE_ORIGIN),{headers:{'Cache-Control':'private, no-store'}});const secret=adminSessionSecret();if(secret)r.cookies.set(ADMIN_SESSION_COOKIE,createAdminSession(data.user.id,data.user.email,secret),adminSessionCookieOptions());return r;}
  if(error){
   console.warn('Admin callback rejected',{code:error.code,status:error.status});
   if(error.code==='flow_state_not_found'||error.code==='bad_code_verifier'||error.message.toLowerCase().includes('code verifier'))reason='browser';
  }else reason='account';
  await client.auth.signOut();
 }
 return NextResponse.redirect(new URL('/admin?login='+reason,SITE_ORIGIN),{headers:{'Cache-Control':'private, no-store'}});
}
