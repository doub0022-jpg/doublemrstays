# HANNYTHEREALTOR secure platform setup

This change adds the database foundation for secure accounts, owner-only administration, MFA-gated administration, audit history, consent records, account deletion requests, ID-verification workflow, booking overlap protection, reviews, promo banners and a notification outbox.

## Important deployment order

1. Review and merge the secure-platform branch only after the preview build passes.
2. In Supabase SQL Editor, run the migration at `supabase/migrations/20261226000100_secure_accounts_bookings_admin.sql` against the existing HANNYTHEREALTOR project.
3. Confirm the existing owner membership is still active. Do not create an admin by setting a frontend email constant.
4. Configure Supabase Auth email templates, SMTP sender/domain, redirect allow-list and password policy.
5. Configure Google OAuth in Supabase Auth > Providers > Google using Google Cloud OAuth client credentials. Add the production callback URL shown by Supabase to the Google OAuth redirect URI allow-list. Keep the client secret in Supabase, not in frontend code.
6. Enable TOTP MFA in Supabase Auth. The first owner must enroll an authenticator and complete the challenge until the session assurance level is `aal2`.
7. Configure Paystack test keys as server-only Vercel environment variables: `PAYSTACK_SECRET_KEY` and `PAYSTACK_PUBLIC_KEY` (only expose a publishable key if the frontend actually needs it). Set the webhook URL to `/api/webhooks/paystack`. Never use a secret in a `NEXT_PUBLIC_*` variable.
8. Configure an email provider and WhatsApp Business provider before enabling real notifications. The migration creates an outbox only; a delivery worker/provider integration is still required.
9. Configure backups and point-in-time recovery in Supabase before accepting real customer bookings or ID documents.

## First administrator

The database already contains an active owner membership for the current administrator account. Do not add another admin based on an email string in application code.

For a fresh environment:
1. Create the intended owner account through the normal sign-up page and complete email verification.
2. In Supabase Dashboard > Authentication > Users, copy that account's UUID.
3. In SQL Editor, run the following after replacing the UUID with the verified account UUID:

```sql
insert into public.admin_memberships (user_id, role, active)
values ('REPLACE-WITH-VERIFIED-AUTH-USER-UUID', 'owner', true)
on conflict (user_id)
do update set role = 'owner', active = true;
```

4. Sign in, enroll TOTP MFA and verify a code. The admin route and database policies must require an `aal2` session.
5. Never expose the service-role key or grant owner membership from a public signup endpoint.

## Negative authorization test

1. Create a second account using a different email and complete verification.
2. Sign in as that ordinary account and open `/admin` directly.
3. The server route must redirect/reject it; a direct query to admin-only data must return no rows/permission denied.
4. Try a direct REST insert/update against `listings`, `promo_banners` and `admin_activity_log`. It must be denied.
5. Sign in as the owner without completing MFA. Admin data mutations must be denied.
6. Complete TOTP MFA and verify the owner can perform allowed actions and that an audit event is recorded.

## Configuration still required outside source code

- Google OAuth client ID/secret and approved callback.
- SMTP/email sender configuration and correct production redirect URLs.
- Paystack test/live keys, webhook secret validation and refund API wiring.
- WhatsApp Business API provider credentials and approved templates.
- ID-verification review process and data-retention schedule.
- Supabase backup/PITR configuration and restore test.
- Final Nigeria Data Protection Act 2023 legal review of Privacy Policy, Terms, retention, cookies, data-subject request and processor arrangements.

Do not collect identity documents until the private bucket, upload size/type validation, access policies, retention and deletion process have been tested end-to-end. Do not accept live payments until Paystack initialization, server verification, signed webhook idempotency and refund handling have been tested in test mode.

## Scope note

This is a database migration and operational setup guide, not a claim that every requested frontend page, API route, payment provider, notification delivery worker or legal document is already implemented. Those integrations must be completed and tested before production use.
