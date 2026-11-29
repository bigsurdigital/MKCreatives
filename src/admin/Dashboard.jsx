import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { listBookings, createBooking, updateBooking, setStatus, deleteBooking } from './api.js';
import BookingCard, { STATUS_LABEL } from './BookingCard.jsx';
import BookingForm from './BookingForm.jsx';
import Calendar from './Calendar.jsx';
import Modal from './Modal.jsx';

const FILTERS = ['pending', 'approved', 'denied', 'all'];

export default function Dashboard({ user }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('inbox'); // 'inbox' | 'calendar'
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState(null);
  const [selectedId, setSelectedId] = useState(null); // opened from calendar
  const [editing, setEditing] = useState(null); // null | 'new' | booking

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await listBookings());
    } catch (err) {
      console.error(err);
      setError('Could not load bookings. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, denied: 0, all: bookings.length };
    bookings.forEach((b) => { c[b.status] += 1; });
    return c;
  }, [bookings]);

  const shown = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);
  const selected = bookings.find((b) => b.id === selectedId) || null;

  const replace = (row) => setBookings((list) => list.map((b) => (b.id === row.id ? row : b)));

  async function run(id, fn) {
    setBusyId(id);
    setError('');
    try {
      await fn();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusyId(null);
    }
  }

  const onStatus = (b, status) => run(b.id, async () => replace(await setStatus(b.id, status)));

  const onDelete = (b) => run(b.id, async () => {
    await deleteBooking(b.id);
    setBookings((list) => list.filter((x) => x.id !== b.id));
    setSelectedId(null);
  });

  const onEdit = (b) => { setSelectedId(null); setEditing(b); };

  async function onSave(form) {
    if (editing === 'new') {
      const row = await createBooking(form);
      setBookings((list) => [row, ...list]);
    } else {
      replace(await updateBooking(editing.id, form));
    }
    setEditing(null);
  }

  const cardProps = { onStatus, onEdit, onDelete };

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="wrap adm-top-inner">
          <h1 className="adm-title">MK Bookings</h1>
          <div className="adm-top-right">
            <span className="adm-user">{user.email}</span>
            <a className="adm-btn" href="#">View site</a>
            <button className="adm-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
          </div>
        </div>
      </header>

      <main className="wrap adm-main">
        <div className="adm-toolbar">
          <div className="adm-tabs" role="tablist">
            <button role="tab" aria-selected={view === 'inbox'} className={view === 'inbox' ? 'on' : ''} onClick={() => setView('inbox')}>
              Inbox{counts.pending > 0 && <span className="adm-count">{counts.pending}</span>}
            </button>
            <button role="tab" aria-selected={view === 'calendar'} className={view === 'calendar' ? 'on' : ''} onClick={() => setView('calendar')}>
              Calendar
            </button>
          </div>
          <div className="adm-toolbar-right">
            <button className="adm-btn" onClick={load} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
            <button className="btn btn-gold adm-new" onClick={() => setEditing('new')}>+ New booking</button>
          </div>
        </div>

        {error && <p className="adm-error" role="alert">{error}</p>}

        {view === 'inbox' ? (
          <>
            <div className="adm-filters">
              {FILTERS.map((f) => (
                <button key={f} className={`adm-chip${filter === f ? ' on' : ''}`} onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : STATUS_LABEL[f]} <span>{counts[f]}</span>
                </button>
              ))}
            </div>
            {!loading && shown.length === 0 && (
              <p className="adm-empty">No {filter === 'all' ? '' : filter + ' '}bookings.</p>
            )}
            <div className="adm-list">
              {shown.map((b) => (
                <BookingCard key={b.id} booking={b} busy={busyId === b.id} {...cardProps} />
              ))}
            </div>
          </>
        ) : (
          <Calendar bookings={bookings} onSelect={(b) => setSelectedId(b.id)} />
        )}
      </main>

      {selected && (
        <Modal title="Booking" onClose={() => setSelectedId(null)}>
          <BookingCard booking={selected} busy={busyId === selected.id} {...cardProps} />
        </Modal>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'New booking' : 'Edit booking'} onClose={() => setEditing(null)}>
          <BookingForm initial={editing === 'new' ? null : editing} onSave={onSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
