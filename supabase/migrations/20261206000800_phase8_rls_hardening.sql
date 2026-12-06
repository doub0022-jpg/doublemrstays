-- Phase 8: close direct Data API access to operational tables not intended for browser access.
-- Prisma/server routes remain responsible for narrowly scoped access after auth and validation.
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['AvailabilityBlock','Enquiry'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated',t);
 END LOOP;
END $$;
-- Reviews are not currently submitted through a customer-facing verified-purchase workflow.
-- Public clients may only read approved reviews; all writes remain server/admin controlled.
ALTER TABLE public."Review" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."Review" FROM anon, authenticated;
DROP POLICY IF EXISTS "Public can read approved reviews" ON public."Review";
CREATE POLICY "Public can read approved reviews" ON public."Review"
 FOR SELECT TO anon, authenticated USING (approved=true);

GRANT SELECT ON TABLE public."Review" TO anon, authenticated;
