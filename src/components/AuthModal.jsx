import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  LogOut,
  Compass,
  Mail,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({
  onClose,
  onOpenAdmin,
  onOpenTripPlan,
  savedCount = 0,
}) {
  const { currentUser, enquiries, login, register, logout } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const myEnquiries = currentUser
    ? enquiries.filter((e) => e.email.toLowerCase() === currentUser.email.toLowerCase())
    : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      const res = await register(name, email, password);
      if (!res.ok) setError(res.error);
      else onClose();
    } else {
      const res = await login(email, password);
      if (!res.ok) {
        setError(res.error);
      } else {
        if (res.user.role === 'admin') {
          onClose();
          onOpenAdmin?.();
        } else {
          onClose();
        }
      }
    }
  };

  const fillDemo = (role) => {
    setMode('login');
    setError('');
    if (role === 'admin') {
      setEmail('admin@waylanka.lk');
      setPassword('Admin@123');
    } else {
      setEmail('traveller@waylanka.lk');
      setPassword('Travel@123');
    }
  };

  return (
    <motion.div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="WayLanka Account"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="auth-modal"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-card__close"
          aria-label="Close account modal"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        {currentUser ? (
          <div className="auth-profile">
            <span className="destination-card__tag">
              {currentUser.role === 'admin' ? (
                <>
                  <ShieldCheck size={14} /> Administrator Account
                </>
              ) : (
                <>
                  <User size={14} /> Traveller Profile
                </>
              )}
            </span>

            <h3 className="auth-modal__title">{currentUser.name}</h3>
            <p className="auth-modal__sub">
              {currentUser.email} · Member since {currentUser.joinedAt}
            </p>

            <div className="auth-profile__stats">
              <div className="trip-stat-pill" style={{ flex: 1, justifyContent: 'center' }}>
                <strong>{savedCount}</strong>
                <span>Saved Stops</span>
              </div>
              <div className="trip-stat-pill" style={{ flex: 1, justifyContent: 'center' }}>
                <strong>{myEnquiries.length}</strong>
                <span>Enquiries</span>
              </div>
            </div>

            {myEnquiries.length > 0 && (
              <div className="auth-enquiries">
                <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                  My Recent Enquiries
                </span>
                {myEnquiries.slice(0, 3).map((enq) => (
                  <div key={enq.id} className="auth-enquiry-row">
                    <div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                        {enq.interest}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {enq.createdAt}
                      </div>
                    </div>
                    <span className={`status-pill status-pill--${enq.status.toLowerCase()}`}>
                      {enq.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.5rem' }}>
              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onClose();
                    onOpenAdmin?.();
                  }}
                >
                  <ShieldCheck size={16} />
                  Open Admin Panel
                </button>
              )}

              {savedCount > 0 && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    onClose();
                    onOpenTripPlan?.();
                  }}
                >
                  <Compass size={15} />
                  Open My Journey Blueprint ({savedCount})
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  logout();
                  onClose();
                }}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="auth-form-wrap">
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <img
                src="/images/waylanka-logo.png"
                alt="WayLanka"
                style={{ height: '48px', margin: '0 auto 0.75rem' }}
              />
              <h3 className="auth-modal__title">
                {mode === 'login' ? 'Welcome Back to WayLanka' : 'Create Your WayLanka Account'}
              </h3>
              <p className="auth-modal__sub">
                {mode === 'login'
                  ? 'Sign in to manage your Sri Lanka journeys or access the Admin Panel.'
                  : 'Save custom routes, track enquiries, and plan your island escape.'}
              </p>
            </div>

            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                <LogIn size={14} />
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                <UserPlus size={14} />
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {mode === 'register' && (
                <div className="form-group">
                  <label htmlFor="auth-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="form-input"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="auth-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="auth-pass" className="form-label">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="auth-pass"
                    type={showPass ? 'text' : 'password'}
                    className="form-input"
                    style={{ paddingRight: '2.75rem' }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass((p) => !p)}
                    style={{
                      position: 'absolute',
                      right: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="form-error" role="alert" style={{ marginBottom: '0.9rem' }}>
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            {/* Quick Demo Account Helpers */}
            <div className="auth-demo-box">
              <span className="auth-demo-box__label">
                <Mail size={12} /> Quick Demo Access (Click to Fill)
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="concierge-chip"
                  onClick={() => fillDemo('admin')}
                >
                  Admin Demo
                </button>
                <button
                  type="button"
                  className="concierge-chip"
                  onClick={() => fillDemo('user')}
                >
                  Traveller Demo
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
