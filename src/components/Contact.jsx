import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, Send, CheckCircle2, MessageCircle } from 'lucide-react';
import { siteConfig, buildWhatsAppUrl } from '../config/siteConfig';
import { SECTION_COPY } from '../data/translations';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INTEREST_OPTIONS = [
  'Cultural Escape (3 Days)',
  'Hill Country Adventure (5 Days)',
  'Island Discovery (7 Days)',
  'Wildlife & Safari',
  'Beaches & Surfing',
  'Custom Sri Lanka Itinerary',
];

const QUICK_THEMES = [
  'Private Safari',
  'Scenic Rail',
  'Boutique Coast',
  'Cultural Heritage',
  'Honeymoon Escape',
];

export default function Contact({ preselectedInterest, language = 'EN' }) {
  const { addEnquiry, currentUser } = useAuth();
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  const [formData, setFormData] = useState({
    fullName: currentUser?.name || '',
    email: currentUser?.email || '',
    interest: 'Island Discovery (7 Days)',
    message: '',
  });
  const [selectedThemes, setSelectedThemes] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState('');

  useEffect(() => {
    if (!preselectedInterest) return;
    const match = INTEREST_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(preselectedInterest.toLowerCase())
    );
    setFormData((prev) => ({
      ...prev,
      interest: match || 'Custom Sri Lanka Itinerary',
      message: `I would like to enquire about ${preselectedInterest}.`,
    }));
  }, [preselectedInterest]);

  const toggleTheme = (theme) => {
    setSelectedThemes((prev) =>
      prev.includes(theme) ? prev.filter((item) => item !== theme) : [...prev, theme]
    );
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.interest) {
      nextErrors.interest = 'Please choose a travel interest.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'Please share a brief note (at least 10 characters).';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (feedback) setFeedback('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFeedback('');
      return;
    }

    setErrors({});
    setSubmitting(true);

    // Save enquiry into live Admin Panel inbox
    addEnquiry({
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      interest: formData.interest,
      themes: selectedThemes,
      message: formData.message.trim(),
    });

    if (siteConfig.web3FormsKey) {
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: siteConfig.web3FormsKey,
            subject: `WayLanka Enquiry: ${formData.interest}`,
            from_name: formData.fullName,
            email: formData.email,
            interest: formData.interest,
            themes: selectedThemes.join(', ') || 'None selected',
            message: formData.message,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setFeedback(
            `Thank you! Your enquiry has been delivered to ${siteConfig.email}. Our team will respond shortly.`
          );
        } else {
          setFeedback(
            'Your enquiry passed validation, but the remote delivery key returned an error. You can also send it directly via WhatsApp.'
          );
        }
      } catch {
        setFeedback(
          'Network unavailable while submitting. You can also send your enquiry instantly via WhatsApp below.'
        );
      }
    } else {
      setFeedback(
        'Your enquiry has been validated locally. Add VITE_WEB3FORMS_KEY in your .env file to enable live inbox delivery, or click WhatsApp below for instant messaging.'
      );
    }

    setSubmitting(false);
    setSelectedThemes([]);
    setFormData({
      fullName: '',
      email: '',
      interest: 'Island Discovery (7 Days)',
      message: '',
    });
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_REGEX.test(newsletterEmail.trim())) {
      setNewsletterError('Please enter a valid email address to subscribe.');
      setNewsletterSuccess('');
      return;
    }
    setNewsletterError('');

    if (siteConfig.web3FormsKey) {
      try {
        await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: siteConfig.web3FormsKey,
            subject: 'WayLanka Island Dispatch Newsletter Subscription',
            email: newsletterEmail.trim(),
          }),
        });
        setNewsletterSuccess('Subscribed! Welcome to the WayLanka Island Dispatch.');
      } catch {
        setNewsletterSuccess('Email validated locally. Please try again when online.');
      }
    } else {
      setNewsletterSuccess(
        'Email validated locally. Configure VITE_WEB3FORMS_KEY in .env to enable live newsletter delivery.'
      );
    }
    setNewsletterEmail('');
  };

  const whatsappQuickMessage = `Hello WayLanka! I am interested in ${formData.interest}${
    selectedThemes.length ? ` (${selectedThemes.join(', ')})` : ''
  }. ${formData.message || 'Please help me plan my Sri Lanka journey.'}`;

  return (
    <section id="contact" className="section section-alt" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact-grid">
          <motion.div
            className="contact-info"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <span className="section-eyebrow">{copy.contactEyebrow}</span>
              <h2 id="contact-heading" className="section-title">
                {copy.contactTitle}
              </h2>
              <p className="section-subtitle">
                Share your ideal travel dates, interests, and pace. Our team is here to help you
                shape an unforgettable Sri Lankan experience.
              </p>
            </div>

            <div className="contact-details">
              <div className="contact-detail">
                <div className="contact-detail__icon" aria-hidden="true">
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="contact-detail__label">Location</div>
                  <div className="contact-detail__value">{siteConfig.officeAddress}</div>
                </div>
              </div>

              <div className="contact-detail">
                <div className="contact-detail__icon" aria-hidden="true">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="contact-detail__label">Email</div>
                  <a href={`mailto:${siteConfig.email}`} className="contact-detail__value">
                    {siteConfig.email}
                  </a>
                </div>
              </div>

              <div className="contact-detail">
                <div className="contact-detail__icon" aria-hidden="true">
                  <Phone size={18} />
                </div>
                <div>
                  <div className="contact-detail__label">Telephone &amp; WhatsApp</div>
                  <div className="contact-detail__value">{siteConfig.phoneDisplay}</div>
                </div>
              </div>
            </div>

            <div id="newsletter" className="newsletter-box">
              <h3 className="newsletter-box__title">Island Dispatch Newsletter</h3>
              <p className="newsletter-box__desc">
                Receive seasonal travel guides, hidden coastal retreats, and cultural highlights
                across Sri Lanka.
              </p>
              <form className="newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
                <label htmlFor="newsletter-email" className="skip-link">
                  Email address for newsletter
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  className={`form-input ${newsletterError ? 'form-input--error' : ''}`}
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError('');
                    if (newsletterSuccess) setNewsletterSuccess('');
                  }}
                  aria-invalid={Boolean(newsletterError)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Subscribe
                </button>
              </form>
              {newsletterError && (
                <p className="form-error" role="alert" style={{ marginTop: '0.5rem' }}>
                  {newsletterError}
                </p>
              )}
              {newsletterSuccess && (
                <div className="form-feedback form-feedback--success" role="status">
                  <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>{newsletterSuccess}</span>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            className="contact-form-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div style={{ marginBottom: '1.1rem' }}>
              <span className="form-label" style={{ display: 'block', marginBottom: '0.65rem' }}>
                Curate Your Focus (Optional)
              </span>
              <div className="concierge-chips">
                {QUICK_THEMES.map((theme) => {
                  const active = selectedThemes.includes(theme);
                  return (
                    <button
                      key={theme}
                      type="button"
                      className={`concierge-chip ${active ? 'concierge-chip--active' : ''}`}
                      aria-pressed={active}
                      onClick={() => toggleTheme(theme)}
                    >
                      {theme}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="fullName" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                    placeholder="Your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                  />
                  {errors.fullName && (
                    <span className="form-error" role="alert">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <span className="form-error" role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-group form-group--full">
                  <label htmlFor="interest" className="form-label">
                    Travel Interest
                  </label>
                  <select
                    id="interest"
                    name="interest"
                    className="form-select"
                    value={formData.interest}
                    onChange={handleChange}
                  >
                    {INTEREST_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group form-group--full">
                  <label htmlFor="message" className="form-label">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    className={`form-textarea ${errors.message ? 'form-input--error' : ''}`}
                    placeholder="Tell us about your preferred travel dates, destinations, or questions..."
                    value={formData.message}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message && (
                    <span className="form-error" role="alert">
                      {errors.message}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={submitting}
                >
                  {submitting ? 'Sending Enquiry...' : 'Send Travel Enquiry'}
                  <Send size={15} aria-hidden="true" />
                </button>

                <a
                  href={buildWhatsAppUrl(whatsappQuickMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                  style={{ width: '100%' }}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Chat Instantly on WhatsApp
                </a>
              </div>

              {feedback && (
                <div className="form-feedback form-feedback--success" role="status">
                  <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>{feedback}</span>
                </div>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
