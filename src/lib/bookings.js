import { contact } from '../data/site.jsx';
import { supabase } from './supabase.js';

// Set VITE_TURNSTILE_SITE_KEY to turn on the Cloudflare "are you human" check.
export const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

function friendly(message) {
  const err = new Error(message);
  err.friendly = message;
  return err;
}

/**
 * Sends a booking request from the public "Book Now" form.
 *
 * - Turnstile on:  posts to the submit-booking Edge Function, which checks the
 *                  human-check token and saves the booking.
 * - Turnstile off: inserts straight into the `bookings` table (allowed by RLS).
 * - Supabase not configured: opens the visitor's email app, like the original site.
 *
 * Either way the database rate limit applies, and a database webhook emails the
 * visitor a copy (supabase/functions/booking-email).
 *
 * Returns 'saved' or 'mailto'. Errors with .friendly can be shown to the visitor.
 */
export async function submitBooking({ name, email, phone, date, details, turnstileToken }) {
  if (supabase && turnstileSiteKey) {
    const { error } = await supabase.functions.invoke('submit-booking', {
      body: { name, email, phone, date, details, turnstileToken },
    });
    if (error) {
      let msg = '';
      try { msg = (await error.context.json()).error; } catch { /* not JSON */ }
      throw msg ? friendly(msg) : error;
    }
    return 'saved';
  }

  if (supabase) {
    // No .select() after insert: visitors are allowed to insert but not read.
    const { error } = await supabase.from('bookings').insert({
      name,
      email,
      phone: phone || null,
      event_date: date || null,
      details: details || null,
    });
    if (error) {
      if (error.message?.startsWith('Too many')) throw friendly(error.message);
      throw error;
    }
    return 'saved';
  }

  const subject = encodeURIComponent(`Booking Request — ${name}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPhone: ${phone || '(not provided)'}\nEvent Date: ${date || 'TBD'}\n\nDetails:\n${details || '(none provided)'}`
  );
  window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
  return 'mailto';
}
