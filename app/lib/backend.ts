import 'server-only';
import {bindSQL} from './sql-parameters';

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zbjvtskcknwuutxjfgli.supabase.co';
function serviceHeaders() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('SUPABASE_SECRET_KEY is not configured');
  return {apikey: key, Authorization: `Bearer ${key}`};
}
type QueryResult = {results: Record<string, unknown>[]; meta: {changes: number}; success: boolean};
async function execute(statements: string[]): Promise<QueryResult[]> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/future_paints_query`, {
    method: 'POST', headers: {...serviceHeaders(), 'Content-Type': 'application/json'},
    body: JSON.stringify({statements}), cache: 'no-store', signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error(`Database request failed (${response.status})`);
  return response.json();
}
function statement(sql: string, values: unknown[] = []): any {
  return {
    sql: () => bindSQL(sql, values),
    bind: (...args: unknown[]) => statement(sql, args),
    all: async () => (await execute([bindSQL(sql, values)]))[0],
    first: async (column?: string) => {
      const row = (await execute([bindSQL(sql, values)]))[0].results[0];
      return row ? (column ? row[column] : row) : null;
    },
    run: async () => (await execute([bindSQL(sql, values)]))[0],
  };
}
const DB = {
  prepare: statement,
  batch: (statements: any[]) => execute(statements.map(s => s.sql())),
} as unknown as D1Database;
const bucket = 'future-paints-media';
const BUCKET = {
  async get(key: string) {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${encodeURIComponent(key)}`, {headers: serviceHeaders(), cache: 'no-store'});
    if (r.status === 404 || r.status === 400) return null;
    if (!r.ok) throw new Error('Storage read failed');
    return {body: r.body, httpMetadata: {contentType: r.headers.get('content-type')}};
  },
  async put(key: string, data: ArrayBuffer, options: {httpMetadata: {contentType: string}}) {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${encodeURIComponent(key)}`, {method: 'POST', headers: {...serviceHeaders(), 'Content-Type': options.httpMetadata.contentType}, body: data});
    if (!r.ok) throw new Error('Storage upload failed');
  },
  async delete(key: string) {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}`, {method: 'DELETE', headers: {...serviceHeaders(), 'Content-Type': 'application/json'}, body: JSON.stringify({prefixes: [key]})});
    if (!r.ok) throw new Error('Storage deletion failed');
  },
};
export const env = {
  DB, BUCKET,
  get ADMIN_EMAIL() { return process.env.ADMIN_EMAIL || 'glassalriyad.ksa@gmail.com'; },
  get SEO_AI_ENCRYPTION_KEY() { return process.env.SEO_AI_ENCRYPTION_KEY; },
  get GEMINI_API_KEY() { return process.env.GEMINI_API_KEY; },
  get GEMINI_MODEL() { return process.env.GEMINI_MODEL; },
};
