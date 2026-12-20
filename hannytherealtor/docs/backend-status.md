# HannyTherealtor backend status

Last audited: 2026-12-20

## Active application and database

- The Vercel project `hannytherealtor` builds the Next.js application under `hannytherealtor/`.
- The connected Supabase project is the source of truth for the deployed application.
- Its public marketplace schema uses lower-case tables including `profiles`, `listings`, `listing_media`, `bookings`, `payments`, `concierge_requests`, `admin_memberships`, and `audit_log`.
- The root-level Prisma schema and the old `20261206...` SQL migrations describe a legacy, different schema. Do not run those legacy migrations against the active Hanny Supabase project.

## Phase 1 changes in repair branch

- Regenerated `src/types/database.types.ts` from the live Supabase schema, including `admin_memberships`.
- Typed the browser Supabase client with the generated `Database` type.
- Replaced hard-coded administrator-email authorization with an active `admin_memberships` owner/manager lookup.
- Added TOTP MFA setup and verification in the admin studio. Listing administration is gated on AAL2; database RLS remains the enforcement layer.
- Added an admin audit entry for listing create/status/delete actions.
- Aligned listing uploads with the live `hanny-listings` bucket: JPEG, PNG and WebP, maximum 5 MB per file.
- Connected customer email/password sign-in and registration to Supabase Auth; the profile row is prepared after sign-in.
- Connected authenticated concierge enquiry submissions to `concierge_requests`.
- Added a staff concierge inbox to the admin studio.
- Applied migration `20261220094126_hanny_staff_concierge_requests` to grant active owner/manager/concierge roles read/update access to concierge requests, with a restrictive AAL2 condition for owner/manager actions.

## Outstanding work

- Booking creation, availability conflict checks, booking lifecycle, customer booking history and host operations are not complete.
- Paystack initialization, verification, signed webhooks, reconciliation and refunds are not complete. No live or test payment should be accepted yet.
- Transactional email and support notifications are not configured.
- Customer wishlist is still local-only.
- Public listing detail/search pages still use sample data in places; the home page's live listing query is not a complete marketplace integration.
- Supabase Auth leaked-password protection is disabled and should be enabled in project Auth settings.
- Several RLS performance warnings remain. Review and optimize them without weakening access control.
- The active database's historical migration source files are not all represented in the repository. Reconcile the migration history before using automated `supabase db push` on a fresh or existing project.

## Deployment safety

- All changes are on `repair/supabase-phase1`.
- Production has not been deployed or promoted from this branch.
- Review and verify the Vercel preview before merging into the production branch.
