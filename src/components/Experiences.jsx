import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { experiences } from '../data/experiences';
import { SECTION_COPY } from '../data/translations';

export default function Experiences({ onSelectExperience, language = 'EN' }) {
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  const handleCurate = (title) => {
    if (onSelectExperience) {
      onSelectExperience(title);
    }
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="experiences" className="section" aria-labelledby="experiences-heading">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">{copy.experiencesEyebrow}</span>
          <h2 id="experiences-heading" className="section-title">
            {copy.experiencesTitle}
          </h2>
          <p className="section-subtitle">
            Curated moments that connect you deeply with Sri Lanka’s wilderness, heritage, ocean
            rhythms, and culinary craft.
          </p>
        </motion.div>

        <div className="experiences-grid">
          {experiences.map((exp, index) => (
            <motion.article
              key={exp.id}
              className="experience-card"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="experience-card__media">
                <img
                  src={exp.image}
                  alt={exp.alt}
                  className="experience-card__img"
                  loading="lazy"
                />
                <div className="experience-card__overlay" aria-hidden="true" />
              </div>

              <span className="experience-card__badge">{exp.category}</span>

              <div className="experience-card__body">
                <h3 className="experience-card__title">{exp.title}</h3>
                <p className="experience-card__desc">{exp.description}</p>
                <button
                  type="button"
                  className="experience-card__cta"
                  onClick={() => handleCurate(exp.title)}
                >
                  Curate Experience
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
