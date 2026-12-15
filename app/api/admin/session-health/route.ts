import {cookies} from 'next/headers';
import {NextResponse} from 'next/server';
import {adminSessionCookieOptions} from '../../../lib/admin-session';
export const dynamic='force-dynamic';
// Permanent health check: exercises cookie issue + read-back with the exact
// attributes of the signed admin session, so a deploy that breaks sign-in
// persistence is caught without the owner's password. Visit once: it sets a
// throwaway cookie and redirects back to itself, then reports whether the
// cookie arrived.
const HEALTH_COOKIE='fp-session-health';
export async function GET(request:Request){
 const url=new URL(request.url);
 if(url.searchParams.get('check')==='1'){
  const value=(await cookies()).get(HEALTH_COOKIE)?.value;
  const ok=value==='ok';
  console.info('Admin session health',{ok});
  return NextResponse.json({ok,stage:ok?'cookie-read-back':'cookie-lost'},{headers:{'Cache-Control':'private, no-store'}});
 }
 const response=NextResponse.redirect(new URL('/api/admin/session-health?check=1',url.origin),{status:303,headers:{'Cache-Control':'private, no-store'}});
 response.cookies.set(HEALTH_COOKIE,'ok',adminSessionCookieOptions(120));
 return response;
}
