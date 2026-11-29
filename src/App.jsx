import { lazy, Suspense, useEffect, useState } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import useReveal from './hooks/useReveal.js';

// The CMS is only downloaded when someone opens #/admin.
const Admin = lazy(() => import('./admin/Admin.jsx'));

function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

function Site() {
  useReveal();
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Services />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const hash = useHash();
  // A hash route (#/admin) works on GitHub Pages without any server config.
  if (hash.startsWith('#/admin')) {
    return (
      <Suspense fallback={<div className="adm-center">Loading…</div>}>
        <Admin />
      </Suspense>
    );
  }
  return <Site />;
}
