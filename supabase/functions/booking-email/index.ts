// Supabase Edge Function: booking-email
//
// Called by a Database Webhook every time a row is INSERTed into `bookings`.
// Sends the visitor a copy of what they submitted (and, optionally, a copy to
// the DJ). Bookings the DJ creates in the CMS (source = 'admin') are skipped.
//
// Secrets this function needs (Edge Functions > Secrets):
//   RESEND_API_KEY        from resend.com > API Keys
//   WEBHOOK_SECRET        any long random string; the webhook sends it in a header
//   BOOKING_FROM_EMAIL    e.g.  MK Creatives <booking@mkcreatives.com>
//   BOOKING_NOTIFY_EMAIL  (optional) DJ's email, gets a hidden copy of every request
//
// Deploy with "Verify JWT" turned OFF: the webhook doesn't send a user login,
// so this function checks WEBHOOK_SECRET itself instead.

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const WEBHOOK_SECRET = Deno.env.get('WEBHOOK_SECRET') ?? '';
const FROM = Deno.env.get('BOOKING_FROM_EMAIL') ?? '';
const NOTIFY = Deno.env.get('BOOKING_NOTIFY_EMAIL') ?? '';

type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  event_date: string | null;
  details: string | null;
  status: string;
  source: string;
};

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function esc(s: string | null | undefined) {
  return (s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!)
  );
}

function niceDate(d: string | null) {
  if (!d) return 'To be decided';
  return new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function emailHtml(b: Booking) {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px 16px 8px 0;color:#b8860b;font-size:12px;letter-spacing:2px;text-transform:uppercase;vertical-align:top;white-space:nowrap">${label}</td>` +
    `<td style="padding:8px 0;color:#222;font-size:15px">${value}</td></tr>`;
  return `<!doctype html><html><body style="margin:0;background:#f5f2ec;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <h1 style="font-size:24px;color:#111;margin:0 0 8px">Thanks, ${esc(b.name)}!</h1>
    <p style="color:#444;font-size:15px;line-height:1.6;margin:0 0 24px">
      Your booking request with <b>MK Creatives</b> came through. Here's a copy of what you sent.
      I'll get back to you soon with availability and the right package for your event.
    </p>
    <table style="border-collapse:collapse;width:100%;background:#fff;border-radius:8px;padding:8px 16px">
      ${row('Name', esc(b.name))}
      ${row('Email', esc(b.email))}
      ${row('Phone', esc(b.phone) || 'Not provided')}
      ${row('Event date', esc(niceDate(b.event_date)))}
      ${row('Details', esc(b.details).replace(/\n/g, '<br>') || 'None provided')}
    </table>
    <p style="color:#888;font-size:12px;margin-top:24px">
      Status: pending. Just reply to this email if anything needs to change.
    </p>
  </div></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const given = req.headers.get('x-webhook-secret') ?? '';
  if (!WEBHOOK_SECRET || !safeEqual(given, WEBHOOK_SECRET)) {
    return new Response('Unauthorized', { status: 401 });
  }

  let payload: { type?: string; table?: string; record?: Booking };
  try {
    payload = await req.json();
  } catch {
    return new Response('Bad JSON', { status: 400 });
  }

  const b = payload.record;
  if (payload.type !== 'INSERT' || payload.table !== 'bookings' || !b) {
    return new Response('Ignored', { status: 200 });
  }
  if (b.source !== 'website') {
    return new Response('Skipped (created by admin)', { status: 200 });
  }
  if (!RESEND_API_KEY || !FROM) {
    console.error('RESEND_API_KEY or BOOKING_FROM_EMAIL is not set');
    return new Response('Email not configured', { status: 500 });
  }

  const email: Record<string, unknown> = {
    from: FROM,
    to: [b.email],
    subject: 'Your MK Creatives booking request',
    html: emailHtml(b),
    reply_to: NOTIFY || undefined,
  };
  if (NOTIFY) email.bcc = [NOTIFY];

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(email),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error('Resend error', res.status, text);
    return new Response('Email failed', { status: 502 });
  }
  return new Response('Sent', { status: 200 });
});
