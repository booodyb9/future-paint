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

`/admin` signs in the verified owner with an email and password. First-time setup and recovery use the “first login / set or forgot password” option: request a single-use email link and open it once in the same browser. Its verified callback opens `/admin/password`, where the owner chooses their own password. The password endpoint requires a verified owner session and a same-origin request; no password or setup token is stored in the repository. Supabase dashboard accounts and application Auth users are separate. The application owner user must already exist.

Set the Supabase Site URL to the production origin and allow `/auth/callback`. Built-in email delivery has a project-wide hourly quota; password login does not consume that quota. Failed email sends preserve the previous PKCE verifier. For reliable recovery email delivery, configure a custom SMTP provider. Never disable confirmation or the owner-email check to work around an email limit.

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
