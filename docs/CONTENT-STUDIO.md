# Loun Content Studio — update 2

## Implemented

The painting site's CMS now follows the Riyadh Glass studio's information architecture and visual pattern: right sidebar, complete page tree, visual homepage cards, content/image/section/SEO editor tabs, mobile layout, draft/preview/publish bar, image library, homepage section ordering, navigation editing, and an SEO center. The painting site's identity and public layout remain in place.

The existing native Sites D1 and R2 bindings are retained. ChatGPT owner sign-in remains the authentication method. Supabase login and external AI model integrations from Riyadh Glass are not copied into this project.

- Published content and drafts use separate tables. Draft revisions and published versions protect against stale saves.
- Changing a published slug creates a 301 redirect and updates internal references.
- Core pages are editable; custom pages and service-area pages can be added. Core route deletion/renaming is blocked.
- Each public page supports title, description, canonical, noindex, sharing images, related pages, gallery images, and content sections.
- Six service pages and six editorial articles, plus eleven core pages, are available. Three gallery entries remain clearly marked illustrative and excluded from the sitemap with noindex.
- Explicit XML sitemap and robots endpoints are generated from published records. Organization, Service, BlogPosting, FAQPage, and BreadcrumbList structured data are included where applicable.
- Google verification accepts the content token, without HTML injection.

## Data handling

The v2 migration only adds the drafts table. The bounded runtime content upgrade adds new records and enhances original seed records only while their published version is still 1 and no draft exists. It does not overwrite owner-edited published content. Existing slugs and requests are preserved.

Content export includes records, drafts merged into editing state, and nonsecret site settings; it excludes customer requests and runtime secrets. Export references media URLs rather than bundling uploaded binary files.

## Verification

Backend integration tests exercise actual route handlers against isolated SQLite and a memory implementation of the R2 interface: owner authorization, same-origin checks, draft isolation, version conflicts, unique slugs, publishing, redirects, internal reference updates, contact persistence, image lifecycle, settings validation, canonical metadata, sitemap filtering, and content export.

Browser QA covers the public page and native metadata, plus the actual CMS client component with isolated fixture data at desktop and 390px widths. This component harness is removed before packaging; it does not bypass hosted authentication. The hosted CMS still requires the owner's real ChatGPT sign-in.

## Visibility

Hosting remains owner-private. Technical SEO settings do not make authenticated content crawlable. Search Console ownership and Google indexing are not claimed. Public visibility requires a separate hosting access change requested by the owner.
