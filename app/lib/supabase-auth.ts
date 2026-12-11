import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {SUPABASE_URL} from './backend';
export async function authClient() {
  const store = await cookies();
  return createServerClient(SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: values => { try { values.forEach(({name, value, options}) => store.set(name, value, options)); } catch { /* Server components refresh through proxy. */ } },
    },
  });
}
