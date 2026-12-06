-- Phase 5: atomic booking holds, server-owned totals, Paystack idempotency and site settings.
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TYPE "BookingStatus" ADD VALUE IF NOT EXISTS 'PENDING';
ALTER TYPE "BookingStatus" ADD VALUE IF NOT EXISTS 'HELD';
ALTER TYPE "BookingStatus" ADD VALUE IF NOT EXISTS 'REFUNDED';
ALTER TABLE public."Booking" ALTER COLUMN "customerId" DROP NOT NULL;
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "guestName" text;
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "guestEmail" text;
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "guestPhone" text;
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "holdExpiresAt" timestamptz;
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "quote" jsonb;
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "policy" text NOT NULL DEFAULT 'moderate';
ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS "updatedAt" timestamptz NOT NULL DEFAULT now();
ALTER TABLE public."Payment" ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'pending';
ALTER TABLE public."Payment" ADD COLUMN IF NOT EXISTS "receiptUrl" text;
CREATE TABLE IF NOT EXISTS public.payment_events (
 id bigserial PRIMARY KEY, provider text NOT NULL, event_id text NOT NULL, event_type text NOT NULL,
 provider_reference text, received_at timestamptz NOT NULL DEFAULT now(), processed_at timestamptz,
 UNIQUE(provider,event_id)
);
CREATE TABLE IF NOT EXISTS public.site_settings (
 key text PRIMARY KEY, value jsonb NOT NULL DEFAULT '{}'::jsonb, updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.site_settings(key,value) VALUES ('checkout', jsonb_build_object(
 'cleaningFeeKobo',0,'serviceFeeBasisPoints',0,'refundableDepositKobo',0,'taxBasisPoints',0,'addOns',jsonb_build_array()
)) ON CONFLICT(key) DO NOTHING;
-- Existing statuses that represent confirmed/paid inventory are protected. New holds are
-- explicitly expired to CANCELLED before every insert, then constrained at the database.
ALTER TABLE public."Booking" ADD CONSTRAINT booking_no_overlapping_active_dates
 EXCLUDE USING gist ("listingId" WITH =, tsrange("start","end",'[)') WITH &&)
 WHERE ("status"::text IN ('HELD','PAID','CONFIRMED','DEPOSIT_PAID','APPROVED'));
CREATE INDEX IF NOT EXISTS booking_hold_expiry_idx ON public."Booking" ("holdExpiresAt") WHERE "status"::text='HELD';
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.payment_events FROM anon, authenticated;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read checkout settings" ON public.site_settings;
CREATE POLICY "Public can read checkout settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (key='checkout');
-- Only the server's privileged database connection may mutate site_settings/payment_events.
