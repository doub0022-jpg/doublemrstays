# Hannytherealtor page architecture and route checklist

This is the page-level feature checklist. Listing a route does not mean it has been implemented.

## Global rules — every page
- Mobile-first; Lagoon Teal `#0F8B8D`, Sunset Coral `#EF5B3C`, Royal Violet `#6C3FD1`, white, Mist `#F4F8F9`, Slate `#2E3A59`. No gold, yellow, amber or black.
- Use `lucide-react`; every page header and menu item has an icon. Include breadcrumbs, unique SEO title/description, share action, loading/empty/error states and a clear CTA.
- Lagos-first realistic content. No lorem ipsum or invented facts, prices, events, reviews, availability or verification. Illustrative records say **Sample - editable in admin**.
- Repeating areas, venues, guides, legal and help articles use data/MDX and one shared template per family.
- Legal pages say **Draft - have a Nigerian lawyer review before launch**.
- Mark dependencies **Needs backend**, **Needs API key** or **Needs partnership**.
- Desktop header: logo, Stays, Cars, Cruises, Services, Concerts, Deals, Help, Become a host, language/currency, wishlist and account; icon-led mega-menu. Footer sitemap columns Explore, Book, Host, Company, Support, Legal; app download/QR, newsletter, social and payment icons. Mobile full-screen menu and bottom tabs Explore, Wishlists, Trips, Inbox, Profile.
- Status is **Planned** until independently implemented and verified.

## Stage 1 — Shared shell and page standards
| Route / component | Status | Stage |
|---|---|---|
| Shared header, icon mega-menu, language/currency, account and wishlist controls | Planned | 1 |
| Footer sitemap, app QR, newsletter, social and payment-method icons | Planned | 1 |
| Mobile full-screen menu and Explore/Wishlists/Trips/Inbox/Profile bottom tabs | Planned | 1 |
| Shared breadcrumbs, SEO metadata, share, loading/empty/error and CTA components | Planned | 1 |

## Stage 2 — Discover, listings, real estate, events and content

### Discover
| Route | Status | Stage |
|---|---|---|
| `/` Home | Planned | 2 |
| `/search` list/map/filters | Planned | 2 |
| `/map` full-screen explorer | Planned | 2 |
| `/stays` | Planned | 2 |
| `/deals` | Planned | 2 |
| `/compare` | Planned | 2 |
| `/recently-viewed` | Planned | 2 |
| `/collections/[slug]` — Beachfront, Luxury, Budget, Family, Honeymoon, Work-from-home, Pet-friendly, Party-friendly, Long stay, Near airport | Planned | 2 |
| `/areas/[slug]` — Victoria Island, Ikoyi, Lekki Phase 1, Lekki, Ajah, Oniru, Banana Island, Eko Atlantic, Maryland, Ikeja GRA, Yaba, Surulere, Magodo, Gbagada | Planned — shared data template | 2 |
| `/wishlists` | Planned | 2 |
| `/wishlists/[id]` shareable | Planned — Needs backend for sync/share permissions | 2 |
| `/icons` signature stays/experiences | Planned | 2 |

### Listings and inventory
| Route | Status | Stage |
|---|---|---|
| `/stays/[slug]` | Planned | 2 |
| `/hotels`, `/hotels/[slug]` | Planned | 2 |
| `/cars`, `/cars/[slug]` | Planned | 2 |
| `/airport-transfers` | Planned | 2 |
| `/cruises`, `/cruises/[slug]` | Planned | 2 |
| `/services`, `/services/[slug]` | Planned — Needs backend/partners for real fulfilment | 2 |
| `/experiences`, `/experiences/[slug]` | Planned — Needs backend/operator inventory | 2 |
| `/hosts/[slug]` public host profile | Planned | 2 |

### Real estate
| Route | Status | Stage |
|---|---|---|
| `/properties` long-let/for-sale, `/properties/[slug]` | Planned | 2 |
| `/rent`, `/buy` | Planned | 2 |
| `/viewings` inspection booking | Planned — Needs backend | 2 |
| `/agents`, `/agents/[slug]` | Planned | 2 |
| `/valuation`, `/list-your-property` | Planned — Needs backend for lead handling | 2 |
| `/tools/rent-calculator`, `/tools/mortgage-calculator`, `/tools/trip-budget` | Planned | 2 |

