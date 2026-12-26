-- HANNYTHEREALTOR secure platform foundation
-- Additive migration. Existing accounts, listings, bookings and storage are preserved.
-- Admins are identified only by active admin_memberships rows; no email/password is hard-coded.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE OR REPLACE FUNCTION public.is_hanny_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_memberships m
    WHERE m.user_id = (SELECT auth.uid())
      AND m.active = true
      AND m.role = 'owner'
  );
$$;

CREATE OR REPLACE FUNCTION public.hanny_admin_mfa_ok()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.is_hanny_admin()
     AND COALESCE((SELECT auth.jwt() ->> 'aal'), 'aal1') = 'aal2';
$$;

REVOKE ALL ON FUNCTION public.is_hanny_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.hanny_admin_mfa_ok() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_hanny_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.hanny_admin_mfa_ok() TO authenticated;

-- Guest is the default role. Admin access is an explicit, separately granted membership.
CREATE TABLE IF NOT EXISTS public.admin_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_role text NOT NULL DEFAULT 'owner',
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_activity_log_created_idx
  ON public.admin_activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS admin_activity_log_actor_idx
  ON public.admin_activity_log(actor_id, created_at DESC);
ALTER TABLE public.admin_activity_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_activity_log FROM anon, authenticated;
GRANT SELECT ON public.admin_activity_log TO authenticated;
DROP POLICY IF EXISTS hanny_admin_read_activity ON public.admin_activity_log;
CREATE POLICY hanny_admin_read_activity ON public.admin_activity_log
  FOR SELECT TO authenticated USING (public.hanny_admin_mfa_ok());

-- Admin-managed promotional banners.
CREATE TABLE IF NOT EXISTS public.promo_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text,
  image_url text,
  target_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT promo_banners_valid_window CHECK (
    starts_at IS NULL OR ends_at IS NULL OR ends_at > starts_at
  )
);
ALTER TABLE public.promo_banners ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS promo_banners_public_read ON public.promo_banners;
CREATE POLICY promo_banners_public_read ON public.promo_banners
  FOR SELECT TO anon, authenticated
  USING (active = true AND (starts_at IS NULL OR starts_at <= now())
    AND (ends_at IS NULL OR ends_at > now()));
DROP POLICY IF EXISTS promo_banners_admin_manage ON public.promo_banners;
CREATE POLICY promo_banners_admin_manage ON public.promo_banners
  FOR ALL TO authenticated USING (public.hanny_admin_mfa_ok())
  WITH CHECK (public.hanny_admin_mfa_ok());

-- Reviews are private until approved by an administrator.
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text,
  body text NOT NULL,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (booking_id, user_id)
);
CREATE INDEX IF NOT EXISTS reviews_listing_approved_idx
  ON public.reviews(listing_id, created_at DESC) WHERE approved = true;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS reviews_public_approved_read ON public.reviews;
CREATE POLICY reviews_public_approved_read ON public.reviews
  FOR SELECT TO anon, authenticated USING (approved = true);
DROP POLICY IF EXISTS reviews_guest_create ON public.reviews;
CREATE POLICY reviews_guest_create ON public.reviews
  FOR INSERT TO authenticated WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = reviews.booking_id AND b.listing_id = reviews.listing_id
        AND b.guest_id = (SELECT auth.uid())
        AND b.status IN ('completed', 'checked_out')
    )
  );
DROP POLICY IF EXISTS reviews_admin_moderate ON public.reviews;
CREATE POLICY reviews_admin_moderate ON public.reviews
  FOR ALL TO authenticated USING (public.hanny_admin_mfa_ok())
  WITH CHECK (public.hanny_admin_mfa_ok());

