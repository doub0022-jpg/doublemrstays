# hannytherealtor

Mobile-first Lagos marketplace for shortlets, apartments, cars, boat cruises, long-let and for-sale property, experiences and concierge services.

## Product architecture

- **Frontend:** Next.js App Router, React, TypeScript and Tailwind CSS.
- **Current data layer:** typed local mock catalogue in `src/data/listings.ts`.
- **Planned production data layer:** Supabase/PostgreSQL with role-based access, row-level security, auditable booking and payment records.
- **Planned integrations:** Paystack/Flutterwave, transactional email/SMS/WhatsApp, identity verification and map routing. All secrets must be server-side environment variables.
- **Route structure:** homepage plus catch-all product routes for Explore, listing detail, real estate, cars, cruises, experiences, Detty December, concierge, guest/host/realtor/admin previews, wallet, messages, safety, privacy and terms.

## Feature checklist — source of truth

Status meanings: **Built** = present and usable in this frontend; **Partial** = interface or local demo logic only; **Needs backend** = cannot be represented as a real service without secure infrastructure; **Not built** = still outstanding.

### Stage 1 — Foundation and brand
- [x] Next.js + TypeScript + Tailwind foundation.
- [x] Original SVG brand mark and wordmark.
- [x] Strict brand palette: Lagoon Teal #0F8B8D, Sunset Coral #EF5B3C, Royal Violet #6C3FD1, white, mist #F4F8F9 and slate #2E3A59.
- [x] Responsive homepage, navigation, categories and promotional sections.
- [x] 40 sample Lagos inventory records across stays, cars and cruises; long-let and sale records are distinguished.
- [ ] Replace all placeholder imagery with licensed/owner-supplied listing photos.
- [ ] Complete WCAG AA audit and keyboard/screen-reader testing.

### Stage 2 — Search, listings and discovery
- [x] Dedicated Explore, real-estate, cars, cruises and listing-detail routes.
- [x] Lagos place suggestions for the main named areas and venues.
- [x] Basic typo aliases (e.g. "leki", "vi") and edit-distance matching.
- [x] Natural-language extraction for bedroom count, budget ceiling and requested night count.
- [x] Local filters for type, bedrooms, budget and price sorting.
- [x] Date inputs in the search interface.
- [ ] True fuzzy ranking across multi-word queries and search relevance tuning.
- [ ] Calendar-backed availability, blocked dates, minimum stays and nearby-date suggestions (**Needs backend**).
- [ ] Amenity, rating, instant-book, verified, accessibility, pet and cancellation filters (**Needs structured listing data/backend**).
- [ ] Interactive list/map split view, draw-on-map, geocoding and travel-time calculations (**Needs map/routing integration**).
- [ ] Voice search, flexible-date presets, near-me search, saved-search alerts and recently-viewed/recommended feeds.
- [ ] Listing gallery/lightbox, video/360 tour, floor plan, exact post-booking address, house rules, host profiles, reviews, Q&A and cancellation details.

### Stage 3 — Booking, checkout and payments
- [x] Listing detail date and guest fields; request-to-book is clearly marked as demo-only.
- [ ] Reservation engine, double-booking protection, price breakdown, taxes/fees, promo codes and discount rules (**Needs backend**).
- [ ] 24-hour holds, deposits, balance schedules, group trips, split payments and booking-for-others (**Needs backend**).
- [ ] Guest details, ID upload, QR check-in, flight details, modifications, cancellation, extensions and waitlists (**Needs backend**).
- [ ] Add-ons and stay + ride + cruise bundle checkout (**Needs backend**).
- [ ] Paystack/Flutterwave test-mode integration, signed webhooks, wallet ledger, refunds, gift cards, loyalty and host payouts (**Needs backend; never store secret keys in the browser**).
- [ ] Currency selector and downloadable invoices/receipts.

### Stage 4 — Guest, host and seasonal operations
- [x] Guest booking, wishlist, login/register, host and messaging route previews.
- [x] Detty December venue discovery cards for the seven requested Lagos venues.
- [x] Simple local itinerary-builder preview.
- [ ] Secure email/phone/Google authentication, OTP, 2FA and identity checks (**Needs backend/provider**).
- [ ] Persistent wishlist, trips, in-app messaging, notifications and saved-search alerts (**Needs backend**).
- [ ] Host listing wizard, photo upload/reordering, pricing calendar, blocked dates, iCal, request management, auto-replies, payouts and analytics (**Needs backend**).
- [ ] Detty event/ad scheduler, real venue distance ordering, New Year's countdown, traffic/security and late-check-in data.

### Stage 5 — Realtor, experiences, safety and admin
- [x] Experiences and concierge discovery pages.
- [x] Realtor workspace preview and working affordability/mortgage estimate widgets (illustrative assumptions).
- [x] Safety guidance page with emergency number 112 and anti-scam guidance.
- [x] Admin dashboard preview.
- [ ] Listing wizard, inspections/viewings, callback leads, agent profiles and document checklist.
- [ ] Real experiences inventory, scheduling, add-ons and concierge chat (**Needs backend**).
- [ ] Identity/property verification, verified-only reviews, SOS workflow, reporting/disputes and moderation (**Needs backend and human operations**).
- [ ] Admin listing approvals, user/booking/refund management, commissions/VAT settings, roles, audit log, CMS and CSV exports (**Needs backend**).

### Stage 6 — Growth, SEO, PWA and compliance
- [x] Basic metadata and OpenGraph defaults.
- [x] Privacy, terms and help route placeholders (not legal advice or final policies).
- [ ] Area/service SEO landing pages, sitemap, structured data, blog, travel guides and content CMS.
- [ ] PWA manifest, install flow, service worker, offline booking details and data-saver mode.
- [ ] Analytics, newsletter, referral/affiliate tracking, social integrations and consent management.
- [ ] NDPA privacy review, cookie consent, retention controls, terms and security review.
- [ ] Production QA across devices, browsers, accessibility and network conditions.

## Important demo boundaries

This is a frontend product prototype. Sample listings, prices, availability, reviews and host identities are not live offers or verification records. No reservation, payment, refund, message, identity check, payout or support request is actually processed. Do not enter real passwords, payment details or identity documents.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deployment

The Vercel project root directory must be `hannytherealtor`. Build command: `npm run build`. Use Node.js 22.x.

## Brand tokens

- Lagoon Teal: #0F8B8D
- Sunset Coral: #EF5B3C
- Royal Violet: #6C3FD1
- Mist: #F4F8F9
- Slate: #2E3A59

No gold, yellow, amber or black brand colours are used.
