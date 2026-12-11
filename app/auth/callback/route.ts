import {authClient} from '../../lib/supabase-auth';
import {NextResponse} from 'next/server';
import {env} from '../../lib/backend';
import {SITE_ORIGIN} from '../../lib/routes';
export async function GET(request:Request){
 const code=new URL(request.url).searchParams.get('code');
 if(code){
  const client=await authClient();const {data,error}=await client.auth.exchangeCodeForSession(code);
  if(!error&&data.user?.email_confirmed_at&&data.user.email?.toLowerCase()===env.ADMIN_EMAIL.toLowerCase())return NextResponse.redirect(new URL('/admin',SITE_ORIGIN),{headers:{'Cache-Control':'private, no-store'}});
  await client.auth.signOut();
 }
 return NextResponse.redirect(new URL('/admin?login=failed',SITE_ORIGIN),{headers:{'Cache-Control':'private, no-store'}});
}
