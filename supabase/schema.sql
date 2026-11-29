-- =====================================================================
-- MK Creatives — bookings database
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run once on a fresh project.
-- =====================================================================

-- ---------- 1. Bookings table ----------------------------------------
create table public.bookings (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (
                char_length(email) <= 254
                and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
              ),
  phone       text check (char_length(phone) <= 40),
  event_date  date,
  details     text check (char_length(details) <= 4000),
  -- Approve / deny is just this flag. Nothing is deleted by approving or denying.
  status      text not null default 'pending'
              check (status in ('pending', 'approved', 'denied')),
  -- 'website' = sent through the Book Now form (gets a confirmation email)
  -- 'admin'   = created by the DJ in the CMS (no email)
  source      text not null default 'website'
              check (source in ('website', 'admin'))
);

create index bookings_event_date_idx on public.bookings (event_date);
create index bookings_status_idx     on public.bookings (status);

-- Keep updated_at current on every edit.
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

-- ---------- 2. Admins table ------------------------------------------
-- Only users listed here can see or manage bookings. Being logged in is
-- not enough on its own.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Returns true when the logged-in user is an admin.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant  execute on function public.is_admin() to authenticated;

-- ---------- 3. Lock everything down (Row Level Security) -------------
alter table public.bookings enable row level security;
alter table public.admins   enable row level security;

-- Start from zero access for the public API roles, then grant back only
-- what is needed.
revoke all on public.bookings from anon, authenticated;
revoke all on public.admins   from anon, authenticated;

-- Visitors (not logged in) may ONLY insert, and only these columns.
-- They can't choose the status, can't read, edit or delete anything.
grant insert (name, email, phone, event_date, details)
  on public.bookings to anon;

create policy "Visitors can submit a pending booking"
on public.bookings for insert to anon
with check (status = 'pending' and source = 'website');

-- Admins (the DJ) get full control.
grant select, insert, update, delete on public.bookings to authenticated;

create policy "Admins can read bookings"
on public.bookings for select to authenticated
using ((select public.is_admin()));

create policy "Admins can create bookings"
on public.bookings for insert to authenticated
with check ((select public.is_admin()));

create policy "Admins can update bookings"
on public.bookings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Admins can delete bookings"
on public.bookings for delete to authenticated
using ((select public.is_admin()));

-- The admins table has no policies, so nobody can read or change it
-- through the website. You manage it only here in the SQL editor.

-- =====================================================================
-- AFTER you create the DJ's login (Authentication > Users > Add user),
-- run this once, with the DJ's email, to make that user an admin:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'dj@example.com';
-- =====================================================================
