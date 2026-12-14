import {authClient} from '../../lib/supabase-auth';
import {sameOrigin} from '../../lib/admin-auth';
import {NextResponse} from 'next/server';
import {ADMIN_SESSION_COOKIE,adminSessionCookieOptions} from '../../lib/admin-session';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response('Forbidden',{status:403});
  await (await authClient()).auth.signOut();
  const r=NextResponse.redirect(new URL('/admin',request.url),303);r.cookies.set(ADMIN_SESSION_COOKIE,'',adminSessionCookieOptions(0));return r;
}
