-- HannyTherealtor: grant the operations team access to customer concierge requests.
-- Owner/manager access remains subject to the existing AAL2 MFA requirement.
CREATE POLICY concierge_staff_read_requests
ON public.concierge_requests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.admin_memberships am
    WHERE am.user_id = (SELECT auth.uid())
      AND am.active = true
      AND am.role IN ('owner', 'manager', 'concierge')
  )
);

CREATE POLICY concierge_staff_update_requests
ON public.concierge_requests
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.admin_memberships am
    WHERE am.user_id = (SELECT auth.uid())
      AND am.active = true
      AND am.role IN ('owner', 'manager', 'concierge')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.admin_memberships am
    WHERE am.user_id = (SELECT auth.uid())
      AND am.active = true
      AND am.role IN ('owner', 'manager', 'concierge')
  )
);

CREATE POLICY concierge_admin_mfa_required_requests
ON public.concierge_requests
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (
  NOT EXISTS (
    SELECT 1
    FROM public.admin_memberships am
    WHERE am.user_id = (SELECT auth.uid())
      AND am.active = true
      AND am.role IN ('owner', 'manager')
  )
  OR (SELECT auth.jwt() ->> 'aal') = 'aal2'
)
WITH CHECK (
  NOT EXISTS (
    SELECT 1
    FROM public.admin_memberships am
    WHERE am.user_id = (SELECT auth.uid())
      AND am.active = true
      AND am.role IN ('owner', 'manager')
  )
  OR (SELECT auth.jwt() ->> 'aal') = 'aal2'
);
