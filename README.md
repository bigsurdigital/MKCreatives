# MK Creatives — React

The React version of the MK Creatives site (DJ & Videography), built with [Vite](https://vite.dev) + React 19.
It looks and behaves the same as the original HTML site in the `MK` folder, which is kept as a reference.

## Getting started

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install      # first time only
npm run dev      # start the dev server at http://localhost:5173
```

Other commands:

```bash
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

## Project layout

```
index.html               Page shell: title, fonts, favicon
public/assets/           Video, poster, logo images (served as /assets/...)
src/
  main.jsx               Entry point
  App.jsx                Puts the page sections together
  data/site.jsx          ALL site text & links (services, about, contact info…)
  lib/bookings.js        submitBooking() — what happens when the form is sent
  hooks/useReveal.js     Fade-in-on-scroll effect
  components/
    Nav.jsx              Top bar, Instagram icon, mobile menu
    Hero.jsx             Video background + spinning vinyl logo
    Services.jsx         Turntable decks + scroll-driven crossfader
    About.jsx
    Contact.jsx          "Book Your Date" + booking form
    Footer.jsx
    Icons.jsx            Inline SVG icons
  styles/global.css      All styles (same CSS as the original site)
```

## Editing content

Text, service lists, email and Instagram links all live in `src/data/site.jsx`.
Change them there and every component picks it up.

## Supabase (bookings, DJ login, emails)

Booking requests are saved in Supabase, the DJ manages them at `#/admin`
("Admin login" link in the footer), and visitors get an emailed copy of their request.

**Setup steps: see [SUPABASE_SETUP.md](SUPABASE_SETUP.md).**

```
supabase/schema.sql                    Tables + security rules (run in the SQL Editor)
supabase/rate_limit.sql                Anti-spam limits (run in the SQL Editor)
supabase/turnstile_lockdown.sql        Run after Turnstile works: blocks direct inserts
supabase/functions/booking-email/      Edge Function that sends the confirmation email
supabase/functions/submit-booking/     Edge Function: checks Turnstile, then saves the booking
src/lib/supabase.js                    Supabase client
src/lib/bookings.js                    submitBooking() used by the Book Now form
src/admin/                             The DJ's CMS: login, inbox, calendar, edit form
```

Until `.env.local` is filled in, the form falls back to opening the visitor's email app.
