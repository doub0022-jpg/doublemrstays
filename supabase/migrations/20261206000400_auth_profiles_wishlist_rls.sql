-- DOUBLEMRSTAYS Phase 4: Auth profile provisioning and customer-owned data access.
-- Prisma model tables are quoted and case-sensitive.

create extension if not exists pgcrypto;

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare profile_name text;
begin
  profile_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Guest'
  );
  insert into public."Customer" ("id", "authId", "email", "name", "role")
  values (gen_random_uuid()::text, new.id::text, coalesce(new.email, ''), profile_name, 'CUSTOMER')
  on conflict ("authId") do update set "email" = excluded."email";
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_doublemrstays on auth.users;
create trigger on_auth_user_created_doublemrstays after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

create or replace function public.sync_auth_user_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public."Customer" set "email" = coalesce(new.email, "email")
  where "authId" = new.id::text;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated_doublemrstays on auth.users;
create trigger on_auth_user_email_updated_doublemrstays after update of email on auth.users
for each row execute procedure public.sync_auth_user_email();

alter table public."Customer" enable row level security;
alter table public."Favourite" enable row level security;
alter table public."Booking" enable row level security;
alter table public."Payment" enable row level security;
alter table public."Listing" enable row level security;
alter table public."Destination" enable row level security;

drop policy if exists "Customers can read own profile" on public."Customer";
create policy "Customers can read own profile" on public."Customer"
for select to authenticated using ("authId" = auth.uid()::text);

drop policy if exists "Customers can update own profile" on public."Customer";
create policy "Customers can update own profile" on public."Customer"
for update to authenticated using ("authId" = auth.uid()::text)
with check ("authId" = auth.uid()::text and role = 'CUSTOMER');

drop policy if exists "Customers can read own favourites" on public."Favourite";
create policy "Customers can read own favourites" on public."Favourite"
for select to authenticated using (exists (
  select 1 from public."Customer" c where c.id = "Favourite"."customerId" and c."authId" = auth.uid()::text
));

drop policy if exists "Customers can save own favourites" on public."Favourite";
create policy "Customers can save own favourites" on public."Favourite"
for insert to authenticated with check (exists (
  select 1 from public."Customer" c where c.id = "Favourite"."customerId" and c."authId" = auth.uid()::text
));

drop policy if exists "Customers can remove own favourites" on public."Favourite";
create policy "Customers can remove own favourites" on public."Favourite"
for delete to authenticated using (exists (
  select 1 from public."Customer" c where c.id = "Favourite"."customerId" and c."authId" = auth.uid()::text
));

drop policy if exists "Customers can read own bookings" on public."Booking";
create policy "Customers can read own bookings" on public."Booking"
for select to authenticated using (exists (
  select 1 from public."Customer" c where c.id = "Booking"."customerId" and c."authId" = auth.uid()::text
));

drop policy if exists "Customers can read own booking payments" on public."Payment";
create policy "Customers can read own booking payments" on public."Payment"
for select to authenticated using (exists (
  select 1 from public."Booking" b join public."Customer" c on c.id = b."customerId"
  where b.id = "Payment"."bookingId" and c."authId" = auth.uid()::text
));

drop policy if exists "Public can read verified listings" on public."Listing";
create policy "Public can read verified listings" on public."Listing"
for select to anon, authenticated using (verified = true);

drop policy if exists "Public can read destinations with verified inventory" on public."Destination";
create policy "Public can read destinations with verified inventory" on public."Destination"
for select to anon, authenticated using (exists (
  select 1 from public."Listing" l where l."destinationId" = "Destination".id and l.verified = true
));

-- Manual RLS tests:
-- Customer: sign in as A; select Customer rows; only A's profile is visible.
-- Favourite SELECT: sign in as A; select favourites; only A's rows are visible.
-- Favourite INSERT: as A, insert with B's customerId; expect an RLS violation.
-- Favourite DELETE: as A, delete B's favourite; expect zero rows deleted.
-- Booking: sign in as A; select B's bookings; expect zero rows.
-- Payment: sign in as A; select payments belonging to B's bookings; expect zero rows.
-- Listing: signed out; select listings; only verified=true rows are visible.
-- Destination: signed out; select destinations with no verified inventory; expect zero rows.
-- Customer UPDATE: as A, update B's profile; expect zero rows updated.
