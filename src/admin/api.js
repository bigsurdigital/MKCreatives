import { supabase } from '../lib/supabase.js';

// Every call here is checked by Row Level Security in the database:
// only users in the `admins` table get any rows back or can change anything.

const FIELDS = ['name', 'email', 'phone', 'event_date', 'details', 'status'];

function clean(b) {
  const out = {};
  for (const f of FIELDS) {
    const v = typeof b[f] === 'string' ? b[f].trim() : b[f];
    out[f] = v === '' ? null : v;
  }
  return out;
}

export async function listBookings() {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createBooking(b) {
  const { data, error } = await supabase
    .from('bookings')
    .insert({ ...clean(b), source: 'admin' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBooking(id, b) {
  const { data, error } = await supabase
    .from('bookings')
    .update(clean(b))
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Approve / deny / back to pending. Only flips the flag.
export async function setStatus(id, status) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Permanent. There is no trash.
export async function deleteBooking(id) {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}
