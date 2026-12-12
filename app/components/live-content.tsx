'use client';
import {useEffect} from 'react';
import {usePathname, useRouter} from 'next/navigation';
import {createClient} from '@supabase/supabase-js';

// Listens for CMS publish signals and refreshes the open public page in place,
// so newly published content appears immediately without a manual reload.
export default function LiveContent() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;
    const client = createClient(url, key, {auth: {persistSession: false, autoRefreshToken: false}});
    let timer: ReturnType<typeof setTimeout> | undefined;
    const channel = client
      .channel('future-paints-content')
      .on('broadcast', {event: 'content-changed'}, () => {
        clearTimeout(timer);
        timer = setTimeout(() => router.refresh(), 300);
      })
      .subscribe();
    return () => {
      clearTimeout(timer);
      client.removeChannel(channel);
    };
  }, [pathname, router]);
  return null;
}
