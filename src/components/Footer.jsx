import { contact } from '../data/site.jsx';
import { useState } from 'react';
import { InstagramIcon, MailIcon } from './Icons.jsx';
import PrivacyPolicy from './PrivacyPolicy.jsx';

export default function Footer() {
  const [showPolicy, setShowPolicy] = useState(false);
  return (
    <footer>
      <div className="wrap">
        <img className="foot-logo" src={`${import.meta.env.BASE_URL}assets/markelly-logo.webp`} alt="Markelly" />
        <div className="foot-social">
          <a href={contact.instagramUrl} target="_blank" rel="noopener" aria-label="Instagram"><InstagramIcon /></a>
        </div>
        <p className="copy">
          &copy; {new Date().getFullYear()} <b>MK CREATIVES</b> — DJ &amp; Videography. All rights reserved.
          <br/>Developed and maintained by <a href="https://big-sur.digital/"><u>Big Sur Digital</u></a>
        </p>
        <div className="foot-links">
          <button type="button" className="link-btn" onClick={() => setShowPolicy(true)}>Privacy Policy</button>
          <a href="#/admin" className="foot-admin">Admin login</a>
        </div>
        <PrivacyPolicy open={showPolicy} onClose={() => setShowPolicy(false)} />
      </div>
    </footer>
  );
}
