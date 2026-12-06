# DOUBLEMRSTAYS — Phase 8 Go-Live Review

**Status: launch preparation only.** A green CI build is not proof of production deployment, applied database migrations, completed legal compliance or live payment readiness.

## SEO and discoverability
- [x] Root metadata, Open Graph and Twitter metadata.
- [x] Sitemap and robots routes added. Robots disallows indexing while demo mode is enabled.
- [x] WebSite JSON-LD added; no unverified LocalBusiness claims.
- [ ] Set NEXT_PUBLIC_APP_URL to the final HTTPS canonical domain; verify canonical host and sitemap.
- [ ] Add page-specific metadata for category, destination, listing and editorial pages.
- [ ] Keep demo listings out of sitemap and index; verify dynamic listing URLs use category/slug paths.
- [ ] Validate JSON-LD with Google Rich Results Test; never invent ratings, reviews, availability or address data.
- [ ] Publish substantive city pages from phase-8-city-copy.md only after local operations are verified.
- [ ] Connect Search Console and submit /sitemap.xml.

## Accessibility checklist
- [ ] Keyboard-only pass across navigation, search, gallery, forms, checkout, account and admin.
- [ ] Visible focus indicators and logical focus order; no keyboard traps.
- [ ] Persistent labels, associated error messages and announced validation errors for every form.
- [ ] Meaningful names for icon-only buttons and links.
- [ ] Dialogs trap focus, close on Escape and restore focus to trigger.
- [ ] WCAG 2.2 AA contrast: 4.5:1 normal text, 3:1 large text; do not use colour alone.
- [ ] Informative images have useful alt text; decorative images use empty alt.
- [ ] Respect prefers-reduced-motion and disable nonessential parallax/animation.
- [ ] Test 200% zoom, 320px viewport, Android TalkBack and desktop screen reader.
- [ ] Run axe/Lighthouse, then manually verify; automated scans are not certification.

## Mobile performance
- [ ] Replace raw img elements in listing cards, Lagos Edit and admin previews with next/image.
- [ ] Configure remote image hosts narrowly (images.unsplash.com and the project Supabase storage host only).
- [ ] Use AVIF/WebP, responsive sizes, explicit aspect ratios; lazy-load below-fold images and prioritize only the true LCP image.
- [ ] Retain next/font build-time font optimisation; remove unused weights/styles and subset glyphs.
- [ ] Dynamically load non-critical gallery and visual effects; keep checkout/search client bundles lean.
- [ ] Inspect bundle analyser output; keep admin-only modules off public route bundles.
- [ ] Core Web Vitals targets at 75th percentile: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1.
- [ ] Test throttled 4G and low-end Android; run Lighthouse mobile and field monitoring.

## Database tables and RLS review

RLS protects direct Supabase Data API access. Prisma using DATABASE_URL does not automatically enforce Supabase RLS; server routes/actions must validate identity, role, ownership and input. Confirm live policies and grants in Supabase SQL Editor.

| Table | Policies observed / Phase 8 state | Launch check |
|---|---|---|
| Customer | RLS; authenticated SELECT own profile; UPDATE own profile with role=CUSTOMER | Test cross-account read/update; protect authId/email/role |
| Favourite | RLS; own SELECT/INSERT/DELETE through Customer.authId=auth.uid() | Test cross-account insert/delete |
| Booking | RLS; own-customer SELECT; no client write policy observed | Test guest PII exposure and cross-account access |
| Payment | RLS; own-booking SELECT; no client write policy observed | Never expose provider secrets; test payment ownership |
| Listing | RLS; public SELECT only verified=true | Confirm no anon/authenticated write policies |
| Destination | RLS; public SELECT only if verified inventory exists | Confirm no sensitive fields |
| AvailabilityBlock | Phase 8 migration enables RLS and revokes anon/authenticated | Apply migration 008; verify no other grants |
| Enquiry | Phase 8 migration enables RLS and revokes anon/authenticated | Apply migration 008; server-side validated writes only |
| Review | Phase 8 migration enables RLS; public SELECT only approved=true; public writes revoked | Apply migration 008; verified-purchase workflow required before enabling writes |
| payment_events | RLS; ALL revoked from anon/authenticated | Server/database access only |
| site_settings | RLS; public SELECT only key=checkout | Keep public_contact/private settings out of public endpoints |
| ConciergeRequest | RLS; ALL revoked from anon/authenticated | Validate and rate-limit server endpoint |
| Guide | RLS; public SELECT only published=true | Admin writes server-side only |
| storage.objects / listings bucket | Bucket is public for reads; admin uploads/removals use server-only service role; no custom object policies were added in reviewed migrations | Verify public read is intentional and anon/authenticated cannot upload, overwrite or delete; service role stays server-only |
| admin_memberships | RLS; ALL revoked from anon/authenticated | Trusted server-side role lookup only |
| audit_log | RLS; ALL revoked from anon/authenticated | Read only owner/manager; no secrets or excessive PII in metadata |
| api_rate_limits | Phase 8 migration 009 enables RLS and revokes anon/authenticated | Server-side rate-limit writes only; apply migration 009 before API routes are enabled |

