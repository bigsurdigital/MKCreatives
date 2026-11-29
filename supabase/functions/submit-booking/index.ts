// Supabase Edge Function: submit-booking
//
// The Book Now form posts here when Cloudflare Turnstile is turned on.
// 1. Checks the Turnstile token with Cloudflare (proves a human sent it).
// 2. Validates the fields.
// 3. Saves the booking with the server's secret key, passing the visitor's IP
//    so the database rate limit (rate_limit.sql) still applies per visitor.
//
// Secrets this function needs (Edge Functions > Secrets):
//   TURNSTILE_SECRET_KEY   from Cloudflare > Turnstile > your widget
//   (SUPABASE_URL and the project's secret key are provided automatically)
//
// Deploy with "Verify JWT" turned OFF: visitors aren't logged in. The
// Turnstile check is what protects this function.

import { createClient } from 'npm:@supabase/supabase-js@2';

const TURNSTILE_SECRET = Deno.env.get('TURNSTILE_SECRET_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';

function secretKey() {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
    if (keys.default) return keys.default as string;
  } catch { /* fall through */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function field(v: unknown) {
  return typeof v === 'string' ? v.trim() : '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });

  if (!TURNSTILE_SECRET) {
    console.error('TURNSTILE_SECRET_KEY is not set');
    return reply(500, { error: 'Booking is temporarily unavailable.' });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: 'Bad request.' });
  }

  const name = field(body.name);
  const email = field(body.email);
  const phone = field(body.phone);
  const date = field(body.date);
  const details = field(body.details);
  const token = field(body.turnstileToken);

  if (!name || name.length > 120) return reply(400, { error: 'Please enter your name.' });
  if (!EMAIL_RE.test(email) || email.length > 254) return reply(400, { error: 'Please check your email address.' });
  if (phone.length > 40) return reply(400, { error: 'That phone number is too long.' });
  if (date && !DATE_RE.test(date)) return reply(400, { error: 'Please check the event date.' });
  if (details.length > 4000) return reply(400, { error: 'Event details are too long.' });
  if (!token) return reply(400, { error: 'Please complete the security check.' });

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('cf-connecting-ip') ||
    '';

  // 1. Is this a human?
  const form = new FormData();
  form.append('secret', TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  }).then((r) => r.json()).catch(() => ({ success: false }));

  if (!check.success) {
    return reply(403, { error: 'Security check failed. Please try again.' });
  }

  // 2. Save it.
  const db = createClient(SUPABASE_URL, secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'x-client-ip': ip } },
  });

  const { error } = await db.from('bookings').insert({
    name,
    email,
    phone: phone || null,
    event_date: date || null,
    details: details || null,
  });

  if (error) {
    if (error.message?.startsWith('Too many')) return reply(429, { error: error.message });
    if (error.code === '23514') return reply(400, { error: 'Please check your details and try again.' });
    console.error('Insert failed', error);
    return reply(500, { error: 'Could not save your request. Please try again.' });
  }

  return reply(200, { ok: true });
});
