# DOUBLEMRSTAYS

Luxury stays, premium mobility, private cruises, curated experiences and concierge services.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Cinematic motion design added

The homepage now includes the ten requested motion treatments:

1. **Dot Matrix Reveal** — the main headline resolves from a dotted mask.
2. **Liquid Distortion** — subtle SVG displacement on image cards during hover.
3. **Particle Morph** — a canvas particle field morphs around the DOUBLEMRSTAYS monogram.
4. **Record Wall** — layered destination and lifestyle imagery fans out on hover.
5. **Rift Transition** — internal page navigation uses a split-screen transition.
6. **Floral Scramble** — floating botanical motifs animate in the closing section.
7. **Grid Collage** — asymmetric image-led service cards.
8. **Book Flip** — the private collection cover rotates to reveal the next page.
9. **Warp Grid** — a perspective grid moves subtly behind the hero.
10. **Walkthrough Zoom** — the property interior zoom responds to scroll position.

The motion system uses CSS, the browser Canvas API and IntersectionObserver; no animation library was added. Reduced-motion preferences are respected and the particle count is reduced on smaller screens.

## Brand system

- Emerald: `#0B3D2E`
- Champagne gold: `#C9A96E`
- Ivory: `#FAF7F0`
- Charcoal: `#1C1C1A`
- Display type: Playfair Display
- Body type: Inter

## Before launch

This project remains in demo mode by default. Listings and prices are sample content. The homepage uses temporary Unsplash photography; replace it with the business's own licensed property, vehicle and cruise photography before launch.

Configure the variables in `.env.example`, create a Supabase project and the public `listings` Storage bucket, connect PostgreSQL, then run:

```bash
npx prisma generate
npx prisma db push
npm run build
```

Create and verify the real inventory, set up Resend with a verified sender, test the Paystack flow in test mode, and have the legal pages and cancellation policy reviewed before accepting payments. Do not set `NEXT_PUBLIC_DEMO_MODE=false` until all launch checks are complete.

## Existing platform features

- Responsive navigation and category search
- Stays, mobility, cruises, experiences and destination pages
- Concierge enquiries and WhatsApp contact
- Supabase email/password authentication
- Customer booking requests and admin availability workflow
- Admin dashboard for listings, bookings, enquiries, customers and destinations
- Server-side Paystack initialization and verification
- Security headers, enquiry rate limiting and honeypot

A booking request is not a confirmed reservation. Availability must be checked and approved by an administrator.


## Implementation notes

- The homepage and shared design system are editorial and responsive; the existing category search, listing detail, account, admin and enquiry flows remain in place.
- Demo mode is the safe default. It disables indexing and prevents the booking API from accepting live booking requests.
- Payment verification uses the server-side Paystack transaction record and checks currency, amount, booking reference and payment type. Repeated verified webhooks are handled idempotently.
- Set `NEXT_PUBLIC_SITE_URL` to the real canonical HTTPS origin before production so the sitemap and metadata use the correct domain.
- The legal pages currently contain review drafts, not final legal advice or approved customer terms. Complete them for the actual operating jurisdictions before launch.
- A GitHub Actions workflow runs the automated unit tests and production build on pushes and pull requests.
