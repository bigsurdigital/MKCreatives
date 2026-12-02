import { useEffect, useRef } from 'react';
import { services } from '../data/site.jsx';
import { DjIcon } from './Icons.jsx';

// ---------- Turntable reveal ----------
// Turning the record reveals the services one at a time, like playing through
// a tracklist. Two things turn it:
//   1. Scrolling: the section is tall with a sticky inner panel. When it
//      reaches the top of the screen it freezes in place, and scrolling turns
//      the record and reveals the services one by one. Once all are showing,
//      the page scrolls on. Scrolling back up reverses it.
//   2. Spinning it by hand: drag the record forward to reveal more, backward
//      to hide them. A flick keeps spinning and slows down on its own.
// The tonearm tracks across the record as more services are revealed.
// Animation writes styles straight to the DOM through refs so it stays smooth.

const STEP = 90;          // degrees of turn per service revealed
const ARM_REST = -4;      // tonearm off the record
// Where the needle sits, as a share of the record's radius
const NEEDLE_START = 0.86; // outer grooves (first service)
const NEEDLE_END = 0.56;   // near the label (last service)
const HOLD = 0.06;        // short pause at each end of the frozen section

export default function Services() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const fitRef = useRef(null);
  const vinylRef = useRef(null);
  const armRef = useRef(null);
  const platterRef = useRef(null);
  const listRef = useRef(null);
  const total = services.items.length;

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const fit = fitRef.current;
    const vinyl = vinylRef.current;
    const arm = armRef.current;
    const platter = platterRef.current;
    let armStart = 14, armEnd = 30; // replaced by measureArm() for each screen size
    const list = listRef.current;
    const items = Array.from(list.children);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let scrollPos = 0;   // services revealed by scrolling (0..total, fractional)
    let spinBonus = 0;   // extra revealed (or hidden) by turning the record by hand
    let pos = 0;         // what's actually shown: scrollPos + spinBonus, clamped
    let angle = 0;       // record angle on screen
    let velocity = 0;    // deg/s of a flick after letting go
    let dragging = false, lastPointerAngle = 0, lastMoveTime = 0;
    let shown = -1, raf = 0, last = 0;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    // Progress through the frozen section sets how many services are showing
    function readScroll() {
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = clamp(-section.getBoundingClientRect().top / travel, 0, 1);
      return clamp((p - HOLD) / (1 - 2 * HOLD), 0, 1) * total;
    }

    // Shrink the frozen panel if it's taller than the screen (short laptops, phones)
    // The turntable is smaller on phones, so work out the tonearm angles that
    // put the needle on the outer grooves and near the label for this size.
    function measureArm() {
      const pr = platter.getBoundingClientRect();
      if (!pr.width) return;
      const k = pr.width / platter.offsetWidth; // any scale-to-fit shrink
      const cx = pr.left + pr.width / 2, cy = pr.top + pr.height / 2;
      const R = (pr.width / 2) * 0.94;          // playable area of the vinyl
      const pv = arm.firstElementChild.getBoundingClientRect(); // pivot (round, so rotation doesn't move its center)
      const px = pv.left + pv.width / 2, py = pv.top + pv.height / 2;
      const L = (arm.offsetHeight - 22) * k;    // pivot center to needle
      const angleFor = (radius) => {
        for (let deg = 0; deg <= 80; deg += 0.25) {
          const t = (deg * Math.PI) / 180;
          if (Math.hypot(px - L * Math.sin(t) - cx, py + L * Math.cos(t) - cy) <= radius) return deg;
        }
        return null;
      };
      const a = angleFor(R * NEEDLE_START), b = angleFor(R * NEEDLE_END);
      if (a !== null && b !== null) { armStart = a; armEnd = Math.max(a, b); }
    }

    function fitToScreen() {
      fit.style.transform = 'none';
      const k = Math.min(1, (pin.clientHeight - 12) / fit.scrollHeight);
      fit.style.transform = k < 1 ? `scale(${k})` : 'none';
    }

    // Move pos and turn the record by the same amount
    function setPos(next) {
      const p = clamp(next, 0, total);
      angle += (p - pos) * STEP;
      pos = p;
      spinBonus = pos - scrollPos; // keep the hand-turned part in range
    }

    function draw() {
      vinyl.style.transform = `rotate(${angle}deg)`;
      const armDeg = pos <= 0.02 ? ARM_REST : armStart + (armEnd - armStart) * (pos / total);
      arm.style.transform = `rotate(${armDeg}deg)`;
      const n = Math.min(total, Math.floor(pos + 0.35));
      if (n !== shown) {
        items.forEach((li, i) => li.classList.toggle('on', i < n));
        shown = n;
      }
    }

    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      if (!dragging && Math.abs(velocity) > 2) {
        const d = velocity * dt;
        const before = pos;
        setPos(pos + d / STEP);
        if (pos === before) angle += d;      // past the ends the record still spins freely
        velocity *= Math.pow(0.15, dt);       // friction
      } else if (!dragging) velocity = 0;
      draw();
      raf = (!dragging && Math.abs(velocity) > 2) ? requestAnimationFrame(tick) : 0;
    }
    const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };

    function onScroll() {
      const next = readScroll();
      const delta = next - scrollPos;
      scrollPos = next;
      setPos(pos + delta);
      draw();
    }

    const pointerAngle = (e) => {
      const r = vinyl.getBoundingClientRect();
      return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    };
    const onDown = (e) => {
      dragging = true; velocity = 0;
      vinyl.setPointerCapture(e.pointerId);
      lastPointerAngle = pointerAngle(e);
      lastMoveTime = performance.now();
      vinyl.classList.add('grabbed');
    };
    const onMove = (e) => {
      if (!dragging) return;
      const a = pointerAngle(e);
      let d = a - lastPointerAngle;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      lastPointerAngle = a;
      const before = pos;
      setPos(pos + d / STEP);
      if (pos === before) angle += d;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastMoveTime) / 1000);
      lastMoveTime = now;
      velocity = velocity * 0.6 + clamp(d / dt, -1500, 1500) * 0.4;
      draw();
    };
    const onUp = () => {
      dragging = false;
      vinyl.classList.remove('grabbed');
      if (performance.now() - lastMoveTime > 80) velocity = 0; // held still before letting go
      kick();
    };
    const onKey = (e) => {
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (step !== undefined) { e.preventDefault(); setPos(Math.round(pos) + step); draw(); }
    };

    const onResize = () => { fitToScreen(); measureArm(); onScroll(); };
    if (reduce) {
      // No motion: no freezing, show everything; the record can still be turned by hand
      scrollPos = total; pos = total; spinBonus = 0;
    } else {
      section.classList.add('pinned');
      fitToScreen();
      document.fonts?.ready.then(() => { fitToScreen(); measureArm(); draw(); });
      scrollPos = readScroll(); pos = scrollPos;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
    }
    angle = pos * STEP;
    measureArm();
    draw();

    vinyl.addEventListener('pointerdown', onDown);
    vinyl.addEventListener('pointermove', onMove);
    vinyl.addEventListener('pointerup', onUp);
    vinyl.addEventListener('pointercancel', onUp);
    vinyl.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      section.classList.remove('pinned');
      vinyl.removeEventListener('pointerdown', onDown);
      vinyl.removeEventListener('pointermove', onMove);
      vinyl.removeEventListener('pointerup', onUp);
      vinyl.removeEventListener('pointercancel', onUp);
      vinyl.removeEventListener('keydown', onKey);
      cancelAnimationFrame(raf);
    };
  }, [total]);

  return (
    <section className="section services" id="services" ref={sectionRef} style={{ '--steps': total }}>
      <div className="svc-pin" ref={pinRef}>
      <div className="wrap svc-grid" ref={fitRef}>
        <div className="tt-wrap">
          <div className="tt">
            <div className="tt-platter" ref={platterRef}>
              <div
                className="tt-vinyl"
                ref={vinylRef}
                role="img"
                tabIndex={0}
                aria-label="Vinyl record. Spin it to reveal each service; arrow keys turn it one step."
              >
                <div className="tt-label"><DjIcon /></div>
              </div>
            </div>
            <div className="tt-arm" ref={armRef} aria-hidden="true">
              <span className="arm-pivot"></span><span className="arm-rod"></span><span className="arm-head"></span>
            </div>
            {/* Decorative volume slider, not interactive */}
            <div className="tt-vol" aria-hidden="true">
              <span className="tt-vol-track"></span><span className="tt-vol-cap"></span>
            </div>
            {/* Decorative crossfader, not interactive */}
            <div className="tt-xf" aria-hidden="true">
              <span className="tt-xf-track"></span><span className="tt-xf-cap"></span>
            </div>
          </div>
          <p className="tt-hint">Spin the record or keep scrolling</p>
        </div>

        <div className="svc-head">
          <h2><span className="gold-text">{services.title}</span></h2>
          <p className="svc-intro">{services.intro}</p>
        </div>

        <div className="svc-body">
          <h3 className="svc-sub">{services.listTitle}</h3>
          <ul className="svc-list svc-reveal" ref={listRef}>
            {services.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
      </div>
    </section>
  );
}
