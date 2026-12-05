import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const STATS = [
  {
    id: 'destinations',
    target: 24,
    suffix: '+',
    label: 'Destinations to Discover',
    sub: 'Across all 9 provinces',
  },
  {
    id: 'experiences',
    target: 45,
    suffix: '+',
    label: 'Unique Experiences',
    sub: 'Wildlife, rail, ocean & culture',
  },
  {
    id: 'packages',
    target: 12,
    suffix: '',
    label: 'Curated Travel Packages',
    sub: 'Flexible sample itineraries',
  },
  {
    id: 'travellers',
    target: 1800,
    suffix: '+',
    label: 'Happy Travellers',
    sub: 'Illustrative demo metric',
  },
];

function AnimatedCounter({ target, suffix, inView }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setCount(target);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();
    let frameId;

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, inView]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function Statistics() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section className="section section-alt" aria-label="Travel Highlights in Numbers">
      <div className="container">
        <motion.div
          ref={ref}
          className="stats-wrapper"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="stats-grid">
            {STATS.map((stat) => (
              <div key={stat.id} className="stat-item">
                <div className="stat-item__number">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} inView={inView} />
                </div>
                <div className="stat-item__label">{stat.label}</div>
                <div className="stat-item__sub">{stat.sub}</div>
              </div>
            ))}
          </div>

          <p className="stats-disclaimer">
            * Figures displayed above are illustrative demonstration metrics for this showcase
            landing page.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
