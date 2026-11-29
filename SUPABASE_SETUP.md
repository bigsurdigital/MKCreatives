# Supabase setup: bookings, DJ login & confirmation emails

The code is already written. This guide is the part only you can do: create the
accounts, paste in the database setup, and plug in the keys. Do the parts in order.
Plan on about 45 minutes.

## How it fits together

```
Visitor fills in "Book Now"
        │  (insert, status = pending)
        ▼
Supabase  bookings table ──(Database Webhook on INSERT)──► Edge Function "booking-email"
        ▲                                                        │
        │ read / edit / approve / deny / delete                  ▼
DJ logs in at  …/#/admin   (only users in the admins table)     Resend sends the visitor
                                                                 a copy of their request
```

**What keeps it secure**

- Visitors can **only add** bookings. They can't read, change or delete anything,
  and they can't set the status (it's always `pending`). This is enforced by the
  database itself (Row Level Security), not by the website code.
- Only accounts listed in the `admins` table can see or manage bookings. Logging in
  is not enough on its own.
- Public sign-ups are turned off, so nobody can create their own account.
- The "Admin login" link in the footer only opens the login page. The password is what protects it.
- The key in the website (the *publishable* key) is meant to be public.
  The **secret key** never goes in the website or on GitHub.

---

## Part 1: Create the Supabase project

