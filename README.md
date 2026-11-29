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

## Getting ready for Supabase

The plan is to store booking requests (and later the site content) in Supabase.

1. `npm install @supabase/supabase-js`
2. Copy `.env.example` to `.env.local` and fill in your project URL and anon key.
3. Create `src/lib/supabase.js`:
   ```js
   import { createClient } from '@supabase/supabase-js';
   export const supabase = createClient(
     import.meta.env.VITE_SUPABASE_URL,
     import.meta.env.VITE_SUPABASE_ANON_KEY
   );
   ```
4. Replace the body of `submitBooking()` in `src/lib/bookings.js` with an insert into a
   `bookings` table (an example is in the comment there). The form already calls
   that function, so nothing else has to change.

Right now the form opens the visitor's email app with the booking details filled in,
the same as the original site.
