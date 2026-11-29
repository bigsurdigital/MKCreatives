import { contact } from '../data/site.jsx';
import { InstagramIcon, MailIcon } from './Icons.jsx';

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <img className="foot-logo" src={`${import.meta.env.BASE_URL}assets/mk-logo-main-nav.png`} alt="MK Creatives" />
        <div className="foot-social">
          <a href={contact.instagramUrl} target="_blank" rel="noopener" aria-label="Instagram"><InstagramIcon /></a>
        </div>
        <p className="copy">
          &copy; {new Date().getFullYear()} <b>MK CREATIVES</b> — DJ &amp; Videography. All rights reserved.
          <br/>Developed and maintained by <a href="https://big-sur.digital/"><u>Big Sur Digital</u></a>
        </p>
        <a href="#/admin" className="foot-admin">Admin login</a>
      </div>
    </footer>
  );
}
