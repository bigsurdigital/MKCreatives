import { useMemo, useState } from 'react';
import { toKey, todayKey, niceDate } from './dates.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Month view. Only APPROVED bookings that have an event date are shown.
export default function Calendar({ bookings, onSelect }) {
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const today = todayKey();

  const byDay = useMemo(() => {
    const map = {};
    for (const b of bookings) {
      if (b.status !== 'approved' || !b.event_date) continue;
      (map[b.event_date] ||= []).push(b);
    }
    return map;
  }, [bookings]);

  const { y, m } = cursor;
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);

  const monthPrefix = toKey(y, m, 1).slice(0, 7);
  const thisMonth = Object.keys(byDay)
    .filter((k) => k.startsWith(monthPrefix))
    .sort()
    .flatMap((k) => byDay[k]);

  const move = (delta) => setCursor(({ y, m }) => {
    const d = new Date(y, m + delta, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  return (
    <div className="adm-cal">
      <div className="adm-cal-head">
        <button className="adm-btn" onClick={() => move(-1)} aria-label="Previous month">‹</button>
        <h2>{new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
        <button className="adm-btn" onClick={() => move(1)} aria-label="Next month">›</button>
        <button className="adm-btn" onClick={() => setCursor({ y: now.getFullYear(), m: now.getMonth() })}>Today</button>
      </div>

      <div className="adm-cal-grid">
        {WEEKDAYS.map((w) => <div key={w} className="adm-cal-wd">{w}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} className="adm-cal-cell is-empty" />;
          const key = toKey(y, m, d);
          const items = byDay[key] || [];
          return (
            <div key={i} className={`adm-cal-cell${key === today ? ' is-today' : ''}${items.length ? ' has-items' : ''}`}>
              <span className="adm-cal-num">{d}</span>
              {items.map((b) => (
                <button key={b.id} className="adm-cal-chip" onClick={() => onSelect(b)} title={b.name}>
                  {b.name}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      <h3 className="adm-sub">Approved this month</h3>
      {thisMonth.length === 0 ? (
        <p className="adm-empty">No approved bookings this month.</p>
      ) : (
        <ul className="adm-cal-list">
          {thisMonth.map((b) => (
            <li key={b.id}>
              <button onClick={() => onSelect(b)}>
                <span className="adm-date">{niceDate(b.event_date)}</span> {b.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
