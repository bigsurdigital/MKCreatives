import { useEffect, useRef } from 'react';
import { contact, privacy } from '../data/site.jsx';

// Popup that shows the privacy policy. Opened from the booking form and footer.
export default function PrivacyPolicy({ open, onClose }) {
  const closeBtn = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="pp-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pp-modal" role="dialog" aria-modal="true" aria-labelledby="pp-title">
        <div className="pp-head">
          <h2 id="pp-title">Privacy Policy</h2>
          <button ref={closeBtn} className="pp-x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="pp-body">
          <p className="pp-updated">Last updated: {privacy.updated}</p>
          {privacy.sections.map((s) => (
            <section key={s.heading}>
              <h3>{s.heading}</h3>
              {s.body.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          ))}
          <section>
            <h3>Contact</h3>
            <p>Questions, or want your info deleted? Email bigsurdigital@gmail.com.</p>
          </section>
        </div>
        <button className="btn btn-gold pp-ok" onClick={onClose}>Got it</button>
      </div>
    </div>
  );
}
