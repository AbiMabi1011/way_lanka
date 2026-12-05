import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useScrollPosition } from '../hooks/useScrollPosition';
import { useActiveSection } from '../hooks/useActiveSection';

const NAV_TRANSLATIONS = {
  EN: {
    home: 'Home',
    destinations: 'Destinations',
    atlas: 'Island Atlas',
    experiences: 'Experiences',
    packages: 'Packages',
    about: 'About Us',
    contact: 'Contact Us',
  },
  SI: {
    home: 'මුල් පිටුව',
    destinations: 'ගමනාන්ත',
    atlas: 'දිවයින සිතියම',
    experiences: 'අත්දැකීම්',
    packages: 'පැකේජ',
    about: 'අප ගැන',
    contact: 'අමතන්න',
  },
  TA: {
    home: 'முகப்பு',
    destinations: 'இடங்கள்',
    atlas: 'தீவு வரைபடம்',
    experiences: 'அனுபவங்கள்',
    packages: 'தொகுப்புகள்',
    about: 'எங்களை பற்றி',
    contact: 'தொடர்பு',
  },
  FR: {
    home: 'Accueil',
    destinations: 'Destinations',
    atlas: 'Atlas de l’Île',
    experiences: 'Expériences',
    packages: 'Forfaits',
    about: 'À Propos',
    contact: 'Contact',
  },
  DE: {
    home: 'Startseite',
    destinations: 'Reiseziele',
    atlas: 'Insel-Atlas',
    experiences: 'Erlebnisse',
    packages: 'Pakete',
    about: 'Über Uns',
    contact: 'Kontakt',
  },
};

const NAV_IDS = ['home', 'destinations', 'atlas', 'experiences', 'packages', 'about'];
const SECTION_IDS = [
  'home',
  'destinations',
  'atlas',
  'why',
  'experiences',
  'packages',
  'about',
  'contact',
];

export default function Navbar({
  language = 'EN',
  onLanguageChange,
  onOpenAuth,
  onOpenAdmin,
}) {
  const { currentUser } = useAuth();
  const { isScrolled } = useScrollPosition(40);
  const activeSection = useActiveSection(SECTION_IDS);
  const [mobileOpen, setMobileOpen] = useState(false);

  const labels = NAV_TRANSLATIONS[language] || NAV_TRANSLATIONS.EN;

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <a
            href="#home"
            className="navbar__brand"
            aria-label="WayLanka — Explore Sri Lanka"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
          >
            <span className="brand-logo-badge">
              <img
                src="/images/waylanka-logo.png"
                alt="WayLanka — Explore Sri Lanka"
                className="brand-logo-img"
              />
            </span>
          </a>

          <nav className="navbar__links" aria-label="Primary Navigation">
            {NAV_IDS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className={`navbar__link ${activeSection === id ? 'navbar__link--active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(id);
                }}
              >
                {labels[id]}
              </a>
            ))}
          </nav>

          <div className="navbar__actions">
            <label className="navbar__lang" aria-label="Select language">
              <Globe size={14} aria-hidden="true" />
              <select
                value={language}
                onChange={(e) => onLanguageChange?.(e.target.value)}
                aria-label="Language"
              >
                <option value="EN">EN</option>
                <option value="SI">SI</option>
                <option value="TA">TA</option>
                <option value="FR">FR</option>
                <option value="DE">DE</option>
              </select>
            </label>

            {currentUser?.role === 'admin' && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onOpenAdmin}
                style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
              >
                <ShieldCheck size={14} aria-hidden="true" />
                Admin
              </button>
            )}

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onOpenAuth}
              aria-label={currentUser ? `Account: ${currentUser.name}` : 'Sign In'}
            >
              <User size={14} aria-hidden="true" />
              {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
            </button>

            <a
              href="#contact"
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('contact');
              }}
            >
              {labels.contact}
            </a>
          </div>

          <button
            type="button"
            className={`navbar__toggle ${mobileOpen ? 'navbar__toggle--open' : ''}`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="navbar__toggle-line" />
            <span className="navbar__toggle-line" />
            <span className="navbar__toggle-line" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className="mobile-menu__links">
              {NAV_IDS.map((id, idx) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  className={`mobile-menu__link ${
                    activeSection === id ? 'mobile-menu__link--active' : ''
                  }`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * idx, duration: 0.28 }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(id);
                  }}
                >
                  {labels[id]}
                </motion.a>
              ))}
            </nav>

            <div className="mobile-menu__footer">
              <label className="navbar__lang" aria-label="Select language">
                <Globe size={15} aria-hidden="true" />
                <select
                  value={language}
                  onChange={(e) => onLanguageChange?.(e.target.value)}
                  aria-label="Language"
                >
                  <option value="EN">English (EN)</option>
                  <option value="SI">සිංහල (SI)</option>
                  <option value="TA">தமிழ் (TA)</option>
                  <option value="FR">Français (FR)</option>
                  <option value="DE">Deutsch (DE)</option>
                </select>
              </label>

              {currentUser?.role === 'admin' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAdmin?.();
                  }}
                >
                  <ShieldCheck size={15} />
                  Admin Panel
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth?.();
                }}
              >
                <User size={15} />
                {currentUser ? currentUser.name : 'Sign In / Sign Up'}
              </button>

              <a
                href="#contact"
                className="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('contact');
                }}
              >
                {labels.contact}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
