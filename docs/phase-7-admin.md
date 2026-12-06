# Phase 7 — Admin setup

Apply migrations in order through 20261206000700_admin_roles_audit.sql.

## Make your account the owner

1. Create an account and sign in to DOUBLEMRSTAYS once.
2. In Supabase, open Authentication → Users and copy the UUID for your account.
3. Open SQL Editor, replace the UUID below, and run:

```sql
INSERT INTO public.admin_memberships (id, "authUserId", role, active)
VALUES (gen_random_uuid()::text, 'PASTE-AUTH-USER-UUID-HERE', 'owner', true)
ON CONFLICT ("authUserId")
DO UPDATE SET role = 'owner', active = true, "updatedAt" = now();
```

The UUID is the Supabase Auth user ID, not the customer record ID. Sign out and back in, then open /admin. Admin access requires an active admin_memberships row; the legacy Customer ADMIN flag alone grants no access.

## Roles

- owner: all modules.
- manager: listings, availability, bookings, concierge, guides, settings and audit history.
- concierge: overview, bookings and concierge requests.
- editor: overview and guides.

Every server action independently checks its required role. Navigation visibility is not a security boundary.
