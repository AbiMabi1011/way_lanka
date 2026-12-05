import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, CloudSun, Calculator, ArrowRight, Compass } from 'lucide-react';

const MONTHS = [
  {
    short: 'Jan',
    full: 'January',
    season: 'Peak South & West Coast',
    summary: 'Clear skies and calm seas across Galle, Mirissa, Colombo, and the Cultural Triangle.',
    recommended: [
      { label: 'Galle', provinceId: 'southern', districtId: 'galle' },
      { label: 'Mirissa', provinceId: 'southern', districtId: 'matara' },
      { label: 'Sigiriya', provinceId: 'central', districtId: 'matale' },
    ],
  },
  {
    short: 'Feb',
    full: 'February',
    season: 'Dry Island-Wide Window',
    summary: 'Ideal visibility for Horton Plains, Adam’s Peak dawn hikes, Yala safaris, and southern whale watching.',
    recommended: [
      { label: 'Nuwara Eliya', provinceId: 'central', districtId: 'nuwara-eliya' },
      { label: 'Ratnapura (Sri Pada)', provinceId: 'sabaragamuwa', districtId: 'ratnapura' },
      { label: 'Yala', provinceId: 'southern', districtId: 'hambantota' },
    ],
  },
  {
    short: 'Mar',
    full: 'March',
    season: 'Prime Highlands & South',
    summary: 'Warm sunny days across the hill country, southern bays, and northern Jaffna peninsula.',
    recommended: [
      { label: 'Ella', provinceId: 'uva', districtId: 'badulla' },
      { label: 'Jaffna', provinceId: 'northern', districtId: 'jaffna' },
      { label: 'Galle', provinceId: 'southern', districtId: 'galle' },
    ],
  },
  {
    short: 'Apr',
    full: 'April',
    season: 'New Year Cultural Season',
    summary: 'Vibrant Sinhala & Tamil New Year festivities, calm East Coast opening, and lush tea hills.',
    recommended: [
      { label: 'Kandy', provinceId: 'central', districtId: 'kandy' },
      { label: 'Trincomalee', provinceId: 'eastern', districtId: 'trincomalee' },
      { label: 'Anuradhapura', provinceId: 'north-central', districtId: 'anuradhapura' },
    ],
  },
  {
    short: 'May',
    full: 'May',
    season: 'East Coast & North Season',
    summary: 'Southwest rains begin while Trincomalee, Pasikudah, and Arugam Bay enter sunny peak season.',
    recommended: [
      { label: 'Trincomalee', provinceId: 'eastern', districtId: 'trincomalee' },
      { label: 'Arugam Bay', provinceId: 'eastern', districtId: 'ampara' },
      { label: 'Batticaloa', provinceId: 'eastern', districtId: 'batticaloa' },
    ],
  },
  {
    short: 'Jun',
    full: 'June',
    season: 'Surf & Dry-Zone Peak',
    summary: 'World-class east coast surfing, clear Cultural Triangle mornings, and serene northern beaches.',
    recommended: [
      { label: 'Arugam Bay', provinceId: 'eastern', districtId: 'ampara' },
      { label: 'Polonnaruwa', provinceId: 'north-central', districtId: 'polonnaruwa' },
      { label: 'Jaffna', provinceId: 'northern', districtId: 'jaffna' },
    ],
  },
  {
    short: 'Jul',
    full: 'July',
    season: 'Esala & The Gathering',
    summary: 'Minneriya elephant gathering begins alongside Kandy Esala Perahera and calm eastern coral bays.',
    recommended: [
      { label: 'Polonnaruwa (Minneriya)', provinceId: 'north-central', districtId: 'polonnaruwa' },
      { label: 'Kandy', provinceId: 'central', districtId: 'kandy' },
      { label: 'Trincomalee', provinceId: 'eastern', districtId: 'trincomalee' },
    ],
  },
  {
    short: 'Aug',
    full: 'August',
    season: 'Peak Wildlife & East Coast',
    summary: 'Peak wild elephant sightings in Minneriya & Kaudulla, sunny Nilaveli seas, and Nallur Festival in Jaffna.',
    recommended: [
      { label: 'Jaffna', provinceId: 'northern', districtId: 'jaffna' },
      { label: 'Polonnaruwa', provinceId: 'north-central', districtId: 'polonnaruwa' },
      { label: 'Trincomalee', provinceId: 'eastern', districtId: 'trincomalee' },
    ],
  },
  {
    short: 'Sep',
    full: 'September',
    season: 'Golden Dry-Zone & Safari',
    summary: 'Uncrowded national parks, warm east coast lagoons, and clear ancient city sunrises.',
    recommended: [
      { label: 'Sigiriya', provinceId: 'central', districtId: 'matale' },
      { label: 'Monaragala (Gal Oya)', provinceId: 'uva', districtId: 'monaragala' },
      { label: 'Batticaloa', provinceId: 'eastern', districtId: 'batticaloa' },
    ],
  },
  {
    short: 'Oct',
    full: 'October',
    season: 'Inter-Monsoon Green Island',
    summary: 'Lush waterfalls at full flow, quiet boutique retreats, and great cultural sightseeing mornings.',
    recommended: [
      { label: 'Ella', provinceId: 'uva', districtId: 'badulla' },
      { label: 'Kandy', provinceId: 'central', districtId: 'kandy' },
      { label: 'Colombo', provinceId: 'western', districtId: 'colombo' },
    ],
  },
  {
    short: 'Nov',
    full: 'November',
    season: 'South Coast Opening',
    summary: 'Whale watching and surf seasons return to Mirissa, Weligama, and Kalpitiya’s dolphin waters.',
    recommended: [
      { label: 'Mirissa', provinceId: 'southern', districtId: 'matara' },
      { label: 'Puttalam (Kalpitiya)', provinceId: 'north-western', districtId: 'puttalam' },
      { label: 'Galle', provinceId: 'southern', districtId: 'galle' },
    ],
  },
  {
    short: 'Dec',
    full: 'December',
    season: 'Festive Peak South & Hills',
    summary: 'Crisp mountain mornings, golden southern beaches, and festive coastal evenings.',
    recommended: [
      { label: 'Galle', provinceId: 'southern', districtId: 'galle' },
      { label: 'Nuwara Eliya', provinceId: 'central', districtId: 'nuwara-eliya' },
      { label: 'Colombo', provinceId: 'western', districtId: 'colombo' },
    ],
  },
];

