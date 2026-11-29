-- =====================================================================
-- Run this ONLY AFTER Turnstile is working on the live site
-- (SUPABASE_SETUP.md, "Spam protection B", last step).
--
-- Stops the browser from inserting bookings directly. From now on the only
-- way to submit is through the submit-booking Edge Function, which checks
-- Cloudflare Turnstile first, so bots can't skip the human check.
-- =====================================================================

drop policy if exists "Visitors can submit a pending booking" on public.bookings;
revoke insert on public.bookings from anon;

-- To undo (go back to direct inserts from the browser), run:
--
--   grant insert (name, email, phone, event_date, details) on public.bookings to anon;
--   create policy "Visitors can submit a pending booking"
--   on public.bookings for insert to anon
--   with check (status = 'pending' and source = 'website');
