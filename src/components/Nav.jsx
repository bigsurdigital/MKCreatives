import { useEffect, useState } from 'react';
import { contact } from '../data/site.jsx';
import { InstagramIcon } from './Icons.jsx';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const close = () => setOpen(false);
  const toggle = () => setOpen((o) => !o);

  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}`} id="nav">
      <div className="wrap nav-inner">
        <a className="nav-ig" href={contact.instagramUrl} target="_blank" rel="noopener" aria-label="MK on Instagram">
          <InstagramIcon />
        </a>

        <nav className={`nav-links${open ? ' open' : ''}`} id="navLinks">
          <a href="#services" onClick={close}>Services</a>
          <a href="#about" onClick={close}>About</a>
          <a href="#contact" className="nav-cta" onClick={close}>Book Now</a>
          <a className="nav-ig-menu" href={contact.instagramUrl} target="_blank" rel="noopener" aria-label="MK on Instagram" onClick={close}>
            <InstagramIcon />
          </a>
        </nav>

        <div
          className={`burger${open ? ' open' : ''}`}
          aria-label="Menu"
          aria-expanded={open}
          role="button"
          tabIndex={0}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
          }}
        >
          <span></span><span></span><span></span>
        </div>
      </div>
    </header>
  );
}
