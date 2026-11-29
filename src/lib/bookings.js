import { contact } from '../data/site.jsx';

/**
 * Sends a booking request.
 *
 * Right now this opens the visitor's email app with the details filled in
 * (the same behaviour as the original site).
 *
 * When Supabase is set up, replace the body of this function with an insert
 * into a `bookings` table, e.g.:
 *
 *   import { supabase } from './supabase';
 *   const { error } = await supabase.from('bookings').insert({
 *     name, email, phone, event_date: date || null, details,
 *   });
 *   if (error) throw error;
 *
 * The form component only calls submitBooking(), so nothing else needs to change.
 */
export async function submitBooking({ name, email, phone, date, details }) {
  const subject = encodeURIComponent(`Booking Request — ${name}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPhone: ${phone || '(not provided)'}\nEvent Date: ${date || 'TBD'}\n\nDetails:\n${details || '(none provided)'}`
  );
  window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
}
