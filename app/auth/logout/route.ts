import {authClient} from '../../lib/supabase-auth';
import {sameOrigin} from '../../lib/admin-auth';
import {NextResponse} from 'next/server';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response('Forbidden',{status:403});
  await (await authClient()).auth.signOut();
  return NextResponse.redirect(new URL('/admin',request.url),303);
}