Check grants as well as policies. The Supabase service-role key bypasses RLS and must never reach browser code.

## Server actions and authorization

| Server action | Check observed | Allowed role |
|---|---|---|
| saveListing | requireRole(owner, manager) | Owner, Manager |
| deleteListing | requireRole(owner, manager) | Owner, Manager |
| moveListingImage | requireRole(owner, manager) | Owner, Manager |
| removeListingImage | requireRole(owner, manager) | Owner, Manager |
| blockDates | requireRole(owner, manager) | Owner, Manager |
| removeAvailabilityBlock | requireRole(owner, manager) | Owner, Manager |
| setBookingStatus | requireRole(owner, manager, concierge) plus concierge transition restriction | Owner, Manager, limited Concierge |
| setConciergeStatus | requireRole(owner, manager, concierge) | Owner, Manager, Concierge |
| saveGuide | requireRole(owner, manager, editor) | Owner, Manager, Editor |
| deleteGuide | requireRole(owner, manager, editor) | Owner, Manager, Editor |
| saveSettings | requireRole(owner, manager) | Owner, Manager |
| addDestination | requireRole(owner, manager) | Owner, Manager |
| login | Supabase signInWithPassword; safe relative next-path check | Public authentication action; add rate limiting/MFA policy |
| register | Supabase signUp; minimum 10-character password check | Public registration; add rate limiting and stronger password/breach controls |
| logout | Supabase signOut | Authenticated session action |
| updateProfile | getCustomer() requires a signed-in user; updates only name/phone fields | Signed-in customer; verify profile ownership and input limits |

- [ ] Match every admin page requireModule guard to its action permissions.
- [ ] Add and verify rate limits/abuse controls on booking, concierge, login and payment endpoints. Enquiry currently uses an in-memory limiter only; this is not reliable across serverless instances. Register, bookings and concierge have no equivalent durable limiter observed.
- [ ] Enforce same-origin/CSRF protections for state-changing requests.
- [ ] Confirm login redirect next accepts only safe same-origin relative paths.
- [ ] Test every role against allowed and forbidden actions.
- [ ] Validate uploads by content, extension, size and decoded image; consider re-encoding/scanning.
- [ ] Sensitive action audit failures must be visible; audit metadata must not include secrets.

## Webhook and payment review
- [x] Paystack webhook verifies HMAC-SHA512 over raw body before parsing; constant-time comparison.
- [x] Unique provider/event ID storage supports webhook deduplication.
- [ ] Test success, failed, duplicate, malformed, invalid signature, wrong amount/currency, unknown reference, delayed callback and outage.
- [ ] Reconcile every successful charge to booking, reference, amount and NGN currency before confirmation.
- [ ] Add unmatched-payment alerts and daily reconciliation report.
- [ ] Late payment after expired hold must be manually reviewed, never auto-confirmed against a conflicting booking.
- [ ] Admin “refunded” status currently does not initiate a Paystack refund; implement provider refund call, verification and idempotency before representing it as a completed refund.
- [ ] Paystack live account approval, KYC, settlement account, supported currency, limits and webhook URL must be checked in Paystack dashboard.

## Environment variables

| Variable | Visibility | Purpose |
|---|---|---|
| DATABASE_URL | Server secret | Supabase pooled Postgres URL for Prisma runtime |
| DIRECT_URL | Server secret | Direct Postgres URL for migrations |
| NEXT_PUBLIC_SUPABASE_URL | Public | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public | Supabase anon key; RLS required |
| SUPABASE_SERVICE_ROLE_KEY | Server secret | Protected Storage/admin actions; never NEXT_PUBLIC |
| NEXT_PUBLIC_APP_URL | Public | Canonical HTTPS origin |
| NEXT_PUBLIC_WHATSAPP_NUMBER | Public | WhatsApp digits incl. country code |
| PAYSTACK_SECRET_KEY | Server secret | Test or live Paystack secret |
| RESEND_API_KEY | Server secret | Transactional email API |
| ENQUIRY_FROM | Server config | Verified Resend sender |
| NEXT_PUBLIC_DEMO_MODE | Public | Keep demo enabled until launch approval |

Never commit real values. Configure Vercel Production/Preview/Development separately. Rotate secrets exposed in git, logs, screenshots or chat.

## API abuse controls and cookie preferences
- [x] Database-backed atomic rate limits for booking, concierge, enquiry and payment endpoints (8/10m, 5/10m, 5/10m, 10/10m initialize, 20/10m verify respectively).
- [x] Same-origin checks on browser POST endpoints.
- [x] Rate-limit keys store a one-way hash, not the raw IP address.
- [ ] Apply migration 009 before these endpoints are used; otherwise they intentionally fail closed with HTTP 503.
- [ ] Add scheduled cleanup for expired api_rate_limits buckets and monitor table growth.
- [x] Cookie preference notice offers Essential only / Accept; no analytics or advertising scripts are enabled by this change.
- [ ] Audit actual browser storage and third-party tags before enabling optional cookies.

