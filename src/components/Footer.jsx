import { Instagram, Facebook, Youtube, Globe } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Destinations', href: '#destinations' },
  { label: 'Island Atlas (9 Provinces)', href: '#atlas' },
  { label: 'Experiences', href: '#experiences' },
  { label: 'Packages', href: '#packages' },
  { label: 'About Us', href: '#about' },
];

const DEST_LINKS = [
  { name: 'Sigiriya', provinceId: 'central', districtId: 'matale' },
  { name: 'Ella', provinceId: 'uva', districtId: 'badulla' },
  { name: 'Galle', provinceId: 'southern', districtId: 'galle' },
  { name: 'Mirissa', provinceId: 'southern', districtId: 'matara' },
  { name: 'Nuwara Eliya', provinceId: 'central', districtId: 'nuwara-eliya' },
  { name: 'Jaffna', provinceId: 'northern', districtId: 'jaffna' },
];

export default function Footer({ onJumpToAtlas }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="#home" className="navbar__brand" aria-label="WayLanka Home">
              <span className="brand-logo-badge brand-logo-badge--lg">
                <img
                  src="/images/waylanka-logo.png"
                  alt="WayLanka — Explore Sri Lanka"
                  className="brand-logo-img brand-logo-img--lg"
                />
              </span>
            </a>
            <p className="footer__tagline">Explore Sri Lanka · One Island. Endless Stories.</p>
            <p className="footer__desc">
              A curated gateway to Sri Lanka’s ancient heritage, misty tea highlands, untamed
              wildlife sanctuaries, and golden Indian Ocean coastlines.
            </p>
            <div className="footer__socials" aria-label="Social Media Links">
              <a
                href={siteConfig.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="WayLanka on Instagram"
              >
                <Instagram size={17} />
              </a>
              <a
                href={siteConfig.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="WayLanka on Facebook"
              >
                <Facebook size={17} />
              </a>
              <a
                href={siteConfig.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="WayLanka on YouTube"
              >
                <Youtube size={17} />
              </a>
              <a
                href={siteConfig.socials.website}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="WayLanka Website"
              >
                <Globe size={17} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="footer__heading">Navigation</h3>
            <ul className="footer__list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="footer__link">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#newsletter" className="footer__link">
                  Newsletter
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Destinations</h3>
            <ul className="footer__list">
              {DEST_LINKS.map((item) => (
                <li key={item.name}>
                  <button
                    type="button"
                    className="footer__link"
                    onClick={() => onJumpToAtlas?.(item.provinceId, item.districtId)}
                  >
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Contact</h3>
            <ul className="footer__list">
              <li className="footer__link">{siteConfig.officeAddress}</li>
              <li>
                <a href={`mailto:${siteConfig.email}`} className="footer__link">
                  {siteConfig.email}
                </a>
              </li>
              <li className="footer__link">{siteConfig.phoneDisplay}</li>
              <li>
                <a href="#contact" className="footer__link" style={{ color: 'var(--accent-gold)' }}>
                  Send an Enquiry →
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {year} WayLanka. All rights reserved. Explore Sri Lanka.</p>
          <p>Pearl of the Indian Ocean · 7.8731° N, 80.7718° E</p>
        </div>
      </div>
    </footer>
  );
}
