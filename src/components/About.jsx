import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SECTION_COPY } from '../data/translations';

export default function About({ language = 'EN' }) {
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="about" className="section" aria-labelledby="about-heading">
      <div className="container">
        <div className="about-grid">
          <motion.div
            className="about__media-wrap"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="about__media">
              <img
                src="/images/about-lanka.jpg"
                alt="Serene Sri Lankan highland estate veranda overlooking misty emerald mountain valleys at dawn"
                className="about__img"
                loading="lazy"
              />
              <div className="about__frame-accent">
                <p className="about__frame-tagline">“One Island. Endless Stories.”</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="about__content"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <span className="section-eyebrow">{copy.aboutEyebrow}</span>
              <h2 id="about-heading" className="section-title">
                {copy.aboutTitle}
              </h2>
            </div>

            <p className="about__text">
              WayLanka is dedicated to presenting the authentic soul of Sri Lanka to
              international and local travellers alike. We believe travel should move beyond
              checklists — inviting you to slow down, engage with living heritage, and experience
              the warmth of island hospitality in comfort and style.
            </p>

            <div className="about__pillars">
              <div className="about__pillar">
                <h3>Our Mission</h3>
                <p>
                  To craft seamless, thoughtfully paced journeys that celebrate Sri Lanka’s natural
                  landscapes, cultural richness, and local communities with care and respect.
                </p>
              </div>
              <div className="about__pillar">
                <h3>Our Vision</h3>
                <p>
                  To inspire deeper, more meaningful discovery across every region of the island —
                  from ancient capitals and misty tea hills to serene northern and southern coasts.
                </p>
              </div>
            </div>

            <div>
              <button type="button" className="btn btn-outline" onClick={scrollToContact}>
                Explore More With Us
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
