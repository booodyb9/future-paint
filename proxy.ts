import {NextResponse, type NextRequest} from 'next/server';
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!/^\/(admin|api|auth)(\/|$)/.test(path)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-pathname', path);
    return NextResponse.next({request: {headers: requestHeaders}});
  }
  // Plain next(): passing the whole request object here can strip the
  // query string and cookies before the page reads them (login=ok banner
  // and the signed session cookie never arrived).
  let response = NextResponse.next();
  // The login route performs its own Supabase sign-in and sets cookies;
  // a proxy getUser() round-trip here only adds latency to sign-in.
  if (path === '/auth/login') { response.headers.set('Cache-Control', 'private, no-store'); return response; }
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export const config = {matcher: ['/admin/:path*', '/api/admin/:path*', '/api/upload', '/api/seo-assistant/:path*', '/auth/:path*', '/((?!_next/static|_next/image|favicon.svg|assets/|catalog-assets/|media/|api/|admin|auth/).*)']};