## Legal pages
Terms, Privacy, Cancellation and Cookies pages are drafts marked “DRAFT — NEEDS LAWYER REVIEW”. Privacy drafting addresses Nigeria’s NDPA 2023 and South Africa’s POPIA, but counsel must complete controller identity, lawful bases, purposes, recipients/processors, cross-border transfers, retention, rights request route, regulator contact, cookies and marketing consent. Complete the legal entity/address, DPO/contact, retention schedule and actual processor locations before publication.

## Verified Vercel configuration (6 December 2026)
- [x] Selected the Vercel project named `doublemrstays` linked to `doub0022-jpg/doublemrstays` on `main`.
- [x] Attached and verified `doublemrstays.com` as the canonical project domain.
- [x] Attached `www.doublemrstays.com` as a permanent 308 redirect to the apex domain.
- [x] Set production `NEXT_PUBLIC_APP_URL=https://doublemrstays.com`.
- [x] Set production `NEXT_PUBLIC_DEMO_MODE=true` to prevent indexing and keep payments disabled.
- [x] Set production WhatsApp contact number.
- [ ] Remove or clearly label the three duplicate Vercel projects after confirming no other service depends on them; they were left untouched to avoid deleting a live deployment.
- [ ] Production Vercel project currently has no configured `DATABASE_URL`, `DIRECT_URL`, Supabase URL/anon key, or service-role key. Add the correct production Supabase credentials before deployment.
- [ ] Latest production deployment is still on an older commit (`349ec44`); a new deployment could not be started because the Vercel account reached its 100-deployments-per-day API limit (retry window reported as 24 hours).
- [ ] Resend and Paystack production credentials are not configured.

## Deployment steps
1. Create a separate Supabase production project; enable MFA; restrict dashboard access; use strong database credentials; configure backups/PITR where available.
2. Apply every committed SQL migration in timestamp order, including 20261206000800_phase8_rls_hardening.sql. Verify schema, RLS, policies and grants after applying.
3. Create your Auth user; copy its UUID; insert/update public.admin_memberships with role owner; sign in again and verify admin access. Never grant owner from a browser-supplied email.
4. Import doub0022-jpg/doublemrstays into Vercel. Use Next.js preset and npm run build. Add environment variables separately for Preview and Production.
5. Add the domain in Vercel; configure DNS exactly as Vercel specifies; choose apex or www as canonical; enable HTTPS; redirect the alternate host; set NEXT_PUBLIC_APP_URL to the canonical origin.
6. Set DATABASE_URL to production pooled connection and DIRECT_URL to direct connection. Run Prisma generation/build and apply SQL migrations in order; verify production schema.
7. Configure Resend sender/domain authentication; test delivery. Set WhatsApp number. Use Paystack test key and Preview webhook first.
8. Paystack live mode: complete account approval/KYC and settlement details; confirm currency/fees/limits; use the live secret only in Vercel Production; update webhook URL; test signature, controlled transaction, settlement and refund path.
9. Keep demo mode enabled until inventory, legal, accessibility, security and payment sign-offs. Deploy Production, smoke-test on mobile data, monitor logs/providers and keep rollback instructions.

## Final phone-friendly QA
- [ ] Production URL opens on Android Chrome and iPhone Safari.
- [ ] HTTPS, canonical domain and redirects work.
- [ ] Homepage, categories, destinations, listings and search work.
- [ ] No demo listing, sample price, fake rating or fake verification badge appears as real inventory.
- [ ] Listing capacity, inclusions, exclusions and policy are accurate.
- [ ] Concierge submits; email arrives; WhatsApp opens correct number/message.
- [ ] Membership benefits/prices approved or visibly placeholder.
- [ ] Lagos Edit demo articles labelled or replaced with approved editorial.
- [ ] Signup, login, logout, password reset and ownership checks work.
- [ ] Guest and authenticated checkout work.
- [ ] Server-calculated prices/fees/tax/add-ons cannot be changed in browser.
- [ ] Hold expiry and concurrent booking collision tests pass.
- [ ] Paystack success/failure/webhook/replay/refund/reconciliation tests pass.
- [ ] Every admin role and forbidden action tested.
- [ ] RLS tests prove customers cannot read another customer’s data.
- [ ] Legal pages approved by qualified counsel.
- [ ] Cookie consent matches actual analytics/tracking.
- [ ] Keyboard, TalkBack, contrast, reduced-motion and form errors pass.
- [ ] Lighthouse mobile, Core Web Vitals, broken links, 404 and sitemap checks pass.
- [ ] Backups, monitoring, incident contact and rollback plan documented.
- [ ] Owner signs off inventory, suppliers, prices, cancellation rules and live payments.

## Known launch blockers
1. Connect the Supabase integration, apply and verify migrations 008 and 009, and add the production database credentials before production.
2. Current payment helper is test-key-only; live-mode support must be implemented and separately tested before taking live payments.
3. “Refunded” admin status does not move money through Paystack.
4. Public booking/concierge endpoints need verified rate limiting and abuse controls.
5. Legal/data-retention/cookie/cross-border details require actual business decisions and legal review. Migration 009 must be applied; rate limiting fails closed until it exists.
6. City copy and all demo inventory must remain clearly marked until real services are verified.
