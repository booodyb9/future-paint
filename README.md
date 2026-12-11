# دهانات المستقبل — Future Paints

Arabic RTL painting and decorative finishes website, with a content studio, drafts, service and article pages, gallery, interactive catalogue, SEO tools, and customer enquiries.

This version runs independently on **Next.js / Vercel** with **Supabase Postgres, Storage, and Auth**. It does not proxy requests to Sites.

## Hosting

- Git repository: `booodyb9/future-paint`
- Vercel project: `future-paints`
- Supabase project: `zbjvtskcknwuutxjfgli`, organization `Paint`
- Private database schema: `future_paints`
- Private image bucket: `future-paints-media`

## Environment variables

Configure these in Vercel; never commit server credentials.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production origin, without a trailing slash |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public authentication key |
| `SUPABASE_SECRET_KEY` | Server-only Supabase secret key; never prefix with `NEXT_PUBLIC_` |
| `ADMIN_EMAIL` | Exact, verified owner email allowed to use the content studio |
| `GEMINI_API_KEY` | Optional SEO assistant provider key |
| `GEMINI_MODEL` | Optional SEO assistant model |
| `SEO_AI_ENCRYPTION_KEY` | Optional 32-byte base64 key for encrypted provider settings |

Run `docs/future-paints-schema.sql` in the new Supabase project before importing content. The private query RPC is executable only by `service_role`. Every batch uses a single Postgres transaction. RLS is enabled and no anonymous or authenticated database grants are provided. Admin requests use server-verified Supabase sessions and an exact owner email allowlist.

The imported baseline contains 60 content records and 25 original settings, plus an initialization marker. Content comes from the source seed and upgrades, checked against live record IDs, titles, slugs, versions and available data prefixes; the two differing revision numbers were checked against their complete public page text. This is not a byte-for-byte dump of the old database, whose read API truncates large values.

Source media, contact requests, drafts, audit history and AI jobs are inspected separately before migration; only available, verified data should be imported. Do not include encrypted legacy AI credentials without their matching encryption key.

## Admin login

`/admin` sends a single-use sign-in link to the configured owner address, using Supabase PKCE and the built-in email template. Set the Supabase Site URL to the production origin and allow `/auth/callback`. Open the link in the same browser that requested it. Supabase dashboard accounts and application Auth users are separate; the first successful sign-in creates the application user.

Uploads accept JPG/PNG/WEBP up to 3 MiB, below the Vercel function request limit. Existing bundled assets remain in `public/`. Uploaded images are stored privately and served through `/media/:key`.

## Development and checks

Use Node.js 22 or 24.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npx tsc --noEmit
npm run build
npm run dev
```

`npm run build` does not require production database secrets; content is rendered at request time. Canonical links and the sitemap use `NEXT_PUBLIC_SITE_URL`.
