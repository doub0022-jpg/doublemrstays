# hannytherealtor

Mobile-first Lagos marketplace for shortlets, apartments, boutique hotels, cars, boat cruises, long-let and for-sale property, experiences, concerts/events and concierge services.

## Product architecture and delivery rules

- **Frontend:** Next.js App Router, React, TypeScript and Tailwind CSS.
- **Current data layer:** typed local mock catalogue in `src/data/listings.ts`.
- **Planned production data layer:** Supabase/PostgreSQL with role-based access, row-level security, auditable booking, event, notification and payment records.
- **Planned integrations:** Google Maps Platform (primary), Leaflet/OpenStreetMap fallback only when no Google key is configured, Paystack/Flutterwave, event feeds, transactional email/SMS/WhatsApp, push notifications and identity verification.
- **Architecture rule:** keep API adapters, provider interfaces and design tokens separate from UI components so a React Native/Expo client can be added later.
- **Delivery rule:** deliver one stage at a time, complete each stage's checklist, document what is genuinely working, then proceed. Do not silently skip requirements.
- **Truth rule:** sample content must be labelled. Never invent real artist names, event dates, ticket prices, availability, ratings, reviews, host verification, travel times or safety claims.
- **Backend rule:** anything requiring secure persistence, live availability, payments, notifications, identity checks, partner feeds or human operations must say **Needs backend**, **Needs API key**, or **Needs partnership** until connected and tested.

## Brand and icon system

- Lagoon Teal `#0F8B8D`, Sunset Coral `#EF5B3C`, Royal Violet `#6C3FD1`, white, Mist `#F4F8F9`, Slate `#2E3A59`.
- No gold, yellow, amber or black brand colours, in any component, icon, map styling, illustration or state.
- Use Lucide (`lucide-react`) throughout. Every feature, menu item, filter, amenity, button and empty state receives an appropriate icon.
- Icon colours: slate default, teal active, coral favourites/alerts, violet Detty December/premium; subtle hover/tap motion.
- Create a custom duotone SVG icon set (teal with coral/violet accents) for categories and Lagos facilities: 24/7 Power, Generator, Inverter, Solar, Starlink/Fibre WiFi, Gated Estate, Front-door Camera, Smart Lock, Purified Water, Rooftop Pool, Lagoon View, Beachfront, Near Airport, Chauffeur, Police Escort, PS5, Snooker, DStv/Netflix and Detty December.
- Every listing shows its most popular facilities in an icon row.
- App icon assets: 192px, 512px and maskable; splash screen, favicon set and teal browser theme colour.

## Feature checklist — source of truth

Status meanings: **Built** = present and usable in this frontend; **Partial** = interface or local demo logic only; **Needs backend** = requires secure infrastructure or persistent service; **Needs API key** = requires configured external API; **Needs partnership** = requires an approved commercial data feed. Unchecked items are not claimed as complete.

### Stage 1 — Foundation, brand, design system and assets
- [x] Next.js + TypeScript + Tailwind foundation.
- [x] Original SVG brand mark and wordmark.
- [x] Strict brand palette: Lagoon Teal #0F8B8D, Sunset Coral #EF5B3C, Royal Violet #6C3FD1, white, mist #F4F8F9 and slate #2E3A59.
- [x] Responsive homepage, navigation, categories and promotional sections.
- [x] Sample Lagos inventory records across stays, cars and cruises; long-let and sale records are distinguished.
- [ ] Apply Lucide icons consistently to every UI control, amenity, filter, empty state and navigation item.
- [ ] Create duotone SVG category/facility icon family and listing facility icon rows.
- [ ] Create PWA icon set (192/512/maskable), splash assets, favicon set and teal theme colour.
- [ ] Separate design tokens and provider/API client layer from UI for future React Native/Expo reuse.
- [ ] Replace placeholder imagery with licensed/owner-supplied listing photos.
- [ ] Complete WCAG AA audit and keyboard/screen-reader testing.

