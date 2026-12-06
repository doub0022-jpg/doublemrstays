# DOUBLEMRSTAYS

A considered luxury travel platform for stays, mobility, private cruises, curated experiences and concierge requests across selected destinations in Nigeria and South Africa.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Current product

- Responsive editorial homepage, navigation and category search.
- Stays, mobility, cruises, experiences, destination and Lagos Edit pages.
- Listing detail and enquiry flows.
- Customer authentication and an account area showing booking status, total, verified payments and outstanding balance.
- Customer booking requests; administrator review and approval with a serializable availability recheck. Customers can cancel unapproved requests or submit cancellation reviews for approved/paid bookings.
- Admin dashboard for listings, bookings, enquiries, customers and destinations.
- Paystack checkout for a 30% deposit followed by the outstanding balance; payment status is verified server-side against Paystack, with signed webhooks and duplicate-event handling.
- Saved collection, comparison of up to three listings and a trip-planning scratchpad. These three tools store their data locally on the current device and do not sync between devices.
- Consent-based newsletter subscriptions with an unsubscribe flow and an admin subscriber view.
- Concierge and VIP enquiry pages. Enquiries are validated and persisted before optional email notification.
- Demo-mode indexing safeguards, production sitemap, responsive layout and reduced-motion support.
- Playwright smoke tests for homepage navigation, saved items, comparison, trip planning and mobile overflow.

## Demo-mode safeguards

Demo mode is enabled by default. Sample listings, prices and imagery are demonstration content, not verified offers. Search and browsing can be explored, but live booking requests and payment checkout remain disabled. The website must not be presented as accepting real reservations until the production checklist below is complete.

## Environment and database setup

Copy `.env.example` to `.env.local`, configure the Supabase project, PostgreSQL connection strings, verified Resend sender and Paystack secret key. Create the Supabase Storage bucket named `listings` with the access policy appropriate for public listing photography.

Generate the Prisma client and apply the schema:

```bash
npx prisma generate
npx prisma db push
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Set `NEXT_PUBLIC_SITE_URL` to the real canonical HTTPS origin. The sitemap is emitted only when demo mode is disabled and this URL is configured.

## Production launch checklist

1. Configure and verify the production database, Supabase authentication and listing image storage.
2. Populate real inventory. Verify each listing, its capacity, features, location, photographs, price and availability; remove all sample content.
3. Set the canonical HTTPS `NEXT_PUBLIC_SITE_URL`.
4. Configure a verified Resend sender. Enquiries are saved to the database first; email notification is optional and must be tested.
5. Configure Paystack test credentials and verify deposit, balance, callback and signed webhook flows. The callback route is `/payment/return`; the webhook endpoint is `/api/webhooks/paystack`.
6. Test admin approval, overlapping booking attempts, capacity/date validation, customer account totals and duplicate payment webhooks.
7. Complete and obtain jurisdiction-specific legal review for the terms, privacy and cancellation/refund pages. Refunds are not automatically processed by this application; define and implement the operational refund procedure before taking payment.
8. Test the full journey on current Android, iOS and desktop browsers, including keyboard navigation and reduced-motion settings.
9. Only after all checks pass, set `NEXT_PUBLIC_DEMO_MODE=false` and enable the production payment environment.

Flutterwave is intentionally not enabled. Cross-device synchronization for saved items, comparisons and trip plans is not implemented; those tools remain on the current device. The legal pages are review drafts, not final legal advice.

## Booking and payment rules

A booking request is not a confirmed reservation. An administrator must review the request, recheck availability and approve it with a total price. Customers then pay through Paystack: a 30% deposit first, followed by the remaining balance. The browser never determines the amount due; the server verifies the provider transaction, currency, reference and amount before updating the booking.
