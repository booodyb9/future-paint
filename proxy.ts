import {createServerClient} from '@supabase/ssr';
import {NextResponse, type NextRequest} from 'next/server';
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({request});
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
  await supabase.auth.getUser();
  return response;
}
export const config = {matcher: ['/admin/:path*', '/api/admin/:path*', '/api/upload', '/api/seo-assistant/:path*', '/auth/:path*']};
