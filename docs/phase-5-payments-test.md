# Phase 5 — booking and Paystack test-mode runbook

## Before local tests
1. Apply migrations in order, including `20261206000500_booking_payments.sql`, in Supabase SQL Editor. Earlier Phase 1–4 migrations must already be applied.
2. Confirm a verified, real test listing exists in `public."Listing"`; demo fixtures are deliberately not bookable.
3. Add server-only environment variables to local `.env` (never commit them):
   ```dotenv
   PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxx
   NEXT_PUBLIC_DEMO_MODE=false
   RESEND_API_KEY=re_xxxxxxxxx
   ENQUIRY_FROM=DOUBLEMRSTAYS <bookings@your-verified-domain.example>
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
   Use only a Paystack **test** secret key beginning `sk_test_`. Do not add the secret to a NEXT_PUBLIC variable.
4. Keep site_settings checkout fees/tax at zero until finance confirms them. The migration seeds zero values and no add-ons.
5. Start the app: `npm run dev`.

## Test checkout
1. Open a verified listing and choose dates, add-ons (none until configured), contact details and review.
2. Submit as a guest; verify a 15-minute HELD booking is created and the summary equals the server quote.
3. Open Paystack's hosted checkout and use Paystack's published test card details from the Paystack test documentation. Use any required test OTP/PIN shown in their docs. Never use a real card or live key.
4. Confirm the browser return page verifies the reference server-side. Confirm only the server's verification response changes payment/booking state.
5. Repeat the callback and webhook; verify the payment and booking are not duplicated.
6. Open a second browser and attempt overlapping dates for the same listing; the exclusion constraint must reject the second active hold.
7. Let a hold expire (or set holdExpiresAt into the past in the test database), then create another booking for those dates; the insert flow first clears expired holds.
8. Test cancellation with each policy. Refund rules are deliberately placeholders until the business owner approves windows, percentages, and fee treatment.

## Receive Paystack webhook locally
Paystack needs a public HTTPS endpoint. Run a tunnel such as `ngrok http 3000` or Cloudflare Tunnel, then set the Paystack dashboard webhook URL to:
`https://YOUR-TUNNEL-DOMAIN/api/webhooks/paystack`
Keep the tunnel running while testing. The endpoint reads the raw request body, checks `x-paystack-signature` using HMAC-SHA512 and your test secret, records event IDs idempotently, then independently calls Paystack's verify API before changing state.

## Receive webhook on Vercel Preview
1. Deploy the branch to a Vercel Preview deployment.
2. Set `PAYSTACK_SECRET_KEY` to the test secret and `NEXT_PUBLIC_DEMO_MODE=false` for Preview only.
3. In Paystack Dashboard (test mode), set webhook URL to `https://YOUR-PREVIEW-DEPLOYMENT.vercel.app/api/webhooks/paystack`.
4. Trigger a test transaction and inspect Vercel Function logs plus the `payment_events` table.
5. Do not set live keys or enable Production payments as part of this test.

## Before live payments — developer/finance/legal review
- [ ] Replace all Paystack test keys with production keys only after sign-off; verify no secret leaks into client bundles, logs, Git history or preview deployments.
- [ ] Confirm NGN pricing source, nightly/day rate semantics, cleaning fee, service fee, refundable caution deposit, add-ons, tax basis/rate and rounding with finance.
- [ ] Confirm Flexible, Moderate and Strict cancellation windows, refund percentages, non-refundable fees, deposit treatment and timezone rules; implement and test signed-off policy schedules.
- [ ] Confirm inventory data is real, verified, date-accurate and managed by authorised staff.
- [ ] Review exclusion constraint coverage for every inventory type and any multi-unit inventory requirements.
- [ ] Configure and test hold expiry cleanup, webhook retry/replay, provider outages, delayed callbacks and payment reconciliation.
- [ ] Confirm partial/full refund operations, chargebacks, disputes, reconciliation and refund idempotency.
- [ ] Verify customer identity/guest contact validation, email consent, privacy retention and access controls.
- [ ] Verify receipt numbering, tax invoice requirements, company legal details and email sender/domain authentication.
- [ ] Conduct penetration testing, rate limiting, CSRF/origin checks, abuse controls, audit logging and incident response review.
- [ ] Confirm Paystack account approval, settlement bank, fees, business category, terms, privacy and cancellation disclosures.
- [ ] Run concurrency, failure-path, browser/mobile, accessibility and production smoke tests; obtain written business approval before enabling live payments.
