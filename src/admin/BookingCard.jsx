import { useState } from 'react';
import { niceDate, niceDateTime } from './dates.js';

export const STATUS_LABEL = { pending: 'Pending', approved: 'Approved', denied: 'Denied' };

export default function BookingCard({ booking: b, onStatus, onEdit, onDelete, busy }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <article className={`adm-booking is-${b.status}`}>
      <header className="adm-booking-head">
        <div>
          <h3>{b.name}</h3>
          <p className="adm-date">{niceDate(b.event_date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <span className={`adm-badge is-${b.status}`}>{STATUS_LABEL[b.status]}</span>
      </header>

      <dl className="adm-meta">
        <div><dt>Email</dt><dd><a href={`mailto:${b.email}`}>{b.email}</a></dd></div>
        <div><dt>Phone</dt><dd>{b.phone ? <a href={`tel:${b.phone}`}>{b.phone}</a> : '—'}</dd></div>
        <div><dt>Received</dt><dd>{niceDateTime(b.created_at)}{b.source === 'admin' && ' (added by you)'}</dd></div>
      </dl>
      {b.details && <p className="adm-details">{b.details}</p>}

      <div className="adm-actions">
        {b.status !== 'approved' && (
          <button className="adm-btn is-approve" disabled={busy} onClick={() => onStatus(b, 'approved')}>Approve</button>
        )}
        {b.status !== 'denied' && (
          <button className="adm-btn is-deny" disabled={busy} onClick={() => onStatus(b, 'denied')}>Deny</button>
        )}
        {b.status !== 'pending' && (
          <button className="adm-btn" disabled={busy} onClick={() => onStatus(b, 'pending')}>Mark pending</button>
        )}
        <button className="adm-btn" disabled={busy} onClick={() => onEdit(b)}>Edit</button>
        {confirming ? (
          <>
            <button className="adm-btn is-danger" disabled={busy} onClick={() => onDelete(b)}>Delete forever</button>
            <button className="adm-btn" onClick={() => setConfirming(false)}>Cancel</button>
          </>
        ) : (
          <button className="adm-btn is-ghost-danger" disabled={busy} onClick={() => setConfirming(true)}>Delete</button>
        )}
      </div>
    </article>
  );
}
