import 'server-only';
import {SUPABASE_URL} from './backend';

// Best-effort live signal: after CMS content changes, broadcast a tiny
// "content-changed" event so open public pages refresh themselves instantly.
// No table data is exposed; visitors only learn that something changed.
export async function notifyContentChanged(kind: string) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return;
  try {
    await fetch(`${SUPABASE_URL}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({messages: [{topic: 'future-paints-content', event: 'content-changed', payload: {kind, at: Date.now()}}]}),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Publishing must never fail because the live signal could not be sent.
  }
}