### Stage 2 — Unified smart search, Google Maps, events and discovery
**Unified smart search**
- [x] Dedicated Explore, real-estate, cars, cruises and listing-detail routes.
- [x] Lagos place suggestions for main named areas and venues.
- [x] Basic typo aliases (e.g. "leki", "vi") and edit-distance matching.
- [x] Natural-language extraction for bedroom count, budget ceiling and requested night count.
- [x] Local filters for type, bedrooms, budget and price sorting; date input shell.
- [ ] Unified tabs: All / Stays / Cars / Cruises / Services / Detty December; group results by category.
- [ ] Type-or-speak search; parse phrases such as "romantic rooftop with lagoon view near Landmark, 3 nights" into removable filter chips (**voice recognition may require browser/device support**).
- [ ] "Why this result" explanation on each card, grounded only in known listing data; concise listing and review summaries (**Needs structured data/backend for live reviews**).
- [ ] Compare up to four wishlist listings side-by-side with differences.
- [ ] "Ask about this place" grounded only in listing description, published reviews and supplied photos (**Needs backend/AI provider**).
- [ ] Search-as-I-move-map, draw-an-area, price/nightlife/quiet/security layers and map radius filters.
- [ ] Traffic-aware query such as "within 30 min of Eko Convention Centre, Friday 6pm"; label all estimates and use Routes API only on request.
- [ ] Price heat-map calendar, Surprise me, Best match/Cheapest/Closest/Top rated sorting.
- [ ] Saved searches synced across devices, continue-where-you-left-off and availability alerts (**Needs backend**).

**Google Maps Platform (replaces Leaflet/OSM as primary map)**
- [ ] Google Maps JavaScript API with AdvancedMarkerElement, Places API (New) autocomplete and Routes API; do not use legacy Places/Distance Matrix APIs (**Needs API key and billing**).
- [ ] Environment variable `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`; restrict key by deployed domains and enabled APIs. Never commit keys.
- [ ] Setup guide: create Google Cloud project, enable billing and required APIs, create a Map ID, set domain/API restrictions, configure budget alerts and daily quota caps.
- [ ] Automatic Leaflet + OpenStreetMap fallback only when the Google key is absent, so demo mode remains usable.
- [ ] Use Places autocomplete session tokens and field masks; cache geocodes and listing-to-venue travel-time results.
- [ ] Use straight-line distance as the low-cost initial estimate; call Routes only after the user taps "Check travel time".
- [ ] Teal price pins with clustering, violet venue pins, coral selected pin, Search this area, 500m/1km/3km circles and list/map synchronisation.
- [ ] Custom click-handler draw-an-area tool.
- [ ] Street View preview on listing pages (**Needs API key and available imagery**).
- [ ] Directions links to Google Maps or Waze; nearby tabs for restaurants, pharmacies, ATMs and supermarkets.
- [ ] Brand-aligned cloud map styling via Map ID; prohibit black, gold, yellow and amber styling.

**Concert Finder and event data**
- [x] Concerts & Events discovery page shell with list/map tabs, artist/venue query, city and genre controls, Lagos/Abuja/Port Harcourt venue directory, and honest empty state (no fabricated events).\n- [ ] Connect event search to approved admin records; add date-range and ticket-price filters when sourced event data exists.
- [ ] City rollout: Lagos first, then Abuja, Port Harcourt, Ibadan, Enugu, Kano, Calabar and Benin City.
- [ ] Event model: title, artists, category, venue name/Google place_id/coordinates/city, start/end/doors times, external ticket URL, image, source, last_verified and status (confirmed/sample).
- [ ] Pluggable `EventProvider` interface.
- [ ] Admin-managed provider as default: admin event form, CSV import, guest/host Suggest an event form and approval queue (**Needs backend for persistence and moderation**).
- [ ] SerpApi Google Events adapter, server-side only, cached 6–12 hours, deduplicated and protected by `SERPAPI_KEY` (**Needs API key**).
- [ ] Partner-feed adapter placeholder for Nigerian ticketing providers (**Needs partnership**).
- [ ] Never scrape websites without permission. Sample event records must use real venue names and be labelled "Sample - editable in admin"; do not invent artists, dates or prices.
- [ ] Show "Confirm details with the organiser" on every event, including confirmed-feed entries.

