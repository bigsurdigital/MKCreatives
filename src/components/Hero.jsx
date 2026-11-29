import { hero } from '../data/site.jsx';

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-media" aria-hidden="true">
        <video className="hero-video" autoPlay muted loop playsInline preload="auto" poster={`${import.meta.env.BASE_URL}assets/mk-crv-poster.jpg`}>
          <source src={`${import.meta.env.BASE_URL}assets/mk-crv.mp4`} type="video/mp4" />
        </video>
      </div>
      <div className="hero-overlay" aria-hidden="true"></div>

      <div className="hero-inner">
        {/* Spinning vinyl logo: the disc turns, the lettering stays still */}
        <h1 className="hero-disc">
          <span className="sr-only">{hero.srTitle}</span>
          <img className="disc-spin" src={`${import.meta.env.BASE_URL}assets/markelly-disc.webp`} alt="" aria-hidden="true" />
          <img className="disc-text" src={`${import.meta.env.BASE_URL}assets/markelly-text.webp`} alt="" aria-hidden="true" />
        </h1>
        <p className="tag">
          {hero.tagline.toUpperCase()}
          <span className="tag-loc">{hero.location}</span>
        </p>
        <div className="hero-cta">
          <a href="#contact" className="btn btn-ghost">{hero.cta}</a>
        </div>
      </div>
    </section>
  );
}
