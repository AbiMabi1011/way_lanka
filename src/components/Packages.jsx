import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Check, ArrowRight, ChevronDown } from 'lucide-react';
import { SECTION_COPY } from '../data/translations';
import { useAuth } from '../context/AuthContext';

export default function Packages({ onEnquirePackage, language = 'EN' }) {
  const { packages: travelPackages } = useAuth();
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  const [expandedId, setExpandedId] = useState(null);

  const toggleItinerary = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const scrollToContact = (pkgTitle) => {
    if (onEnquirePackage) {
      onEnquirePackage(pkgTitle);
    }
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="packages" className="section section-alt" aria-labelledby="packages-heading">
      <div className="container">
        <motion.div
          className="section-header section-header--center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">{copy.packagesEyebrow}</span>
          <h2 id="packages-heading" className="section-title">
            {copy.packagesTitle}
          </h2>
          <p className="section-subtitle">
            Thoughtfully paced sample itineraries crafted to showcase the very best of Sri Lanka,
            tailorable to your travel style and schedule.
          </p>
        </motion.div>

        <div className="packages-grid">
          {travelPackages.map((pkg, index) => {
            const isExpanded = expandedId === pkg.id;
            return (
              <motion.article
                key={pkg.id}
                className={`package-card ${pkg.featured ? 'package-card--highlighted' : ''}`}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                {pkg.featured && <span className="package-card__ribbon">Signature Selection</span>}

                <div className="package-card__media">
                  <img
                    src={pkg.image}
                    alt={pkg.alt}
                    className="package-card__img"
                    loading="lazy"
                  />
                  <span className="package-card__duration">
                    <Clock size={13} aria-hidden="true" />
                    {pkg.duration}
                  </span>
                </div>

                <div className="package-card__body">
                  <span className="package-card__suitability">{pkg.suitability}</span>
                  <h3 className="package-card__title">{pkg.title}</h3>
                  <p className="package-card__desc">{pkg.description}</p>

                  <ul className="package-card__highlights">
                    {pkg.highlights.map((item) => (
                      <li key={item} className="package-card__highlight">
                        <Check size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="package-itinerary-toggle"
                    aria-expanded={isExpanded}
                    onClick={() => toggleItinerary(pkg.id)}
                  >
                    <span>{isExpanded ? 'Hide Sample Itinerary' : 'Preview Sample Itinerary'}</span>
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      style={{
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 240ms ease',
                      }}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        className="package-itinerary-list"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {pkg.itinerary.map((step) => (
                          <div key={step.day} className="package-itinerary-step">
                            <strong>{step.day}:</strong>
                            {step.detail}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="package-card__footer">
                    <div className="package-card__price">
                      <span className="package-card__price-label">Illustrative from</span>
                      <span className="package-card__price-value">{pkg.illustrativePrice}</span>
                    </div>

                    <button
                      type="button"
                      className={`btn btn-sm ${pkg.featured ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => scrollToContact(pkg.title)}
                    >
                      Explore Package
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <motion.div
          className="packages-note"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <p className="packages-note__text">
            <strong>Note on pricing:</strong> Shown rates are illustrative per-person sample figures
            for demonstration purposes. Every WayLanka journey can be bespoke-tailored to your
            dates, accommodation preferences, and group size.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => scrollToContact('Custom Sri Lanka Itinerary')}
          >
            Request a Custom Itinerary
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
