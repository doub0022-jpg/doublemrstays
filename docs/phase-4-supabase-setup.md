# Phase 4 — Supabase Auth and RLS setup

This repository uses Supabase Auth for identity and the existing Prisma `Customer` model for the application profile. The profile trigger in migration `20261206000400_auth_profiles_wishlist_rls.sql` creates one Customer row whenever Supabase Auth creates a user.

## 1. Apply the database migration

1. Open the Supabase project dashboard.
2. Go to **SQL Editor → New query**.
3. Paste the complete contents of `supabase/migrations/20261206000400_auth_profiles_wishlist_rls.sql`.
4. Run it and confirm there are no errors.
5. In **Database → Tables**, confirm the trigger exists on `auth.users` and RLS is enabled on `Customer`, `Favourite`, `Booking`, `Payment`, `Listing`, and `Destination`.

Run this migration only after the earlier project migrations have created the Prisma tables with their exact quoted names.

## 2. Configure email magic links

1. Open **Authentication → Providers → Email**.
2. Ensure the Email provider is enabled.
3. Enable email OTP / magic-link sign-in. The application calls `signInWithOtp`; it does not require a password.
4. Configure the email template to include the Supabase confirmation URL (the standard `{{ .ConfirmationURL }}` template variable).
5. Set an appropriate OTP expiry and email rate limits for your project.

## 3. Configure Google sign-in

1. In Google Cloud Console, create or select a project.
2. Configure the OAuth consent screen and publish/test it for the accounts that should be allowed to sign in.
3. Create an OAuth Client ID of type **Web application**.
4. Add this exact authorised redirect URI in Google Cloud:
   `https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback`
5. Copy the Google Client ID and Client Secret into **Supabase → Authentication → Providers → Google** and enable the provider.
6. Save the provider settings.

The Google redirect URI above is Supabase's provider callback. Do not replace it with the application's `/auth/callback` route.

## 4. Set Auth URL configuration

In **Supabase → Authentication → URL Configuration**:

- Site URL: your canonical production origin, e.g. `https://your-domain.example`.
- Redirect URLs: add `http://localhost:3000/auth/callback`.
- Add your production callback: `https://your-domain.example/auth/callback`.
- If you use a Vercel preview domain, add the exact preview callback URL(s) you intend to support. Prefer explicit URLs over a broad wildcard.

The application callback exchanges the Supabase PKCE code and then redirects to the requested internal account path.

## 5. Configure environment variables

Set these in local `.env` and in **Vercel → Project → Settings → Environment Variables** for Development, Preview and Production as appropriate:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<YOUR-PROJECT-REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<YOUR-SUPABASE-ANON-OR-PUBLISHABLE-KEY>
DATABASE_URL=<YOUR-POSTGRES-POOLER-URL>
DIRECT_URL=<YOUR-POSTGRES-DIRECT-URL>
```

- Use the Supabase project URL and public anon/publishable key. These are designed for browser use with RLS.
- Keep database credentials server-side. Never prefix database URLs, service-role keys or provider secrets with `NEXT_PUBLIC_`.
- Do not put a Supabase service-role key in the browser or commit secrets to Git.
- Redeploy after changing Vercel environment variables.

## 6. Test the complete sign-in flow

1. Open `/sign-in` and submit an email address. Confirm the magic link arrives and returns to `/account`.
2. Sign out, then use **Continue with Google**. Confirm Google returns through `/auth/callback` and lands on `/account`.
3. In Supabase **Authentication → Users**, confirm the new Auth user exists.
4. In the SQL editor, confirm exactly one matching row exists in `public."Customer"` with `"authId" = <Auth user UUID>`.
5. Save a listing while signed out, sign in, and visit `/account/saved`. The local wishlist should merge into the database. Refresh and confirm the saved heart remains active.
6. Open `/account/profile`, change the phone number, save, refresh, and confirm it persists.
7. Open `/account/bookings` as two different test users and confirm each sees only their own bookings.

## 7. RLS manual isolation checks

Use the Supabase SQL editor's authenticated-user context or test through the Supabase client using two separate test accounts. Do not use the service-role key for these tests because it bypasses RLS.

| Table | Manual test | Expected result |
|---|---|---|
| `Customer` | Sign in as A and select profiles | Only A's profile is returned |
| `Customer` | As A, update B's profile | Zero rows updated |
| `Favourite` | Sign in as A and select saved rows | Only A's saved rows are returned |
| `Favourite` | As A, insert a row with B's customerId | RLS violation |
| `Favourite` | As A, delete B's saved row | Zero rows deleted |
| `Booking` | Sign in as A and query B's bookings | Zero rows |
| `Payment` | Sign in as A and query payments for B's bookings | Zero rows |
| `Listing` | Signed out, select all listings | Only `verified = true` rows |
| `Destination` | Signed out, query a destination with no verified listing | Zero rows |

## Implementation notes

- `/account/*` and `/admin/*` are protected by middleware using Supabase `auth.getUser()`. Admin role checks remain server-side.
- `/login` redirects to the new `/sign-in` experience for compatibility.
- Signed-out wishlist IDs are held in browser localStorage. Once the user signs in, `WishlistSync` posts them to the authenticated merge endpoint; duplicate favourites are ignored.
- The account pages and wishlist API currently use the server-side Prisma connection and explicitly scope records to the authenticated Customer ID. Prisma connections do not automatically inherit Supabase RLS; RLS policies protect direct Supabase client access and remain essential if browser data access is added later.
- The SQL migration and provider setup are not applied automatically by a GitHub commit. Complete the dashboard steps above before enabling sign-in in production.
