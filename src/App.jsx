import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowUp,
  X,
  Calendar,
  MapPin,
  ArrowRight,
  Compass,
  MessageCircle,
} from 'lucide-react';
import { buildWhatsAppUrl } from './config/siteConfig';
import TravelPlanner from './components/TravelPlanner';
import TripPlanModal from './components/TripPlanModal';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Destinations from './components/Destinations';
import IslandAtlas from './components/IslandAtlas';
import LuxuryDivider from './components/LuxuryDivider';
import WhySriLanka from './components/WhySriLanka';
import Experiences from './components/Experiences';
import Packages from './components/Packages';
import About from './components/About';
import Statistics from './components/Statistics';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { useScrollPosition } from './hooks/useScrollPosition';

const STORAGE_KEY = 'waylanka_trip_shortlist';

export default function App() {
  const { currentUser } = useAuth();
  const { showBackToTop } = useScrollPosition(40);
  const [language, setLanguage] = useState('EN');
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [enquiredTopic, setEnquiredTopic] = useState('');
  const [atlasTarget, setAtlasTarget] = useState(null);
  const [tripDrawerOpen, setTripDrawerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const [savedPlaces, setSavedPlaces] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPlaces));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPlaces]);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedDestination(null);
        setTripDrawerOpen(false);
        setAuthModalOpen(false);
        setAdminPanelOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleJumpToAtlas = (provinceId, districtId) => {
    setAtlasTarget({ provinceId, districtId, nonce: Date.now(), _applied: false });
    document.getElementById('atlas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const requireAuth = (message, actionFn) => {
    if (!currentUser) {
      setAuthPromptMessage(message);
      setPendingAction(() => actionFn);
      setAuthModalOpen(true);
      return false;
    }
    actionFn();
    return true;
  };

  const handleToggleSavePlace = (placeObj) => {
    requireAuth('Please sign in or create a free account to add places and plan your Sri Lanka trip.', () => {
      setSavedPlaces((prev) => {
        const exists = prev.some(
          (item) => item.name === placeObj.name && item.district === placeObj.district
        );
        if (exists) {
          return prev.filter(
            (item) => !(item.name === placeObj.name && item.district === placeObj.district)
          );
        }
        return [...prev, placeObj];
      });
    });
  };

  const handleMovePlace = (index, direction) => {
    setSavedPlaces((prev) => {
      const nextIdx = index + direction;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const handleEnquireWithAuth = (topic) => {
    requireAuth('Please sign in or sign up to plan your trip and send a concierge enquiry.', () => {
      setEnquiredTopic(topic);
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handlePlanForDestination = (destName) => {
    setSelectedDestination(null);
    handleEnquireWithAuth(`${destName}, Sri Lanka`);
  };

  const handleSendShortlist = () => {
    const listText = savedPlaces
      .map((p, i) => `${i + 1}. ${p.name} (${p.district})`)
      .join(' → ');
    setEnquiredTopic(`My WayLanka Route Plan: ${listText}`);
    setTripDrawerOpen(false);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        onOpenAuth={() => {
          setAuthPromptMessage('');
          setPendingAction(null);
          setAuthModalOpen(true);
        }}
        onOpenAdmin={() => setAdminPanelOpen(true)}
      />

      <main id="main-content">
        <Hero language={language} onJumpToAtlas={handleJumpToAtlas} />
        <Destinations onSelectDestination={setSelectedDestination} language={language} />
        <LuxuryDivider />
        <IslandAtlas
          savedPlaces={savedPlaces}
          onToggleSavePlace={handleToggleSavePlace}
          externalTarget={atlasTarget}
          language={language}
          availableExtras={{
            colombo: true,
            anuradhapura: true,
            polonnaruwa: true,
            trincomalee: true,
            sinharaja: true,
            kalpitiya: true,
          }}
        />
        <WhySriLanka language={language} />
        <Experiences onSelectExperience={handleEnquireWithAuth} language={language} />
        <LuxuryDivider />
        <TravelPlanner
          onJumpToAtlas={handleJumpToAtlas}
          onSendEstimate={handleEnquireWithAuth}
        />
        <Packages onEnquirePackage={handleEnquireWithAuth} language={language} />
        <About language={language} />
        <Statistics />
        <Testimonials language={language} />
        <Contact preselectedInterest={enquiredTopic} language={language} />
      </main>

      <Footer onJumpToAtlas={handleJumpToAtlas} />

      {/* Floating WhatsApp Concierge Button */}
      <a
        href={buildWhatsAppUrl('Hello WayLanka! I would like to plan a trip to Sri Lanka.')}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-fab"
        aria-label="Chat with WayLanka on WhatsApp"
      >
        <MessageCircle size={20} aria-hidden="true" />
      </a>

      {/* Floating My Sri Lanka Trip Shortlist Button (Signed-In Users) */}
      <AnimatePresence>
        {currentUser && savedPlaces.length > 0 && (
          <motion.button
            type="button"
            className="trip-fab"
            onClick={() => setTripDrawerOpen(true)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <Compass size={16} aria-hidden="true" />
            <span>My Trip ({savedPlaces.length})</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Back to Top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            className="back-to-top"
            aria-label="Scroll back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
          >
            <ArrowUp size={20} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bespoke Split-Screen Trip Route Planner with Live Google Maps Route */}
      <AnimatePresence>
        {tripDrawerOpen && savedPlaces.length > 0 && (
          <TripPlanModal
            savedPlaces={savedPlaces}
            onClose={() => setTripDrawerOpen(false)}
            onRemovePlace={handleToggleSavePlace}
            onMovePlace={handleMovePlace}
            onClearAll={() => {
              setSavedPlaces([]);
              setTripDrawerOpen(false);
            }}
            onSendToConcierge={handleSendShortlist}
          />
        )}
      </AnimatePresence>

      {/* User Sign In / Sign Up / Profile Modal */}
      <AnimatePresence>
        {authModalOpen && (
          <AuthModal
            onClose={() => {
              setAuthModalOpen(false);
              setAuthPromptMessage('');
            }}
            onOpenAdmin={() => setAdminPanelOpen(true)}
            onOpenTripPlan={() => setTripDrawerOpen(true)}
            savedCount={savedPlaces.length}
            promptMessage={authPromptMessage}
            onAuthSuccess={() => {
              if (pendingAction) {
                pendingAction();
                setPendingAction(null);
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Executive Admin Panel (Admin Role Only) */}
      <AnimatePresence>
        {adminPanelOpen && currentUser?.role === 'admin' && (
          <AdminPanel onClose={() => setAdminPanelOpen(false)} />
        )}
      </AnimatePresence>

      {/* Featured Destination Detail Modal */}
      <AnimatePresence>
        {selectedDestination && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-dest-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDestination(null)}
          >
            <motion.div
              className="modal-card"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="modal-card__close"
                aria-label="Close destination details"
                onClick={() => setSelectedDestination(null)}
              >
                <X size={18} />
              </button>

              <div className="modal-card__media">
                <img src={selectedDestination.image} alt={selectedDestination.alt} />
              </div>

              <div className="modal-card__body">
                <span className="destination-card__tag">
                  <MapPin size={13} aria-hidden="true" />
                  {selectedDestination.region} · {selectedDestination.coordinates}
                </span>

                <h3 id="modal-dest-title" className="modal-card__title">
                  {selectedDestination.name}
                </h3>

                <p className="modal-card__desc">{selectedDestination.fullDescription}</p>

                <div className="modal-card__meta">
                  <span className="modal-card__pill">
                    <Calendar
                      size={12}
                      style={{ display: 'inline', marginRight: '6px', verticalAlign: '-1px' }}
                    />
                    Best Time: {selectedDestination.bestTime}
                  </span>
                  {selectedDestination.highlights.map((item) => (
                    <span key={item} className="modal-card__pill">
                      {item}
                    </span>
                  ))}
                </div>

                <div className="modal-card__actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handlePlanForDestination(selectedDestination.name)}
                  >
                    Inquire About {selectedDestination.name}
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelectedDestination(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
