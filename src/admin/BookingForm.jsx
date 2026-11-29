import { useState } from 'react';

const blank = { name: '', email: '', phone: '', event_date: '', details: '', status: 'pending' };

export default function BookingForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(() => ({ ...blank, ...Object.fromEntries(
    Object.entries(initial ?? {}).map(([k, v]) => [k, v ?? '']),
  ) }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setF((x) => ({ ...x, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (!f.name.trim() || !f.email.trim()) { setError('Name and email are required.'); return; }
    setBusy(true);
    setError('');
    try {
      await onSave(f);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not save.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="adm-form">
      <div className="field row">
        <div>
          <label htmlFor="bf-name">Name</label>
          <input id="bf-name" name="name" maxLength={120} required value={f.name} onChange={set} />
        </div>
        <div>
          <label htmlFor="bf-email">Email</label>
          <input id="bf-email" name="email" type="email" maxLength={254} required value={f.email} onChange={set} />
        </div>
      </div>
      <div className="field row">
        <div>
          <label htmlFor="bf-phone">Phone</label>
          <input id="bf-phone" name="phone" type="tel" maxLength={40} value={f.phone} onChange={set} />
        </div>
        <div>
          <label htmlFor="bf-date">Event date</label>
          <input id="bf-date" name="event_date" type="date" value={f.event_date} onChange={set} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="bf-status">Status</label>
        <select id="bf-status" name="status" value={f.status} onChange={set}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="denied">Denied</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="bf-details">Details</label>
        <textarea id="bf-details" name="details" maxLength={4000} value={f.details} onChange={set} />
      </div>
      {error && <p className="form-note" role="alert">{error}</p>}
      <div className="adm-actions">
        <button className="btn btn-gold" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="adm-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
