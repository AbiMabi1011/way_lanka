import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { SECTION_COPY } from '../data/translations';

const SAMPLE_TESTIMONIALS = [
  {
    id: 'claire',
    name: 'Claire Bennett',
    initials: 'CB',
    country: 'United Kingdom · Sample Review',
    rating: 5,
    quote:
      'Watching sunrise illuminate Sigiriya and riding the blue train through Ella’s misty tea hills felt surreal. Every transfer and boutique stay flowed effortlessly.',
  },
  {
    id: 'lukas',
    name: 'Lukas Lindner',
    initials: 'LL',
    country: 'Germany · Sample Review',
    rating: 5,
    quote:
      'In a single week we went from spotting a leopard in Yala to walking the sunset ramparts of Galle Fort. Sri Lanka’s contrast of landscapes is unmatched.',
  },
  {
    id: 'amaya',
    name: 'Amaya & Dev Perera',
    initials: 'AP',
    country: 'Australia · Sample Review',
    rating: 5,
    quote:
      'Exploring Jaffna’s temples and northern cuisine alongside the cool tranquillity of Nuwara Eliya gave us a deeper appreciation for the island’s rich diversity.',
  },
];

export default function Testimonials({ language = 'EN' }) {
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  return (
    <section className="section" aria-labelledby="testimonials-heading">
      <div className="container">
        <motion.div
          className="section-header section-header--center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">{copy.testimonialsEyebrow}</span>
          <h2 id="testimonials-heading" className="section-title">
            {copy.testimonialsTitle}
          </h2>
          <p className="section-subtitle">
            Illustrative reflections capturing the spirit of exploring Sri Lanka’s heritage,
            highlands, and coastlines.
          </p>
        </motion.div>

        <div className="testimonials-grid">
          {SAMPLE_TESTIMONIALS.map((item, index) => (
            <motion.article
              key={item.id}
              className="testimonial-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                className="testimonial-card__stars"
                aria-label={`${item.rating} out of 5 stars`}
              >
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star key={idx} size={15} fill="currentColor" aria-hidden="true" />
                ))}
              </div>

              <p className="testimonial-card__quote">“{item.quote}”</p>

              <div className="testimonial-card__author">
                <div className="testimonial-card__avatar" aria-hidden="true">
                  {item.initials}
                </div>
                <div>
                  <div className="testimonial-card__name">{item.name}</div>
                  <div className="testimonial-card__country">{item.country}</div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="testimonials-disclaimer">
          Demonstration testimonials shown for layout preview purposes — not verified customer
          endorsements.
        </p>
      </div>
    </section>
  );
}