-- Privacy consent records and user-initiated account deletion requests.
CREATE TABLE IF NOT EXISTS public.privacy_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_version text NOT NULL,
  consent_type text NOT NULL CHECK (consent_type IN ('essential_cookies','analytics_cookies','marketing')),
  granted boolean NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, policy_version, consent_type)
);
ALTER TABLE public.privacy_consents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.privacy_consents FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.privacy_consents TO authenticated;
DROP POLICY IF EXISTS privacy_consents_owner_all ON public.privacy_consents;
CREATE POLICY privacy_consents_owner_all ON public.privacy_consents
  FOR ALL TO authenticated USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text,
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','under_review','completed','rejected')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  admin_note text
);
CREATE INDEX IF NOT EXISTS account_deletion_requests_status_idx
  ON public.account_deletion_requests(status, requested_at);
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_deletion_requests FROM anon;
GRANT SELECT, INSERT ON public.account_deletion_requests TO authenticated;
DROP POLICY IF EXISTS account_deletion_owner_create ON public.account_deletion_requests;
CREATE POLICY account_deletion_owner_create ON public.account_deletion_requests
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS account_deletion_owner_read ON public.account_deletion_requests;
CREATE POLICY account_deletion_owner_read ON public.account_deletion_requests
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS account_deletion_admin_manage ON public.account_deletion_requests;
CREATE POLICY account_deletion_admin_manage ON public.account_deletion_requests
  FOR ALL TO authenticated USING (public.hanny_admin_mfa_ok())
  WITH CHECK (public.hanny_admin_mfa_ok());

-- Identity documents are private; verification status is never inferred from an upload.
CREATE TABLE IF NOT EXISTS public.id_verification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_path text NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('national_id','passport','drivers_license')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','needs_resubmission')),
  reviewer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewer_note text,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
CREATE INDEX IF NOT EXISTS id_verification_user_idx
  ON public.id_verification_requests(user_id, submitted_at DESC);
ALTER TABLE public.id_verification_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.id_verification_requests FROM anon;
GRANT SELECT, INSERT ON public.id_verification_requests TO authenticated;
DROP POLICY IF EXISTS id_verification_owner_read ON public.id_verification_requests;
CREATE POLICY id_verification_owner_read ON public.id_verification_requests
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS id_verification_owner_submit ON public.id_verification_requests;
CREATE POLICY id_verification_owner_submit ON public.id_verification_requests
  FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS id_verification_admin_review ON public.id_verification_requests;
CREATE POLICY id_verification_admin_review ON public.id_verification_requests
  FOR ALL TO authenticated USING (public.hanny_admin_mfa_ok())
  WITH CHECK (public.hanny_admin_mfa_ok());

-- Add payment/refund and policy references without changing existing booking records.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS cancellation_policy text NOT NULL DEFAULT 'moderate',
  ADD COLUMN IF NOT EXISTS refund_status text NOT NULL DEFAULT 'not_requested',
  ADD COLUMN IF NOT EXISTS refunded_at timestamptz,
  ADD COLUMN IF NOT EXISTS admin_note text;
CREATE UNIQUE INDEX IF NOT EXISTS bookings_payment_reference_unique
  ON public.bookings(payment_reference) WHERE payment_reference IS NOT NULL;

-- Database-enforced no-overlap protection for active reservations.
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_no_active_date_overlap
  EXCLUDE USING gist (
    listing_id WITH =,
    daterange(start_date, end_date, '[)') WITH &&
  )
  WHERE (status NOT IN ('cancelled','declined','refunded'));

-- Restrictive policies are ANDed with existing permissive policies. They prevent an
-- older broad admin policy from bypassing the MFA requirement for an admin account.
DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'listings','listing_media','availability_blocks','bookings','payments',
    'concierge_requests','events','audit_log'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS hanny_admin_mfa_gate ON public.%I', tbl);
    EXECUTE format(
      'CREATE POLICY hanny_admin_mfa_gate ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (NOT public.is_hanny_admin() OR public.hanny_admin_mfa_ok()) WITH CHECK (NOT public.is_hanny_admin() OR public.hanny_admin_mfa_ok())',
      tbl
    );
  END LOOP;
END $$;

-- The existing public listing bucket remains public for published listing images.
-- Identity documents use a separate private bucket with per-user folder isolation.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'hanny-id-verification',
  'hanny-id-verification',
  false,
  10485760,
  ARRAY['image/jpeg','image/png','application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS hanny_id_owner_upload ON storage.objects;
CREATE POLICY hanny_id_owner_upload ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'hanny-id-verification'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
DROP POLICY IF EXISTS hanny_id_owner_read ON storage.objects;
CREATE POLICY hanny_id_owner_read ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'hanny-id-verification'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR public.hanny_admin_mfa_ok()
    )
  );
