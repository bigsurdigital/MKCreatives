import { useRef, useState } from 'react';
import { booking, contact } from '../data/site.jsx';
import { submitBooking, turnstileSiteKey } from '../lib/bookings.js';
import Turnstile from './Turnstile.jsx';
import PrivacyPolicy from './PrivacyPolicy.jsx';
import { InstagramIcon, MailIcon } from './Icons.jsx';

const empty = { name: '', email: '', phone: '', date: '', details: '', website: '' };
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [note, setNote] = useState(null); // { text, ok }
  const [sending, setSending] = useState(false);
  const [token, setToken] = useState('');
  const turnstile = useRef(null);
  const [showPolicy, setShowPolicy] = useState(false);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    if (!data.name || !data.email) {
      setNote({ text: 'Please add your name and email so I can reply.', ok: false });
      return;
    }
    if (!EMAIL_RE.test(data.email)) {
      setNote({ text: 'That email address doesn\'t look right. Please check it.', ok: false });
      return;
    }
    // Hidden "website" field: real people never see it, spam bots fill it in.
    if (data.website) {
      setForm(empty);
      setNote({ text: 'Thanks! Your request was sent.', ok: true });
      return;
    }
    delete data.website;
    if (turnstileSiteKey && !token) {
      setNote({ text: 'Please wait for the security check below to finish, then send again.', ok: false });
      return;
    }
    setSending(true);
    try {
      const mode = await submitBooking({ ...data, turnstileToken: token });
      if (mode === 'saved') {
        setForm(empty);
        setNote({ text: `Thanks, ${data.name}! Your request was sent. I'll get back to you soon.`, ok: true });
      } else {
        setNote({ text: `Opening your email app… if nothing happens, email ${contact.email} directly.`, ok: true });
      }
    } catch (err) {
      console.error(err);
      setNote({ text: err.friendly || `Something went wrong. Please email ${contact.email} directly.`, ok: false });
    } finally {
      setSending(false);
      // Turnstile tokens work once; get a fresh one for the next send.
      turnstile.current?.reset();
    }
  }

  return (
    <section className="section contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-copy reveal">
          <h2>{booking.title}</h2>
          <p>{booking.intro}</p>
          <p className="contact-closing">{booking.closing}</p>
          <div className="contact-methods">
            <a className="cm" href={contact.instagramUrl} target="_blank" rel="noopener">
              <span className="ic"><InstagramIcon color="#e7c45e" /></span>
              <span><span className="lbl">Instagram</span><br /><span className="val">@{contact.instagramHandle}</span></span>
            </a>
          </div>
        </div>

        <form className="book reveal" onSubmit={onSubmit} noValidate>
          <div className="field row">
            <div>
              <label htmlFor="name">Name</label>
              <input id="name" name="name" type="text" placeholder="Your name" maxLength={120} required value={form.name} onChange={update} />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" placeholder="you@email.com" maxLength={254} required value={form.email} onChange={update} />
            </div>
          </div>
          <div className="field row">
            <div>
              <label htmlFor="phone">Phone Number</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(831) 555-0123" maxLength={40} value={form.phone} onChange={update} />
            </div>
            <div>
              <label htmlFor="date">Event Date</label>
              <input id="date" name="date" type="date" value={form.date} onChange={update} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="details">Event Details</label>
            <textarea id="details" name="details" placeholder="Type of event, location, vibe you're going for…" maxLength={4000} value={form.details} onChange={update} />
          </div>
          <div className="hp" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={update} />
          </div>
          {turnstileSiteKey && <Turnstile ref={turnstile} siteKey={turnstileSiteKey} onToken={setToken} />}
          <button type="submit" className="btn btn-gold" disabled={sending}>{sending ? 'Sending…' : 'Send Booking Request'}</button>
          <p className="form-legal">
            By sending, you agree to our{' '}
            <button type="button" className="link-btn" onClick={() => setShowPolicy(true)}>Privacy Policy</button>.
            {' '}Please don't include sensitive info.
          </p>
          {note && <p className={`form-note${note.ok ? ' ok' : ''}`} role="status">{note.text}</p>}
        </form>
        <PrivacyPolicy open={showPolicy} onClose={() => setShowPolicy(false)} />
      </div>
    </section>
  );
}