### Events, Detty December and Lagos-specific discovery
| Route | Status | Stage |
|---|---|---|
| `/detty-december` | Planned | 2 |
| `/concerts`, `/concerts/[slug]` | Planned — Needs approved event data | 2 |
| `/venues`, `/venues/[slug]` | Planned — map/nearby stays/traffic data dependencies | 2 |
| `/plan-my-night` | Planned — Needs backend for shareable itineraries | 2 |
| `/events/submit` | Planned — Needs backend moderation | 2 |
| `/seasonal/[slug]` — Christmas, New Year, Valentine's, Easter, Eid, long weekends | Planned — shared data template | 2 |
| `/diaspora` | Planned | 2 |
| `/shoot-locations` | Planned | 2 |
| `/event-spaces` | Planned | 2 |
| `/groups` group/corporate quote | Planned — Needs backend | 2 |
| `/long-stay` | Planned | 2 |

### Guides and editorial discovery
| Route | Status | Stage |
|---|---|---|
| `/guides`, `/guides/[slug]` — Lagos survival, airport arrival, power/internet, traffic, safety, beaches, nightlife, food | Planned — shared data/MDX template | 2 |
| `/blog`, `/blog/[slug]` | Planned — shared CMS/MDX template | 2 |

**Stage 2 integrations:** Google Maps JavaScript API with AdvancedMarkerElement, Places API (New), Routes API and restricted key (**Needs API key**); Leaflet/OpenStreetMap only as no-key demo fallback. Event admin records/moderation (**Needs backend**), SerpApi (**Needs API key**), partner ticket feeds (**Needs partnership**). Never scrape without permission or invent event facts. Stay-near-event availability must query booking calendars (**Needs backend**).

## Stage 3 — Booking, checkout, payment and booking documents
| Route | Status | Stage |
|---|---|---|
| `/book/[type]/[id]` dates, guest details, add-ons, payment | Planned — Needs backend | 3 |
| `/cart` Stay + Car + Cruise bundle | Planned — Needs backend | 3 |
| `/checkout`, `/checkout/success`, `/checkout/failed` | Planned — Needs backend/payment provider | 3 |
| `/booking/[id]` modify/cancel/extend | Planned — Needs backend | 3 |
| `/booking/[id]/check-in` guide + QR | Planned — Needs backend | 3 |
| `/booking/[id]/invoice` printable | Planned — Needs backend | 3 |
| `/hold/[id]` reserve/pay-later countdown | Planned — Needs backend | 3 |
| `/split/[token]` friend share payment | Planned — Needs backend/payment provider | 3 |
| `/review/[bookingId]` verified review | Planned — Needs backend/moderation | 3 |
| `/caution-refund/[id]` tracker/dispute | Planned — Needs backend | 3 |

## Stage 4 — Guest identity, account, trips and personal app
| Route | Status | Stage |
|---|---|---|
| `/auth/login`, `/auth/signup`, `/auth/verify` OTP, `/auth/forgot-password` | Planned — Needs backend/auth and OTP provider | 4 |
| `/trips` | Planned — Needs backend | 4 |
| `/inbox`, `/inbox/[thread]` | Planned — Needs backend/realtime messaging | 4 |
| `/travel-map` | Planned — Needs backend/privacy controls | 4 |
| `/account`, `/account/profile` | Planned — Needs backend/auth | 4 |
| `/account/verification` ID | Planned — Needs backend/identity provider | 4 |
| `/account/security` passkeys/2FA | Planned — Needs backend/auth provider | 4 |
| `/account/payments`, `/account/wallet` | Planned — Needs backend/payment ledger | 4 |
| `/account/loyalty`, `/account/referrals` | Planned — Needs backend | 4 |
| `/account/notifications` | Planned — Needs backend/notification provider | 4 |
| `/account/privacy` | Planned — Needs backend | 4 |
| `/account/language-currency` | Planned | 4 |
| `/account/saved-searches` | Planned — Needs backend sync | 4 |
| `/account/travel-companions` | Planned — Needs backend and granular consent | 4 |
| `/app` install guide + QR | Planned | 4 |
| `/offline` | Planned | 4 |

## Stage 5 — Host, partner and business portals

### Host workspace
| Route | Status | Stage |
|---|---|---|
| `/host` become a host/earnings estimator | Planned | 5 |
| `/host/onboarding` listing wizard | Planned — Needs backend | 5 |
| `/host/dashboard`, `/host/listings`, `/host/calendar`, `/host/bookings` | Planned — Needs backend | 5 |
| `/host/inbox` | Planned — Needs backend | 5 |
| `/host/earnings`, `/host/payouts` | Planned — Needs backend/payment provider | 5 |
| `/host/pricing`, `/host/reviews`, `/host/insights` | Planned — Needs backend/reliable data | 5 |
| `/host/team` co-hosts | Planned — Needs backend/RBAC | 5 |
| `/host/verification` | Planned — Needs backend/identity checks | 5 |
| `/host/resources` hosting guide | Planned | 5 |