**Stay near the event**
- [ ] Event detail "Stay near this event" panel; dates default to day before through day after and remain editable; guests selector.
- [ ] Show only listings actually available for selected dates and within 1/3/5km, checked against booking calendars (**Needs backend**); never infer availability from mock data.
- [ ] Sort by walking time, drive time (event-start traffic estimate), price and rating; omit rating sort until genuine review data exists.
- [ ] Badges only when substantiated: Walk to venue, Available for event dates, 24/7 power, Late check-in OK, Free cancellation.
- [ ] Event map with venue pin, radius circles and available listings.
- [ ] Sold-out area notification signup (**Needs backend**).
- [ ] Stay + Ride + After-party Cruise bundles, airport pickup and late checkout (**Needs backend**).
- [ ] Plan my night itinerary, shareable group link and Add to Google Calendar (**Needs backend for shared links and calendar sync**).
- [ ] Follow artist, venue or city; push/email/WhatsApp event alerts (**Needs backend and notification providers**).
- [ ] Unified search understands "stays near Eko Convention Centre this weekend" and date-specific venue queries.
- [ ] Detty December hub reuses the same event data and Google map; no separate fabricated event catalogue.

### Stage 3 — Booking, payments, transparent pricing, loyalty and Nigeria trust
**Booking and checkout**
- [x] Listing detail date and guest fields; request-to-book clearly marked demo-only.
- [ ] Calendar-backed availability, minimum stays, double-booking protection, booking holds/countdown, price quote, taxes/fees and promo rules (**Needs backend**).
- [ ] Request/instant booking, guest details, ID upload, QR check-in, flight details, modifications, cancellations, extensions and waitlists (**Needs backend**).
- [ ] Group trips, split payments, booking for another person, add-ons and unified stay + ride + cruise checkout (**Needs backend**).
- [ ] Dynamic cancellation policies by host and date range, including date-specific peak-season rules (**Needs backend**).
- [ ] Paystack/Flutterwave test-mode integration, signed webhooks, wallet ledger, refunds, gift cards, credits/cashback and host payouts (**Needs backend; secrets server-side only**).
- [ ] NGN/USD/GBP/EUR display, downloadable invoices and receipts.

**All-in pricing and deals**
- [ ] "All-in price, no surprises": show nightly rate, cleaning, service, security, electricity top-up (if any) and refundable caution fee before checkout.
- [ ] Enforce fee disclosure: no undisclosed fee may be added at check-in; requires enforceable host terms and booking backend.
- [ ] Total-price toggle and price-vs-similar-listings meter (**Needs reliable comparable data**).
- [ ] Price-drop tracker and price-match claim workflow (**Needs backend and human review**).
- [ ] Free Insider loyalty levels: Lagoon, Coral, Violet; unlock by completed stays, never drop; member price badge and automatic eligibility (**Needs backend**).
- [ ] Perks: early check-in/late checkout when available, upgrade, priority support and airport pickup discounts (**Needs backend and partner fulfilment**).
- [ ] Referral rewards, first-booking voucher, diaspora/corporate discounts and flash deals tied to real inventory (**Needs backend**).
- [ ] Caution-fee tracker, refund status/countdown after checkout, check-in/out photo checklist and dispute action (**Needs backend**).

**Nigeria trust and safety**
- [x] Safety guidance page with emergency number 112 and anti-scam guidance.
- [ ] Duplicate-photo detection and suspicious-listing moderation (**Needs backend/service and human review**).
- [ ] "Verified by visit" badge only after a recorded inspection with inspection date (**Needs backend and field operations**).
- [ ] Request live video walkthrough; payments held until check-in; formal booking record; never-pay-outside-app warnings (**Needs backend and operational policy**).
- [ ] Guest-reported power and internet reliability, including hours of light and fibre/Starlink speed; clearly label user reports and timestamps (**Needs backend/moderation**).
- [ ] Share live trip with trusted contact and SOS workflow (**Needs backend; emergency service limitations must be clear**).
- [ ] Verified chauffeurs/captains and PIN match for airport pickups (**Needs backend and identity/partner checks**).

