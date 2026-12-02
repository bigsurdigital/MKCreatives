import { about } from '../data/site.jsx';

export default function About() {
  return (
    <section className="section" id="about">
      <div className="wrap about-wrap">
        <figure className="about-photo reveal">
          <img src={`${import.meta.env.BASE_URL}${about.photo}`} alt={about.photoAlt} width="800" height="1200" loading="lazy" />
        </figure>
        <div className="about-copy reveal">
          <h2>{about.title}</h2>
          {about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}
