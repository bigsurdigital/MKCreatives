import { useState } from 'react';
import { booking, contact } from '../data/site.jsx';
import { submitBooking } from '../lib/bookings.js';
import { InstagramIcon, MailIcon } from './Icons.jsx';

const empty = { name: '', email: '', phone: '', date: '', details: '' };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [note, setNote] = useState(null); // { text, ok }
  const [sending, setSending] = useState(false);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    if (!data.name || !data.email) {
      setNote({ text: 'Please add your name and email so I can reply.', ok: false });
      return;
    }
    setSending(true);
    try {
      await submitBooking(data);
      setNote({ text: `Opening your email app… if nothing happens, email ${contact.email} directly.`, ok: true });
    } catch (err) {
      console.error(err);
      setNote({ text: `Something went wrong. Please email ${contact.email} directly.`, ok: false });
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="section contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-copy reveal">
          <h2>{booking.title}</h2>
          <p>{booking.intro}</p>
          <div className="contact-methods">
            <a className="cm" href={contact.instagramUrl} target="_blank" rel="noopener">
              <span className="ic"><InstagramIcon color="#e7c45e" /></span>
              <span><span className="lbl">Instagram</span><br /><span className="val">@{contact.instagramHandle}</span></span>
            </a>
            <a className="cm" href={`mailto:${contact.email}`}>
              <span className="ic"><MailIcon color="#e7c45e" /></span>
              <span><span className="lbl">Email</span><br /><span className="val">{contact.email}</span></span>
            </a>
          </div>
        </div>

        <form className="book reveal" onSubmit={onSubmit} noValidate>
          <div className="field row">
            <div>
              <label htmlFor="name">Name</label>
              <input id="name" name="name" type="text" placeholder="Your name" required value={form.name} onChange={update} />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" placeholder="you@email.com" required value={form.email} onChange={update} />
            </div>
          </div>
          <div className="field row">
            <div>
              <label htmlFor="phone">Phone Number</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(831) 555-0123" value={form.phone} onChange={update} />
            </div>
            <div>
              <label htmlFor="date">Event Date</label>
              <input id="date" name="date" type="date" value={form.date} onChange={update} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="details">Event Details</label>
            <textarea id="details" name="details" placeholder="Type of event, location, vibe you're going for…" value={form.details} onChange={update} />
          </div>
          <button type="submit" className="btn btn-gold" disabled={sending}>Send Booking Request</button>
          {note && <p className={`form-note${note.ok ? ' ok' : ''}`} role="status">{note.text}</p>}
        </form>
      </div>
    </section>
  );
}
