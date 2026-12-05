import { motion } from 'framer-motion';
import { Landmark, Waves, Binoculars, Mountain } from 'lucide-react';
import { SECTION_COPY } from '../data/translations';

const REASONS = [
  {
    id: 'heritage',
    numeral: 'I',
    icon: Landmark,
    title: 'Rich Cultural Heritage',
    description:
      'Over two millennia of recorded history, sacred UNESCO cities, ancient rock fortresses, and living artisanal traditions.',
  },
  {
    id: 'beaches',
    numeral: 'II',
    icon: Waves,
    title: 'Tropical Beaches',
    description:
      'Golden crescent bays, secluded palm-lined coves, and warm Indian Ocean waters ideal for sailing, surfing, and quiet sunsets.',
  },
  {
    id: 'wildlife',
    numeral: 'III',
    icon: Binoculars,
    title: 'Wildlife & Nature',
    description:
      'One of Asia’s premier biodiversity hotspots — home to elusive leopards, wild elephant gatherings, and seasonal blue whales.',
  },
  {
    id: 'mountains',
    numeral: 'IV',
    icon: Mountain,
    title: 'Mountains & Adventure',
    description:
      'Cool mist-veiled tea highlands, cascading waterfalls, dramatic ridgeline hikes, and iconic panoramic railway routes.',
  },
];

export default function WhySriLanka({ language = 'EN' }) {
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  return (
    <section id="why" className="section section-alt" aria-labelledby="why-heading">
      <div className="container">
        <motion.div
          className="section-header section-header--center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">{copy.whyEyebrow}</span>
          <h2 id="why-heading" className="section-title">
            {copy.whyTitle}
          </h2>
          <p className="section-subtitle">
            Few destinations on earth offer such remarkable diversity within a single journey — from
            misty highland mornings to tropical coastal evenings.
          </p>
        </motion.div>

        <div className="why-grid">
          {REASONS.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.id}
                className="why-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="why-card__numeral" aria-hidden="true">
                  {reason.numeral}
                </span>
                <div className="why-card__icon" aria-hidden="true">
                  <Icon size={24} strokeWidth={1.5} />
                </div>
                <h3 className="why-card__title">{reason.title}</h3>
                <p className="why-card__desc">{reason.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