### Stage 4 — App-like PWA, personalised home, trips and social
**PWA and mobile experience**
- [ ] Installable PWA with install prompt, onboarding slides, splash screen and offline shell.
- [ ] Mobile bottom tabs: Explore, Wishlists, Trips, Inbox and Profile.
- [ ] Swipeable galleries, pull-to-refresh, sticky Reserve bar, bottom-sheet filters and map cards.
- [ ] Haptic taps where supported; graceful fallback where unsupported.
- [ ] Passkey/biometric sign-in (**Needs backend/auth provider and device support**).
- [ ] Push notifications for booking updates, price drops, check-in, payment reminders and Detty December deals (**Needs backend and push service**).
- [ ] Offline booking pass with check-in code, address, rules, Wi-Fi and host WhatsApp; only expose sensitive details after booking (**Needs backend**).
- [ ] Apple/Google Wallet passes (**Needs backend and wallet integration**).
- [ ] App shortcuts for Search, My trips, Wallet and Support; native share sheet; WhatsApp deep links; tap-to-call and navigation to Google Maps/Waze/Uber/Bolt.
- [ ] Low-data mode and offline-friendly images/content.
- [ ] Reels-style vertical video feed for stays/cars/cruises with Save and Book actions (**Needs media storage/backend; booking remains server-validated**).

**Personalisation, trips and social**
- [ ] Personalised homepage: upcoming trip, continue planning, recommendations, trending, new nearby and deals (**Needs backend; recommendations must explain their basis**).
- [ ] Trips map with stay, nearby restaurants/things to do/travel times, countdown and check-in guide.
- [ ] Shared group itinerary: stays, cars, cruises, events, comments and payer visibility (**Needs backend**).
- [ ] Connections/friends and family, opt-in trip visibility and Travel Map (**Needs backend and granular privacy controls**).
- [ ] Neighbourhood pages using guest reviews for food, nightlife, noise, safety, power reliability and traffic; distinguish opinion from verified facts (**Needs backend/moderation**).
- [ ] Join a squad for open-seat boat parties/group experiences and group chat (**Needs backend and operator approval**).

### Stage 5 — Expanded inventory, services, host/business tools and support
**More things to book**
- [ ] Boutique hotels, guest houses and serviced residences as structured inventory.
- [ ] Services catalogue: airport pickup, chauffeur, private chef, meal delivery (jollof, suya, small chops), groceries, laundry, baby gear, cleaning, SIM/data, photographer, DJ, security, makeup/hair/barber and event planner (**Needs backend/partners for real bookings**).
- [ ] Experiences: sunset cruise, island day, food tour, Freedom Park, Lekki Conservation Centre, Badagry history tour, live music and boat parties (**Needs operator inventory and scheduling backend**).
- [ ] Icons collection for signature stays/experiences, such as lagoon-view penthouse, rooftop cinema and beach house; only real submitted inventory.

**Host and business**
- [x] Host and admin route previews.
- [ ] Host dashboard: year-over-year earnings, seasonal comparisons, Detty December pricing tips, occupancy forecast and competitor benchmarks (**Needs backend and reliable market data**).
- [ ] Auto-messages, check-in guide builder, house manual and cleaner scheduling (**Needs backend and notification integrations**).
- [ ] Hanny for Business: company accounts, staff invites, spending limits/approvals, monthly VAT/TIN invoices, traveller safety check-ins and expense reports (**Needs backend and finance/legal review**).
- [ ] Host listing wizard, media upload, pricing/calendar, iCal, request management, co-host roles, payouts, tax reporting and audit history (**Needs backend**).

**Support**
- [ ] AI assistant chat with action cards for extend stay, add guest, change dates and request refund; actions must call authenticated backend workflows and require confirmation for consequential changes (**Needs backend/AI provider**).
- [ ] English, Nigerian Pidgin, Yoruba, Igbo and Hausa support; human handover via WhatsApp, callback request and ticket tracker (**Needs backend, translation QA and support operations**).
- [ ] Human escalation and emergency limitations clearly distinguished from automated guidance.