### Partners and business
| Route | Status | Stage |
|---|---|---|
| `/partners/cars`, `/partners/boats`, `/partners/services`, `/partners/agents` | Planned — Needs partner onboarding | 5 |
| `/business` | Planned | 5 |
| `/business/dashboard`, `/business/travellers` | Planned — Needs backend/RBAC | 5 |
| `/business/invoices` | Planned — Needs backend/accounting review | 5 |
| `/business/policy` spending limits/approvals | Planned — Needs backend/RBAC | 5 |

## Stage 6 — Trust, support, company, legal, system and admin

### Trust and support
| Route | Status | Stage |
|---|---|---|
| `/help`, `/help/[category]/[article]` | Planned — shared data-driven article template | 6 |
| `/contact` | Planned — Needs backend for requests | 6 |
| `/safety`, `/how-verification-works`, `/cancellation-policies`, `/accessibility` | Planned | 6 |
| `/protection` guest/host guarantee | Planned — Needs backend and approved policy | 6 |
| `/report`, `/disputes` | Planned — Needs backend/moderation/case operations | 6 |
| `/emergency` | Planned — emergency limitations must be explicit | 6 |

### Company and content
| Route | Status | Stage |
|---|---|---|
| `/about`, `/how-it-works`, `/team`, `/careers`, `/press`, `/partners` | Planned | 6 |
| `/affiliates`, `/referral` | Planned — Needs backend tracking/rewards | 6 |
| `/gift-cards`, `/loyalty` | Planned — Needs backend/payment ledger | 6 |
| `/faq`, `/testimonials`, `/newsletter`, `/sitemap` | Planned — newsletter needs email provider; testimonials require consent | 6 |

### Legal
| Route | Status | Stage |
|---|---|---|
| `/terms`, `/privacy` (NDPA), `/cookies` | Planned — Draft - have a Nigerian lawyer review before launch | 6 |
| `/host-terms`, `/payments-terms`, `/refund-policy` | Planned — Draft - have a Nigerian lawyer review before launch | 6 |
| `/community-guidelines`, `/anti-fraud` | Planned — Draft - have a Nigerian lawyer review before launch | 6 |

### System and utility
| Route | Status | Stage |
|---|---|---|
| 404, 500 | Planned | 6 |
| `/maintenance`, `/coming-soon`, `/search/no-results` | Planned | 6 |
| `/unsubscribe` | Planned — Needs email provider | 6 |
| `/thank-you` | Planned | 6 |

### Protected administration
Every admin route requires server-side authentication, RBAC, audit logging and secure data access (**Needs backend**); hiding links is not access control.
| Route | Status | Stage |
|---|---|---|
| `/admin` dashboard | Planned — Needs backend/RBAC | 6 |
| `/admin/listings`, `/admin/bookings`, `/admin/users`, `/admin/hosts` | Planned — Needs backend/RBAC | 6 |
| `/admin/payments`, `/admin/payouts`, `/admin/disputes` | Planned — Needs backend/RBAC | 6 |
| `/admin/events` concert manager | Planned — Needs backend/RBAC | 6 |
| `/admin/ads` scheduler, `/admin/promos` | Planned — Needs backend/RBAC | 6 |
| `/admin/cms` banners/pages, `/admin/blog` | Planned — Needs backend/RBAC | 6 |
| `/admin/reviews`, `/admin/support`, `/admin/reports` | Planned — Needs backend/RBAC | 6 |
| `/admin/settings` fees/VAT/policies | Planned — Needs backend/RBAC and finance/legal review | 6 |
| `/admin/roles`, `/admin/audit-log` | Planned — Needs backend/RBAC | 6 |

## Route conventions and release gate
- Host tools use `/host/*` to avoid collisions with public listing, calendar, booking and inbox routes. Host inbox is `/host/inbox`; guest inbox is `/inbox`. Admin tools use `/admin/*`.
- Dynamic route families validate records and show branded not-found states for unknown records. SEO uses canonical URLs and verified structured data only.
- Private account, booking, host and admin data must never leak through metadata or public caches.
- A route becomes **Built** only after implementation, page rules, loading/empty/error states, mobile/accessibility checks and required integration verification. A mock form is not a functioning booking, payment, identity, message or support workflow.