const CURRENCIES = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  LKR: { symbol: 'LKR ', rate: 300 },
};

const TIER_DAILY_USD = {
  Classic: 55,
  Boutique: 95,
  Luxury: 175,
};

export default function TravelPlanner({ onJumpToAtlas, onSendEstimate }) {
  const [monthIdx, setMonthIdx] = useState(new Date().getMonth());
  const [days, setDays] = useState(7);
  const [travellers, setTravellers] = useState(2);
  const [tier, setTier] = useState('Boutique');
  const [currency, setCurrency] = useState('USD');

  const activeMonth = MONTHS[monthIdx];
  const curr = CURRENCIES[currency];

  const perPersonUsd = days * TIER_DAILY_USD[tier];
  const totalUsd = perPersonUsd * travellers;
  const formattedPerPerson = `${curr.symbol}${Math.round(perPersonUsd * curr.rate).toLocaleString()}`;
  const formattedTotal = `${curr.symbol}${Math.round(totalUsd * curr.rate).toLocaleString()}`;

  const handleEnquireEstimate = () => {
    const summary = `${days}-Day ${tier} Sri Lanka Journey for ${travellers} Travellers in ${activeMonth.full} (Est. ${formattedTotal})`;
    onSendEstimate?.(summary);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="planner" className="section" aria-labelledby="planner-heading">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">Smart Travel Tools</span>
          <h2 id="planner-heading" className="section-title">
            Plan by <em>Season</em> &amp; Budget.
          </h2>
          <p className="section-subtitle">
            Sri Lanka’s dual-monsoon climate means there is always a sunny coast waiting. Pick your
            travel month and estimate your tailored journey budget instantly.
          </p>
        </motion.div>

        <div className="planner-grid">
          {/* Left: 12-Month Monsoon & Region Guide */}
          <div className="planner-card">
            <div className="planner-card__head">
              <span className="planner-card__eyebrow">
                <Sun size={14} aria-hidden="true" />
                Best-Month Monsoon Guide
              </span>
              <h3 className="planner-card__title">When Are You Visiting?</h3>
            </div>

            <div className="month-grid" role="tablist" aria-label="Select travel month">
              {MONTHS.map((m, idx) => (
                <button
                  key={m.short}
                  type="button"
                  role="tab"
                  aria-selected={idx === monthIdx}
                  className={`month-btn ${idx === monthIdx ? 'month-btn--active' : ''}`}
                  onClick={() => setMonthIdx(idx)}
                >
                  {m.short}
                </button>
              ))}
            </div>

            <div className="month-result">
              <div className="month-result__top">
                <span className="month-result__badge">
                  <CloudSun size={13} aria-hidden="true" />
                  {activeMonth.season}
                </span>
                <strong className="month-result__name">{activeMonth.full}</strong>
              </div>
              <p className="month-result__desc">{activeMonth.summary}</p>

              <div className="month-result__chips">
                {activeMonth.recommended.map((rec) => (
                  <button
                    key={rec.label}
                    type="button"
                    className="month-jump-chip"
                    onClick={() => onJumpToAtlas?.(rec.provinceId, rec.districtId)}
                  >
                    <Compass size={12} aria-hidden="true" />
                    Explore {rec.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Interactive Budget Estimator */}
          <div className="planner-card">
            <div className="planner-card__head">
              <span className="planner-card__eyebrow">
                <Calculator size={14} aria-hidden="true" />
                Trip Budget Estimator
              </span>
              <h3 className="planner-card__title">Estimate Your Journey</h3>
            </div>

            <div className="budget-controls">
              <div className="budget-field">
                <div className="budget-field__row">
                  <label htmlFor="budget-days" className="form-label">
                    Duration
                  </label>
                  <strong className="budget-field__val">{days} Days</strong>
                </div>
                <input
                  id="budget-days"
                  type="range"
                  min="3"
                  max="14"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="budget-slider"
                />
              </div>

              <div className="budget-field">
                <div className="budget-field__row">
                  <label htmlFor="budget-travellers" className="form-label">
                    Travellers
                  </label>
                  <strong className="budget-field__val">
                    {travellers} {travellers === 1 ? 'Guest' : 'Guests'}
                  </strong>
                </div>
                <input
                  id="budget-travellers"
                  type="range"
                  min="1"
                  max="8"
                  value={travellers}
                  onChange={(e) => setTravellers(Number(e.target.value))}
                  className="budget-slider"
                />
              </div>

              <div className="budget-row-2">
                <div>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                    Stay &amp; Comfort Style
                  </span>
                  <div className="concierge-chips" style={{ marginBottom: 0 }}>
                    {Object.keys(TIER_DAILY_USD).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`concierge-chip ${tier === t ? 'concierge-chip--active' : ''}`}
                        onClick={() => setTier(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                    Currency
                  </span>
                  <div className="concierge-chips" style={{ marginBottom: 0 }}>
                    {Object.keys(CURRENCIES).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`concierge-chip ${
                          currency === c ? 'concierge-chip--active' : ''
                        }`}
                        onClick={() => setCurrency(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="budget-summary">
              <div>
                <span className="package-card__price-label">Illustrative Total ({travellers} Guests)</span>
                <div className="budget-summary__total">{formattedTotal}</div>
                <span className="budget-summary__sub">
                  Approx. {formattedPerPerson} / person · Includes chauffeur, stays &amp; activities
                </span>
              </div>

              <button type="button" className="btn btn-primary btn-sm" onClick={handleEnquireEstimate}>
                Send to Concierge
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
