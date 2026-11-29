import { useEffect, useRef } from 'react';
import { decks, servicesIntro } from '../data/site.jsx';
import { DjIcon, VideoIcon } from './Icons.jsx';

// ---------- Turntable crossfader ----------
// The section is tall with a sticky inner panel. While it's pinned, scrolling
// down moves the crossfader left -> right (and back when scrolling up). Once the
// fader reaches the end, normal scrolling continues to the next section.
//
// The animation updates styles directly on the DOM (through refs) rather than
// through React state, so it stays smooth at 60fps while scrolling.

const HOLD = 0.12; // short pause at each end before/after the fade
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function Deck({ deck, side, deckRef, vinylRef }) {
  return (
    <article className={`deck deck-${deck.id.toLowerCase()}`} ref={deckRef} data-side={side}>
      <div className="deck-top">
        <div className="platter">
          <div className="vinyl" ref={vinylRef}>
            <div className="vinyl-label">{deck.icon === 'dj' ? <DjIcon /> : <VideoIcon />}</div>
          </div>
          <div className="tonearm" aria-hidden="true">
            <span className="arm-pivot"></span><span className="arm-rod"></span><span className="arm-head"></span>
          </div>
        </div>
        <div className="deck-meta">
          <span className="deck-ch">{deck.channel}</span>
          <h3 className="deck-title">{deck.title}</h3>
          <span className="on-air"><i></i>{deck.status}</span>
        </div>
      </div>
      <p>{deck.description}</p>
      <ul className="svc-list">
        {deck.items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </article>
  );
}

export default function Services() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const fitRef = useRef(null);
  const deckARef = useRef(null);
  const deckBRef = useRef(null);
  const vinylARef = useRef(null);
  const vinylBRef = useRef(null);
  const faderRef = useRef(null);
  const capRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const fit = fitRef.current;
    const deckA = deckARef.current, deckB = deckBRef.current;
    const vinylA = vinylARef.current, vinylB = vinylBRef.current;
    const armA = deckA.querySelector('.tonearm'), armB = deckB.querySelector('.tonearm');
    const fader = faderRef.current, cap = capRef.current;
    const narrow = window.matchMedia('(max-width:860px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let x = 0, lvlA = 1, lvlB = 0;
    const travel = () => Math.max(1, section.offsetHeight - window.innerHeight);
    const sectionTop = () => section.getBoundingClientRect().top + window.scrollY;

    // Scale the pinned content down if it's taller than the screen
    function fitToScreen() {
      fit.style.transform = 'none';
      const avail = pin.clientHeight - 16;
      const k = Math.min(1, avail / fit.scrollHeight);
      fit.style.transform = k < 1 ? `scale(${k})` : 'none';
    }

    function render() {
      const p = clamp(-section.getBoundingClientRect().top / travel());
      x = clamp((p - HOLD) / (1 - 2 * HOLD));
      if (narrow.matches) {          // stacked decks: full crossfade
        lvlA = 1 - smooth(0.35, 0.65, x); lvlB = smooth(0.35, 0.65, x);
      } else {                       // equal-power curve, like a real mixer
        lvlA = Math.cos((x * Math.PI) / 2); lvlB = Math.sin((x * Math.PI) / 2);
      }
      deckA.style.setProperty('--lvl', lvlA.toFixed(3));
      deckB.style.setProperty('--lvl', lvlB.toFixed(3));
      deckA.classList.toggle('is-hidden', narrow.matches && lvlA < 0.5);
      deckB.classList.toggle('is-hidden', narrow.matches && lvlB < 0.5);
      section.style.setProperty('--x', x.toFixed(3));
      armA.style.setProperty('--arm', -8 + 30 * lvlA + 'deg');
      armB.style.setProperty('--arm', -8 + 30 * lvlB + 'deg');
      cap.style.left = x * 100 + '%';
      fader.setAttribute('aria-valuenow', Math.round(x * 100));
    }

    // Move the fader by moving the page to the matching scroll position
    const setX = (v, smoothScroll) => {
      const p = HOLD + clamp(v) * (1 - 2 * HOLD);
      window.scrollTo({ top: sectionTop() + p * travel(), behavior: smoothScroll ? 'smooth' : 'instant' });
    };

    const onResize = () => { fitToScreen(); render(); };
    window.addEventListener('scroll', render, { passive: true });
    window.addEventListener('resize', onResize);
    narrow.addEventListener('change', onResize);
    document.fonts?.ready.then(fitToScreen);
    fitToScreen(); render();

    // Drag / click the crossfader
    let dragging = false;
    const fromPointer = (e) => {
      const r = fader.getBoundingClientRect();
      setX((e.clientX - r.left) / r.width, false);
    };
    const onDown = (e) => { dragging = true; fader.setPointerCapture(e.pointerId); fromPointer(e); };
    const onMove = (e) => { if (dragging) fromPointer(e); };
    const onUp = () => { dragging = false; };
    const stop = (e) => e.stopPropagation();
    fader.addEventListener('pointerdown', onDown);
    fader.addEventListener('pointermove', onMove);
    fader.addEventListener('pointerup', onUp);
    fader.addEventListener('pointercancel', onUp);
    fader.addEventListener('click', stop);

    // Keyboard
    const onKey = (e) => {
      const step = { ArrowLeft: -0.1, ArrowDown: -0.1, ArrowRight: 0.1, ArrowUp: 0.1 }[e.key];
      if (step !== undefined) { e.preventDefault(); setX(x + step, true); }
      else if (e.key === 'Home') { e.preventDefault(); setX(0, true); }
      else if (e.key === 'End') { e.preventDefault(); setX(1, true); }
    };
    fader.addEventListener('keydown', onKey);

    // Click a deck to bring it in
    const deckClicks = [deckA, deckB].map((d) => {
      const fn = () => setX(+d.dataset.side, true);
      d.addEventListener('click', fn);
      return [d, fn];
    });

    // Spin the records at a speed set by each channel's level (33⅓ rpm ≈ 200°/s)
    let angA = 0, angB = 0, last = 0, visible = false, raf = 0;
    function tick(t) {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      angA = (angA + 200 * lvlA * dt) % 360; angB = (angB + 200 * lvlB * dt) % 360;
      vinylA.style.transform = `rotate(${angA}deg)`; vinylB.style.transform = `rotate(${angB}deg)`;
      raf = visible ? requestAnimationFrame(tick) : 0;
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !reduce.matches;
      if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    });
    io.observe(section);

    return () => {
      window.removeEventListener('scroll', render);
      window.removeEventListener('resize', onResize);
      narrow.removeEventListener('change', onResize);
      fader.removeEventListener('pointerdown', onDown);
      fader.removeEventListener('pointermove', onMove);
      fader.removeEventListener('pointerup', onUp);
      fader.removeEventListener('pointercancel', onUp);
      fader.removeEventListener('click', stop);
      fader.removeEventListener('keydown', onKey);
      deckClicks.forEach(([d, fn]) => d.removeEventListener('click', fn));
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="services" id="services" ref={sectionRef}>
      <div className="svc-pin" ref={pinRef}>
        <div className="wrap svc-fit" ref={fitRef}>
          <div className="section-head reveal">
            <h2><span className="gold-text">{servicesIntro.title}</span></h2>
            <p>{servicesIntro.subtitle}</p>
          </div>

          <div className="mix-stage reveal">
            <div className="decks">
              <Deck deck={decks[0]} side={0} deckRef={deckARef} vinylRef={vinylARef} />
              <Deck deck={decks[1]} side={1} deckRef={deckBRef} vinylRef={vinylBRef} />
            </div>

            <div className="mixer">
              <div className="mix-ch mix-ch-a"><span className="mix-lbl">A · DJ</span></div>
              <div
                className="xfader"
                ref={faderRef}
                role="slider"
                tabIndex={0}
                aria-label="Crossfader between DJ services and videography"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
              >
                <div className="xf-track"></div>
                <div className="xf-cap" ref={capRef}></div>
              </div>
              <div className="mix-ch mix-ch-b"><span className="mix-lbl">B · VIDEO</span></div>
              <p className="mix-hint">Keep scrolling or slide the crossfader</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
