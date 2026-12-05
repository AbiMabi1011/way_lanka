import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Compass, MapPin } from 'lucide-react';

const HERO_SLIDES = [
  {
    src: '/images/dest-sigiriya.jpg',
    title: 'Sigiriya Lion Rock Fortress',
    region: 'Matale · Central Province',
    coords: '7.9570° N, 80.7603° E',
    alt: 'Sigiriya Lion Rock Fortress rising above emerald Sri Lankan jungle',
  },
  {
    src: '/images/dest-ella.jpg',
    title: 'Nine Arch Bridge, Ella',
    region: 'Badulla · Uva Province',
    coords: '6.8768° N, 81.0608° E',
    alt: 'Classic highland train crossing the Nine Arch Bridge in Ella, Sri Lanka',
  },
  {
    src: '/images/dest-galle.jpg',
    title: 'Galle Dutch Fort & Lighthouse',
    region: 'Galle · Southern Province',
    coords: '6.0267° N, 80.2176° E',
    alt: 'Historic Galle Fort ramparts and white lighthouse overlooking the Indian Ocean',
  },
  {
    src: '/images/dest-anuradhapura.jpg',
    title: 'Ruwanwelisaya Great Stupa',
    region: 'Anuradhapura · North Central',
    coords: '8.3500° N, 80.3964° E',
    alt: 'Ruwanwelisaya Great White Stupa illuminated at dusk in Anuradhapura, Sri Lanka',
  },
  {
    src: '/images/dest-trincomalee.jpg',
    title: 'Nilaveli & Pigeon Island',
    region: 'Trincomalee · Eastern Province',
    coords: '8.7219° N, 81.2039° E',
    alt: 'Turquoise coral bay of Nilaveli and Pigeon Island in Trincomalee, Sri Lanka',
  },
  {
    src: '/images/dest-sinharaja.jpg',
    title: 'Adam’s Peak (Sri Pada)',
    region: 'Ratnapura · Sabaragamuwa',
    coords: '6.8096° N, 80.4994° E',
    alt: 'Sacred summit of Adam’s Peak rising above golden clouds in Sri Lanka',
  },
];

const ISLAND_REGIONS = [
  { label: 'Sigiriya', provinceId: 'central', districtId: 'matale' },
  { label: 'Ella Highlands', provinceId: 'uva', districtId: 'badulla' },
  { label: 'Galle Fort', provinceId: 'southern', districtId: 'galle' },
  { label: 'Mirissa Coast', provinceId: 'southern', districtId: 'matara' },
  { label: 'Nuwara Eliya', provinceId: 'central', districtId: 'nuwara-eliya' },
  { label: 'Jaffna Peninsula', provinceId: 'northern', districtId: 'jaffna' },
  { label: 'Yala Sanctuary', provinceId: 'southern', districtId: 'hambantota' },
];

const HERO_COPY = {
  EN: {
    eyebrow: 'Pearl of the Indian Ocean',
    titleStart: 'Discover the',
    titleAccent: 'Magic',
    titleEnd: 'of Sri Lanka.',
    desc: 'From ancient wonders to golden beaches, discover a destination filled with unforgettable stories, breathtaking landscapes and extraordinary experiences.',
    ctaPrimary: 'Explore All 25 Districts',
    ctaSecondary: 'Discover Experiences',
  },
  SI: {
    eyebrow: 'ඉන්දියන් සාගරයේ මුතු ඇටය',
    titleStart: 'ශ්‍රී ලංකාවේ',
    titleAccent: 'අසිරිය',
    titleEnd: 'අත්විඳින්න.',
    desc: 'පුරාණ උරුමයන්ගේ සිට රන්වන් වෙරළ තීරයන් දක්වා අමතක නොවන සුන්දරත්වය සහ අත්දැකීම් WayLanka සමඟ ගවේෂණය කරන්න.',
    ctaPrimary: 'දිස්ත්‍රික්ක 25ම ගවේෂණය',
    ctaSecondary: 'අත්දැකීම් සොයන්න',
  },
  TA: {
    eyebrow: 'இந்தியப் பெருங்கடலின் முத்து',
    titleStart: 'இலங்கையின்',
    titleAccent: 'அழகைக்',
    titleEnd: 'கண்டறியுங்கள்.',
    desc: 'பண்டைய பாரம்பரியம் முதல் தங்க கடற்கரைகள் வரை மறக்க முடியாத அனுபவங்களை WayLanka உடன் ஆராயுங்கள்.',
    ctaPrimary: '25 மாவட்டங்களையும் ஆராய்க',
    ctaSecondary: 'அனுபவங்களை அறிக',
  },
  FR: {
    eyebrow: 'Perle de l’Océan Indien',
    titleStart: 'Découvrez la',
    titleAccent: 'Magie',
    titleEnd: 'du Sri Lanka.',
    desc: 'Des merveilles anciennes aux plages dorées, explorez une île riche en paysages spectaculaires et en histoires inoubliables.',
    ctaPrimary: 'Explorer les 25 Districts',
    ctaSecondary: 'Découvrir les Expériences',
  },
  DE: {
    eyebrow: 'Perle des Indischen Ozeans',
    titleStart: 'Entdecken Sie die',
    titleAccent: 'Magie',
    titleEnd: 'Sri Lankas.',
    desc: 'Von antiken Wundern bis zu goldenen Stränden – erleben Sie atemberaubende Landschaften und unvergessliche Momente.',
    ctaPrimary: 'Alle 25 Distrikte Entdecken',
    ctaSecondary: 'Erlebnisse Entdecken',
  },
};

