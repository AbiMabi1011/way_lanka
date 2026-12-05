import { useState } from 'react';
import { motion } from 'framer-motion';
import { destinations } from '../data/destinations';
import { SECTION_COPY } from '../data/translations';
import DestinationCard from './DestinationCard';

const FILTER_TABS = ['All', 'Heritage', 'Highlands', 'Coast'];

export default function Destinations({ onSelectDestination, language = 'EN' }) {
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredDestinations =
    activeFilter === 'All'
      ? destinations
      : destinations.filter((d) => d.filterGroup === activeFilter);

  return (
    <section id="destinations" className="section" aria-labelledby="destinations-heading">
      <div className="container">
        <div className="section-header-row">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="section-eyebrow">{copy.destinationsEyebrow}</span>
            <h2 id="destinations-heading" className="section-title">
              {copy.destinationsTitle}
            </h2>
            <p className="section-subtitle">
              Explore extraordinary destinations across the island, each with its own story and
              unforgettable beauty.
            </p>
          </motion.div>

          <div className="filter-bar" role="tablist" aria-label="Filter destinations by region">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab}
                className={`filter-btn ${activeFilter === tab ? 'filter-btn--active' : ''}`}
                onClick={() => setActiveFilter(tab)}
              >
                {activeFilter === tab && (
                  <motion.span
                    layoutId="destination-filter-pill"
                    className="filter-btn__pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {tab}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="destinations-grid">
          {filteredDestinations.map((destination, index) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              index={index}
              isFiltered={activeFilter !== 'All'}
              onSelect={onSelectDestination}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
