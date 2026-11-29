import { about } from '../data/site.jsx';

export default function About() {
  return (
    <section className="section" id="about">
      <div className="wrap about-wrap">
        <div className="about-copy reveal">
          <h2>{about.title}</h2>
          {about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}