export default function Hero({ language = 'EN', onJumpToAtlas }) {
  const heroRef = useRef(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const copy = HERO_COPY[language] || HERO_COPY.EN;
  const activeSlide = HERO_SLIDES[slideIdx];

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section ref={heroRef} id="home" className="hero" aria-label="Introduction">
        <motion.div className="hero__media" style={{ y: mediaY }} aria-hidden="true">
          <AnimatePresence mode="sync">
            <motion.img
              key={activeSlide.src}
              src={activeSlide.src}
              alt={activeSlide.alt}
              className="hero__img hero__img--slide"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              fetchPriority="high"
            />
          </AnimatePresence>
          <div className="hero__overlay" />
        </motion.div>

        <motion.div className="container" style={{ opacity: contentOpacity }}>
          <div className="hero__grid">
            <motion.div
              className="hero__content"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="hero__eyebrow"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.7 }}
              >
                <span className="hero__eyebrow-line" aria-hidden="true" />
                <span>{copy.eyebrow}</span>
              </motion.div>

              <motion.h1
                className="hero__title"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              >
                {copy.titleStart} <em>{copy.titleAccent}</em> {copy.titleEnd}
              </motion.h1>

              <motion.p
                className="hero__description"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
              >
                {copy.desc}
              </motion.p>

              <motion.div
                className="hero__actions"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.75 }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => scrollToSection('atlas')}
                >
                  {copy.ctaPrimary}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => scrollToSection('experiences')}
                >
                  {copy.ctaSecondary}
                </button>
              </motion.div>
            </motion.div>

            <motion.aside
              className="hero__dossier"
              aria-label="Sri Lanka Island Overview"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="hero__dossier-label">Now Viewing on Banner</span>
              <div className="hero__dossier-row">
                <span className="hero__dossier-key">Landmark</span>
                <span className="hero__dossier-val">{activeSlide.title}</span>
              </div>
              <div className="hero__dossier-row">
                <span className="hero__dossier-key">Location</span>
                <span className="hero__dossier-val">{activeSlide.region}</span>
              </div>
              <div className="hero__dossier-row">
                <span className="hero__dossier-key">Atlas</span>
                <span className="hero__dossier-val">9 Provinces · 25 Districts</span>
              </div>
              <div className="hero__dossier-row">
                <span className="hero__dossier-key">Indexed</span>
                <span className="hero__dossier-val">206 Real Places</span>
              </div>
            </motion.aside>
          </div>
        </motion.div>

        <div className="hero__meta">
          <div className="container hero__meta-inner">
            <div className="hero__coords" aria-label="Active Banner Landmark">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={13} color="#D6AD65" aria-hidden="true" />
                <strong>{activeSlide.title}</strong>
              </span>
              <span className="hero__coords-sep" aria-hidden="true" />
              <span>{activeSlide.coords}</span>
            </div>

            <div className="hero__slides-nav" role="tablist" aria-label="Banner Sri Lankan Places">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.title}
                  type="button"
                  role="tab"
                  aria-selected={idx === slideIdx}
                  aria-label={`Show ${slide.title}`}
                  className={`hero__slide-dot ${idx === slideIdx ? 'hero__slide-dot--active' : ''}`}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>

            <a
              href="#destinations"
              className="hero__scroll"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('destinations');
              }}
              aria-label="Scroll down to destinations"
            >
              <Compass size={14} aria-hidden="true" />
              <span>Scroll to explore</span>
              <span className="hero__scroll-line" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <div className="regions-strip" aria-label="Quick Jump Sri Lankan Regions">
        <div className="container regions-strip__inner">
          {ISLAND_REGIONS.map((region, idx) => (
            <button
              key={region.label}
              type="button"
              className="regions-strip__item"
              onClick={() => onJumpToAtlas?.(region.provinceId, region.districtId)}
            >
              {idx > 0 && <span className="regions-strip__dot" aria-hidden="true" />}
              <span>{region.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
