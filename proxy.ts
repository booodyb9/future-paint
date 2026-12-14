import {createServerClient} from '@supabase/ssr';
import {NextResponse, type NextRequest} from 'next/server';
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!/^\/(admin|api|auth)(\/|$)/.test(path)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-pathname', path);
    return NextResponse.next({request: {headers: requestHeaders}});
  }
  let response = NextResponse.next({request});
  // The login route performs its own Supabase sign-in and sets cookies;
  // a proxy getUser() round-trip here only adds latency to sign-in.
  if (path === '/auth/login') { response.headers.set('Cache-Control', 'private, no-store'); return response; }
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!key) return response;
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: values => {
      values.forEach(({name, value}) => request.cookies.set(name, value));
      response = NextResponse.next({request});
      values.forEach(({name, value, options}) => response.cookies.set(name, value, options));
      response.headers.set('Cache-Control', 'private, no-store');
    },
  }});
  const started=Date.now();
  await Promise.race([supabase.auth.getUser(),new Promise(resolve=>setTimeout(resolve,5000))]);
  if(Date.now()-started>4000)console.warn('Proxy auth check slow',{path,ms:Date.now()-started});
  return response;
}
export const config = {matcher: ['/admin/:path*', '/api/admin/:path*', '/api/upload', '/api/seo-assistant/:path*', '/auth/:path*', '/((?!_next/static|_next/image|favicon.svg|assets/|catalog-assets/|media/|api/|admin|auth/).*)']};