DROP POLICY IF EXISTS hanny_id_admin_manage ON storage.objects;
CREATE POLICY hanny_id_admin_manage ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'hanny-id-verification' AND public.hanny_admin_mfa_ok()
  ) WITH CHECK (
    bucket_id = 'hanny-id-verification' AND public.hanny_admin_mfa_ok()
  );
DROP POLICY IF EXISTS hanny_id_admin_delete ON storage.objects;
CREATE POLICY hanny_id_admin_delete ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'hanny-id-verification' AND public.hanny_admin_mfa_ok()
  );

-- Every admin-originated mutation of core managed records gets an append-only audit event.
CREATE OR REPLACE FUNCTION public.hanny_capture_admin_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  row_data jsonb;
  record_id text;
BEGIN
  IF NOT public.hanny_admin_mfa_ok() THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;
  row_data := CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;
  record_id := COALESCE(row_data ->> 'id', row_data ->> 'slug');
  INSERT INTO public.admin_activity_log(actor_id, actor_role, action, entity_type, entity_id, metadata)
  VALUES (
    (SELECT auth.uid()),
    'owner',
    lower(TG_OP),
    TG_TABLE_NAME,
    record_id,
    jsonb_build_object('record_id', record_id)
  );
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.hanny_capture_admin_change() FROM PUBLIC;

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['listings','bookings','events','promo_banners','reviews']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS hanny_admin_audit_change ON public.%I', tbl);
    EXECUTE format(
      'CREATE TRIGGER hanny_admin_audit_change AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.hanny_capture_admin_change()',
      tbl
    );
  END LOOP;
END $$;

-- Notification outbox: application workers can deliver booking notices through configured
-- email/WhatsApp providers. No message is claimed delivered merely by inserting an outbox row.
CREATE TABLE IF NOT EXISTS public.notification_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE CASCADE,
  channel text NOT NULL CHECK (channel IN ('email','whatsapp')),
  destination text NOT NULL,
  template_key text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sent','failed')),
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS notification_outbox_queue_idx
  ON public.notification_outbox(status, created_at) WHERE status = 'queued';
ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.notification_outbox FROM anon, authenticated;


-- Explicit operational privileges: table grants alone never bypass RLS.
-- Admin actions require an active owner membership AND an aal2 session.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT SELECT ON public.payments TO authenticated;
GRANT SELECT ON public.booking_addons TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.concierge_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.events TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.reviews TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promo_banners TO authenticated;
GRANT UPDATE ON public.account_deletion_requests TO authenticated;
GRANT UPDATE ON public.id_verification_requests TO authenticated;
GRANT SELECT ON public.reviews, public.promo_banners TO anon;

DROP POLICY IF EXISTS hanny_admin_manage_bookings ON public.bookings;
CREATE POLICY hanny_admin_manage_bookings ON public.bookings
  FOR ALL TO authenticated USING (public.hanny_admin_mfa_ok())
  WITH CHECK (public.hanny_admin_mfa_ok());

DROP POLICY IF EXISTS hanny_admin_read_payments ON public.payments;
CREATE POLICY hanny_admin_read_payments ON public.payments
  FOR SELECT TO authenticated USING (public.hanny_admin_mfa_ok());

DROP POLICY IF EXISTS hanny_admin_read_booking_addons ON public.booking_addons;
CREATE POLICY hanny_admin_read_booking_addons ON public.booking_addons
  FOR SELECT TO authenticated USING (public.hanny_admin_mfa_ok());

DROP POLICY IF EXISTS hanny_admin_read_profiles ON public.profiles;
CREATE POLICY hanny_admin_read_profiles ON public.profiles
  FOR SELECT TO authenticated USING (public.hanny_admin_mfa_ok());

DROP POLICY IF EXISTS hanny_admin_manage_events ON public.events;
CREATE POLICY hanny_admin_manage_events ON public.events
  FOR ALL TO authenticated USING (public.hanny_admin_mfa_ok())
  WITH CHECK (public.hanny_admin_mfa_ok());

-- Payment status is deliberately not client-editable. Paystack webhooks must verify
-- the provider signature and transaction status in a server-only handler.
