// Dates are stored as plain 'YYYY-MM-DD' strings. These helpers never go
// through UTC, so a booking on the 14th always shows on the 14th.

export const toKey = (y, m, d) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export function todayKey() {
  const t = new Date();
  return toKey(t.getFullYear(), t.getMonth(), t.getDate());
}

export function niceDate(key, opts = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!key) return 'No date set';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', opts);
}

export const niceDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