1. Go to [supabase.com](https://supabase.com), sign up and click **New project**.
2. Name it `mk-creatives`, pick a region near you (e.g. **West US**), and create a
   strong **database password**. Save it in your password manager.
3. Wait a minute or two for the project to finish setting up.

## Part 2: Create the database tables and security rules

1. In the left sidebar open **SQL Editor** and click **New query**.
2. Open `supabase/schema.sql` from this project, copy **all** of it, paste it in and
   click **Run**. You should see "Success. No rows returned".
3. Check: open **Table Editor**. You should see `bookings` and `admins`, each marked
   with RLS enabled.

## Part 3: Turn off public sign-ups

1. Go to **Authentication → Sign In / Providers**.
2. Turn **off** "Allow new users to sign up" and save.

This means the only accounts that can exist are ones you create by hand.

## Part 4: Create the DJ's login

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter the DJ's email and a strong password. Tick **Auto Confirm User**. Click **Create user**.
3. Back in **SQL Editor**, run this with the DJ's real email to make that account an admin:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'dj@example.com';
   ```

   It should say "1 row" affected. If it says 0, the email doesn't match the user exactly.

> The login asks for an **email** and password. Supabase uses email as the username.

## Part 5: Connect the website (local first)

1. In Supabase, go to **Project Settings → API Keys**. Copy:
   - the **Project URL** (`https://xxxx.supabase.co`, also shown under **Project Settings → Data API**)
   - the **Publishable key** (`sb_publishable_…`). On older projects use the `anon` key.
   Do **not** copy the secret / `service_role` key.
2. In this project folder, copy `.env.example` to a new file named `.env.local` and fill it in:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxx
   ```

   `.env.local` is already in `.gitignore`, so it won't be uploaded.
3. Install the new library and start the site:

   ```bash
   npm install
   npm run dev
   ```

4. **Test the form:** open http://localhost:5173, fill in Book Now and send it.
   In Supabase → **Table Editor → bookings** the row should appear as `pending`.
   (No email yet. That's Part 6.)
5. **Test the CMS:** click **Admin login** in the footer (or go to
   http://localhost:5173/#/admin), log in as the DJ. You should see the booking in
   the Inbox. Try Approve. It moves to Approved and shows on the Calendar
   on its event date.

## Part 6: Confirmation emails (Resend)

Emails are sent by [Resend](https://resend.com) (the free plan is plenty).

### 6a. Set up Resend

1. Sign up at resend.com.
2. **Add and verify your domain** (Domains → Add domain, e.g. `mkcreatives.com`), then add
   the DNS records it shows you at your domain registrar. Wait until it says **Verified**.
   > Without a verified domain, Resend only lets you send to **your own** email
   > address, so visitors won't get their copy. You need to own a domain for this.
3. Go to **API Keys → Create API key** (permission: Sending access). Copy it.

### 6b. Add the function's secrets

1. Make a long random password for the webhook. For example, run this in a terminal and copy the output:

   ```bash
   node -e "console.log(crypto.randomUUID() + crypto.randomUUID())"
   ```

2. In Supabase go to **Edge Functions → Secrets** and add:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | the Resend API key |
   | `WEBHOOK_SECRET` | the random string from step 1 |
   | `BOOKING_FROM_EMAIL` | `MK Creatives <booking@mkcreatives.com>` (must use your verified domain) |
   | `BOOKING_NOTIFY_EMAIL` | *(optional)* the DJ's email. It gets a hidden copy of every request, and is where customer replies go |

### 6c. Deploy the function

1. Go to **Edge Functions → Deploy a new function → Via Editor**.
2. Name it exactly `booking-email`.
3. Delete the sample code, paste in all of `supabase/functions/booking-email/index.ts`, and click **Deploy**.
4. Open the function's **Details / Settings**, turn **off** "Verify JWT" (may be called
   "Enforce JWT Verification") and save.
   (The webhook doesn't send a login; the function checks `WEBHOOK_SECRET` instead.)

> Prefer the command line? `npx supabase login`, `npx supabase link`, then
> `npx supabase functions deploy booking-email --no-verify-jwt`.

### 6d. Create the Database Webhook

1. Go to **Database → Webhooks** (enable webhooks if asked), then **Create a new hook**.
2. Fill in:
   - **Name:** `booking_email`
   - **Table:** `bookings`
   - **Events:** tick **Insert** only
   - **Type:** Supabase Edge Functions → **booking-email**, method **POST**
   - **HTTP Headers:** add `x-webhook-secret` with the same random string as `WEBHOOK_SECRET`.
     If an `Authorization` header with a key was added automatically, delete it. The function doesn't need it.
3. Click **Create webhook**.

### 6e. Test it

Submit the Book Now form again using your own email. Within a few seconds you
should get "Your MK Creatives booking request". If not, see Troubleshooting.

Bookings the DJ adds inside the CMS **don't** send an email (they're marked `source = admin`).

## Part 7: Put it live on GitHub Pages

1. On GitHub, open the repo, go to **Settings → Secrets and variables → Actions → New repository secret**
   and add two secrets with the same values as your `.env.local`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. In Supabase go to **Authentication → URL Configuration**. Set **Site URL** to
   `https://bigsurdigital.github.io/MKCreatives/` (or your custom domain).
3. Commit and push:

   ```bash
   git add .
   git commit -m "Supabase bookings, DJ CMS and confirmation emails"
   git push
   ```

4. After the Action finishes, test the live site's form and log in at
   `https://bigsurdigital.github.io/MKCreatives/#/admin`.

## Spam protection A: rate limit (do this now, 2 minutes)

Stops anyone from flooding you with bookings, even if they skip the form.
A new website booking is rejected when the same **email** already sent 3 in the
last hour, the same **visitor** (IP address) sent 5, or the whole site got 30 in
10 minutes. Bookings you add in the CMS are never limited.

1. **SQL Editor → New query**, paste all of `supabase/rate_limit.sql`, click **Run**.
2. Test: send the Book Now form 4 times with the same email. The 4th should say
   *"Too many booking requests from this email…"*. Delete the test bookings in the CMS.

To change the limits, edit the three numbers near the top of the file and run it again.

## Spam protection B: Cloudflare Turnstile (about 20 minutes)

Adds a free, usually invisible "are you human" check to the form. Bookings then go
through the `submit-booking` Edge Function, which checks it on the server, so bots
can't skip it. It works with or without the confirmation emails.

The site only uses Turnstile once `VITE_TURNSTILE_SITE_KEY` is set, so nothing
changes until you get to step 4.

### 1. Create the Turnstile widget

1. Sign up / log in at [dash.cloudflare.com](https://dash.cloudflare.com) (free, no domain needed).
2. Open **Turnstile → Add widget**.
3. **Name:** `MK bookings`. **Hostnames:** add `bigsurdigital.github.io` and `localhost`
   (plus your custom domain if you add one later).
4. **Widget mode:** Managed. Click **Create**.
5. Copy the **Site Key** (public) and the **Secret Key** (private).

### 2. Add the secret to Supabase

**Edge Functions → Secrets → Add**: `TURNSTILE_SECRET_KEY` = the Turnstile **Secret Key**.

### 3. Deploy the function

1. **Edge Functions → Deploy a new function → Via Editor**, name it exactly `submit-booking`.
2. Paste all of `supabase/functions/submit-booking/index.ts`, click **Deploy**.
3. In the function's **Details / Settings**, turn **off** "Verify JWT" and save.
   (Visitors aren't logged in. The Turnstile check protects this function instead.)

### 4. Turn it on in the website

1. Add the **Site Key** to `.env.local`:
   ```
   VITE_TURNSTILE_SITE_KEY=0x4AAAAAAA...
   ```
2. Restart `npm run dev`. The Book Now form now shows a small security check above
   the button. Send a test booking and check it arrives in the CMS.
3. On GitHub add a repository secret `VITE_TURNSTILE_SITE_KEY` with the same Site Key,
   then commit and push. Test the form on the live site.

### 5. Lock the back door (only after step 4 works on the live site)

Bots could still skip the check by writing to the database directly. Close that off:
**SQL Editor**, paste `supabase/turnstile_lockdown.sql`, **Run**. Send one more test
booking from the live site to confirm it still works.

> If the form ever stops working after this, the function is the only way in. Check
> **Edge Functions → submit-booking → Logs**. The bottom of `turnstile_lockdown.sql`
> has an "undo" block that turns direct inserts back on.

## Using the CMS

- **Inbox:** filter Pending / Approved / Denied / All. Each booking has **Approve**,
  **Deny**, **Mark pending**, **Edit** and **Delete**. Approve/deny only changes the status.
- **Delete** asks you to click **Delete forever** to confirm. It's permanent, with no trash.
- **Calendar:** shows **approved** bookings on their event date. Click one to open it.
  The list under the calendar shows that month's approved bookings (handy on phones).
- **+ New booking:** add a booking yourself (e.g. one that came in by phone). No email is sent.

## Adding or removing admins later

```sql
-- add (create the user in Authentication > Users first)
insert into public.admins (user_id) select id from auth.users where email = 'someone@example.com';

-- remove
delete from public.admins where user_id = (select id from auth.users where email = 'someone@example.com');
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Form says "Something went wrong" | Check `.env.local` / GitHub secrets, then restart `npm run dev`. In the browser console, a "row-level security" error means `schema.sql` didn't fully run. |
| Login works but shows "No access" | The `insert into public.admins …` step was skipped or used a different email. |
| CMS says "Not connected" | The env variables are missing. Locally that's `.env.local`; live, it's the GitHub secrets (then re-run the Action). |
| No confirmation email | Edge Functions → booking-email → **Logs**. `401` means the header value doesn't match `WEBHOOK_SECRET`. A Resend error usually means the domain isn't verified or `BOOKING_FROM_EMAIL` isn't on it. Also check Database → Webhooks shows the hook on **Insert**. |
| Form says "Security check failed" | The Site Key in the website and the Secret Key in Supabase must come from the same Turnstile widget, and the site's hostname must be listed on the widget. |
| Form says "Booking is temporarily unavailable" | `TURNSTILE_SECRET_KEY` isn't set in Edge Functions → Secrets. |
| Email lands in spam | Finish all of Resend's DNS records for your domain (SPF/DKIM, and optionally DMARC). |

## Ideas for later

- Email the customer automatically when you approve or deny (a second webhook on **Update**).
- Free Supabase projects can pause after a period of no activity. Check your plan if the site goes quiet for a while.