### Stage 6 — Realtor, trust operations, growth, SEO and compliance
**Realtor and operations**
- [x] Realtor workspace preview and illustrative affordability/mortgage estimate widgets.
- [ ] Long-let/for-sale listing wizard, inspections/viewings, callback leads, agent profiles, document checklist and virtual tours.
- [ ] Admin event moderation, CSV imports, event source verification and suggested-event approval (**Needs backend**).
- [ ] Admin listing approvals, user/host/booking/refund management, commissions/VAT, roles, audit log, CMS, ad scheduler and exports (**Needs backend**).
- [ ] Identity/property verification, verified-only reviews, reporting/disputes, claims and moderation workflows (**Needs backend and trained human operations**).

**Growth, content and compliance**
- [x] Basic metadata and OpenGraph defaults.
- [x] Privacy, terms and help route placeholders (not final legal policies).
- [ ] Area/service SEO landing pages, sitemap, structured data, blog, travel guides and content CMS.
- [ ] Newsletter, referrals/affiliate tracking, Instagram/WhatsApp integrations, testimonials and partner pages.
- [ ] Analytics, consent management, cookie controls and retention settings.
- [ ] NDPA privacy review, terms, data export/deletion processes, security review, RBAC and rate limits.
- [ ] Production QA across devices, browsers, accessibility and network conditions.
- [ ] Load/performance testing, error monitoring, backups, incident response and launch checklist.

## Google Maps setup and cost controls

1. Create a Google Cloud project dedicated to hannytherealtor.
2. Enable billing, then enable Maps JavaScript API, Places API (New) and Routes API.
3. Create a Map ID and configure cloud map styling using only the approved brand palette.
4. Create a browser key for the frontend and restrict it to the production domain(s) and only required APIs; use a separate restricted key for local development if needed.
5. Store the browser key in `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`; never put server-only provider secrets in a `NEXT_PUBLIC_` variable.
6. Configure a billing budget alert and conservative per-API daily quota limits. A budget alert is not a hard spending cap; review quotas and billing regularly.
7. Use Places session tokens and field masks, cache geocodes and route results, and request Routes only after a user action.
8. If the Google key is missing, render the Leaflet/OpenStreetMap demo fallback without blocking the site.

Google Maps and its APIs can incur charges. Do not enable paid traffic or expose unrestricted keys. The setup remains **Needs API key** until the key, restrictions, quotas and live map are configured and tested.

## Event data and verification policy

- Admin-managed events are the default source. External ticket URLs must point to the organiser or ticket provider; hannytherealtor does not sell tickets.
- SerpApi is optional, server-side only, cached for 6–12 hours and requires `SERPAPI_KEY`. Do not scrape sites without permission.
- Partner feeds require written permission/partnership.
- Every event displays "Confirm details with the organiser". Sample events are labelled "Sample - editable in admin" and never masquerade as confirmed events.
- The event `last_verified` timestamp and `source` must be visible to admins; stale events should be flagged for review.
- "Stay near this event" must not show availability badges or claim a listing is available until the booking calendar confirms the dates.

## Important demo boundaries

This remains a frontend prototype until secure services are connected. Sample listings, prices, event entries, availability, reviews, travel estimates and host identities are not live offers or verification records. No reservation, payment, refund, message, identity check, payout, notification, event submission or support request is actually processed unless the relevant backend integration is implemented and tested. Do not enter real passwords, payment details or identity documents.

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


## Page route checklist

The full page inventory, stage assignments, route statuses, navigation requirements, legal-page rules and stage-end sitemap tables are maintained in [`docs/PAGE_ROUTE_CHECKLIST.md`](docs/PAGE_ROUTE_CHECKLIST.md). This document is part of the feature checklist and must be updated whenever a route is added, moved or completed. All newly listed routes remain **Planned** until implemented and verified.
