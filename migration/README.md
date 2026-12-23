# ATTRACTA — WordPress → static site

## Goal
Preserve the current public site at https://attracta.co.jp/ (not the temporary one-page site on main). Separate content editing, build and hosting. Security > maintenance effort > cost.

## Architecture
- Astro static build (no public PHP, WordPress, database or admin runtime).
- Git for code and approved public content. Keep source exports, drafts, credentials and private assets outside this public repository. Evaluate a private production repository before introducing CMS editing.
- Cloudflare Workers Static Assets as the proposed public host; preview first, no domain changes until acceptance. Keep main's emergency site intact.
- CMS: choose an existing authenticated Git-backed editor after validating workflow, preview, media storage and cost; do not build bespoke auth. Keystatic local mode can be evaluated without exposing an admin endpoint.
- Google Workspace for email, registrar migration separately. No MX/DNS changes or cancellation in this branch.

## Public baseline (2026-12-23)
- / : nine lead images, introduction, services, featured content and navigation.
- /projects/ : All, branding, product, space; 19 project titles observed.
- /journal/ : PICK UP, All, INSIGHTS, NEWS, REPORTS, space; 12 article titles observed (pickup duplicates two list entries only if confirmed; verify full inventory against export).
- /projects/mw-inc-roboticshouse/ : project metadata, credits, external links, gallery, Japanese/English descriptions.
- /journal/work-flow-interior/ : long editorial article with headings and images.
- /about/, /contact/ : verify exact content, links and submission behavior.
- Do not infer full route inventory from navigation alone. Audit categories, pagination, fixed pages, old links, media URLs, redirects and SEO metadata against export + live site. Sitemap and REST endpoints were not readable in the initial inspection; verify locally.

## Phase 1 — Preserve first
1. WordPress admin > Tools > Export > All content. Download WXR XML locally. Do not upload the raw file into this public repository. Run the audit script locally:
   `python migration/audit_wxr.py /path/to/export.xml`
2. Separately save wp-content/uploads, theme/child theme, plugin list, relevant configuration, database backup (secure storage, not Git), and DNS records. WXR does not contain image binaries or the complete site settings.
3. Capture current desktop/mobile pages and interactions (header, carousel, category navigation, gallery, contact, footer). Inventory actual URLs, status codes, canonical, robots/noindex, metadata, alt text, images, fonts and usage rights. Do not import executable PHP or old plugins.
4. Scan backups and review administrators and unusual files before reuse. Rotate credentials where appropriate.

## Phase 2 — Build
- Establish Astro layout/components from verified design, no unsolicited redesign or copy edits.
- Define Projects, Journal and Pages collections with stable existing paths, titles, dates, taxonomy, cover, ordered media, alt/caption, body blocks, credits, featured flags, SEO and publication status. Map actual WXR types/fields first; do not silently discard unrecognized content.
- Use build-time routes for archives, categories and detail pages; preserve trailing slash and Unicode URL semantics. Explicit redirects for any necessary URL changes.
- Store optimized image derivatives with reliable independent storage; preserve originals in private backup. No runtime references to old WordPress hosting. Keep drafts out of public build and repo.
- Recreate contact with a vetted hosted form or isolated minimal handler, validation, anti-spam and tested delivery; no secrets in client JS.
- Test CMS publish/preview, ordering, images, rollback and noindex preview. Avoid public admin unless separately authenticated.
- Configure Cloudflare static assets, custom 404, security headers and HTTPS. Pin dependencies, commit lockfile, enable dependency alerts.

## Acceptance before launch
- All existing public URLs inventoried and mapped; no unexpected 404s, broken images, internal links or old-host dependencies.
- Desktop/mobile screenshot comparison; compare typography, spacing, galleries, navigation, and content order.
- Project and Journal counts, all texts/credits/images/alt and category assignments checked against source.
- SEO title/description/canonical/robots/OGP, sitemap and redirects checked; don't remove intentional noindex or index preview.
- Test form actual delivery, spam protection and fallback contact.
- Build reproducibly, test preview, check performance and accessibility, retain rollback and backup.
- Only after explicit approval: cut over web DNS, then verify site and mail, and decommission old hosting after independent backups and verification.

## Status
Phase 1 public-site analysis and Phase 2 Astro preview are implemented on `migration/astro-static`. See [PHASE1.md](PHASE1.md) for evidence, differences and open questions, and the [root README](../README.md) for startup, editing limitations and preview deployment. CMS/no-code editing, private drafts, production cutover and tested contact delivery remain later phases. The live WordPress site, main emergency site, DNS and email are unchanged.
