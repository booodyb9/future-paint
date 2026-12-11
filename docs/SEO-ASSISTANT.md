# SEO assistant — Loun

Owner-only Gemini assistant added to the existing Content Studio and SEO page editor. It supports editorial audit, SEO fields, body rewriting, new articles, FAQs, internal links, and topic ideas. Results are reviewed and optionally transferred to the editor; no generation endpoint publishes content or saves page drafts.

## Configuration

- `SEO_AI_ENCRYPTION_KEY`: 32 random bytes encoded in base64, configured as a Sites runtime secret. Preserve this value: replacing it prevents decrypting an already saved credential.
- Owner enters a Gemini API key in the CMS's assistant connection form. The server validates access to the chosen model, then encrypts the key with AES-GCM before storing it under a private site-settings key.
- Optional deployment-managed `GEMINI_API_KEY` / `GEMINI_MODEL` overrides are supported. Such a connection is managed in hosting settings.
- No Gemini key was supplied during implementation. Live inference remains unverified and requires owner configuration. No credential is copied from Riyadh Glass.

## Behavior

- Only the selected page text, explicit brief, editorial checks, and published internal page titles/paths are sent to Gemini. Customer requests and runtime secrets are excluded.
- The page/record and prompt input are bounded, and the model and provider endpoint are server controlled.
- Server validates structured output, rejects unknown internal links, enforces at least 1500 readable characters for new articles, and clears fields outside the requested action.
- Output is rendered as editable plain text. Canonical, noindex, access permissions, contact information, and publishing state are never AI-editable fields.
- Request IDs prevent duplicate submissions. Rate, concurrency, and daily limits are enforced in D1. Requests have server and client timeouts and a cancellation control.
- The API key is absent from GET status, public content responses, client bundles, content export, and audit messages. The secret key input is cleared after a connection attempt and is never put in browser storage.

## Tests

Backend route tests use isolated SQLite and a mocked Gemini transport: owner and origin authorization, missing-key response, AES-GCM storage/decryption, connection validation, no secret leakage in status/export, schema and link validation, article length, local/upstream limits, duplicate requests, no page/draft modification, and safe disconnection. Existing CMS and SEO regression tests also pass.

Mocked tests do not establish successful live Gemini inference. Configuration check validates model access; generation additionally depends on the owner's provider permissions and quota.
