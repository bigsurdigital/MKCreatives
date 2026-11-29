-- =====================================================================
-- MK Creatives: booking rate limits (anti-spam)
-- Paste into Supabase > SQL Editor > New query > Run.  Safe to re-run.
--
-- Rejects a new booking from the website when:
--   * the same email already sent 3 in the last hour, or
--   * the same visitor (IP address) already sent 5 in the last hour, or
--   * the whole site already got 30 in the last 10 minutes (flood stopper).
-- Bookings the DJ creates in the CMS are never limited.
-- Change the numbers in the "limits" lines below if you need to.
-- =====================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Log of recent website bookings. IPs and emails are stored only as hashes
-- and are deleted after a day. Not reachable through the website API.
create table if not exists private.booking_attempts (
  id         bigint generated always as identity primary key,
  ip_hash    text,
  email_hash text not null,
  created_at timestamptz not null default now()
);
-- Extra safety: RLS on with no policies = no API access even if the schema
-- were ever exposed. The rate-limit function still works (it runs as the owner).
alter table private.booking_attempts enable row level security;
revoke all on private.booking_attempts from public, anon, authenticated;

create index if not exists booking_attempts_created_idx on private.booking_attempts (created_at);
create index if not exists booking_attempts_ip_idx      on private.booking_attempts (ip_hash, created_at);
create index if not exists booking_attempts_email_idx   on private.booking_attempts (email_hash, created_at);

create or replace function private.booking_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- limits
  max_per_email constant int := 3;    -- per email, per hour
  max_per_ip    constant int := 5;    -- per visitor IP, per hour
  max_total     constant int := 30;   -- whole site, per 10 minutes

  req_role text := coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role',
    nullif(current_setting('role', true), 'none')
  );
  headers  json := nullif(current_setting('request.headers', true), '')::json;
  v_ip     text;
  v_ip_h   text;
  v_mail_h text := md5(lower(trim(new.email)));
begin
  -- Only limit public submissions. Admins and the SQL editor pass straight through.
  if req_role is null or req_role not in ('anon', 'service_role') then
    return new;
  end if;

  if req_role = 'service_role' then
    -- Sent by our submit-booking Edge Function (Turnstile path), which
    -- passes the visitor's real IP in this header.
    v_ip := headers ->> 'x-client-ip';
  else
    -- Direct from the browser: first address in X-Forwarded-For.
    v_ip := split_part(coalesce(headers ->> 'x-forwarded-for', ''), ',', 1);
  end if;
  v_ip := nullif(trim(coalesce(v_ip, '')), '');
  v_ip_h := case when v_ip is null then null else md5(v_ip) end;

  delete from private.booking_attempts where created_at < now() - interval '1 day';

  if (select count(*) from private.booking_attempts
      where created_at > now() - interval '10 minutes') >= max_total then
    raise exception 'Too many booking requests right now. Please try again in a few minutes.'
      using errcode = 'P0001';
  end if;

  if (select count(*) from private.booking_attempts
      where email_hash = v_mail_h and created_at > now() - interval '1 hour') >= max_per_email then
    raise exception 'Too many booking requests from this email. Please try again later.'
      using errcode = 'P0001';
  end if;

  if v_ip_h is not null and (select count(*) from private.booking_attempts
      where ip_hash = v_ip_h and created_at > now() - interval '1 hour') >= max_per_ip then
    raise exception 'Too many booking requests. Please try again later.'
      using errcode = 'P0001';
  end if;

  insert into private.booking_attempts (ip_hash, email_hash) values (v_ip_h, v_mail_h);
  return new;
end;
$$;

revoke all on function private.booking_rate_limit() from public, anon, authenticated;

drop trigger if exists bookings_rate_limit on public.bookings;
create trigger bookings_rate_limit
before insert on public.bookings
for each row execute function private.booking_rate_limit();
