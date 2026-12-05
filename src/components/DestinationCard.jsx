import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin } from 'lucide-react';

export default function DestinationCard({ destination, index, isFiltered, onSelect }) {
  const layoutClass = isFiltered
    ? 'destination-card--wide'
    : destination.layout === 'featured'
    ? 'destination-card--featured'
    : destination.layout === 'wide'
    ? 'destination-card--wide'
    : '';

  const editorialIndex = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      layout
      className={`destination-card ${layoutClass}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="destination-card__index" aria-hidden="true">
        {editorialIndex}
      </span>

      <div className="destination-card__media">
        <img
          src={destination.image}
          alt={destination.alt}
          className="destination-card__img"
          loading="lazy"
        />
        <div className="destination-card__overlay" aria-hidden="true" />
      </div>

      <div className="destination-card__content">
        <span className="destination-card__tag">
          <MapPin size={12} aria-hidden="true" />
          {destination.category}
        </span>

        <h3 className="destination-card__title">{destination.name}</h3>
        <p className="destination-card__desc">{destination.shortDescription}</p>

        <div className="destination-card__footer">
          <span className="destination-card__region">{destination.region}</span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onSelect(destination)}
            aria-label={`Explore ${destination.name}`}
          >
            Explore
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
