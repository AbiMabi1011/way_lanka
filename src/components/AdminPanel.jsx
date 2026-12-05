import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  LayoutDashboard,
  Inbox,
  Package,
  MapPin,
  Users,
  Trash2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Mail,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sriLankaProvinces } from '../data/sriLankaAtlas';

export default function AdminPanel({ onClose }) {
  const {
    users,
    enquiries,
    packages,
    customPlaces,
    updateEnquiryStatus,
    deleteEnquiry,
    updatePackage,
    resetPackages,
    addCustomPlace,
    deleteCustomPlace,
  } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // overview | enquiries | packages | places | users
  const [savedToast, setSavedToast] = useState('');

  // Add Place Form State
  const [newProvinceId, setNewProvinceId] = useState(sriLankaProvinces[0].id);
  const activeProvObj = useMemo(
    () => sriLankaProvinces.find((p) => p.id === newProvinceId) || sriLankaProvinces[0],
    [newProvinceId]
  );
  const [newDistrictId, setNewDistrictId] = useState(sriLankaProvinces[0].districts[0].id);
  const [newPlaceName, setNewPlaceName] = useState('');
  const [newPlaceCat, setNewPlaceCat] = useState('Hidden Gem');
  const [newPlaceDesc, setNewPlaceDesc] = useState('');

  const basePlacesCount = useMemo(
    () =>
      sriLankaProvinces.reduce(
        (sum, p) => sum + p.districts.reduce((s, d) => s + d.places.length, 0),
        0
      ),
    []
  );

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  const showToast = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 2500);
  };

  const handleAddPlace = (e) => {
    e.preventDefault();
    if (!newPlaceName.trim() || !newPlaceDesc.trim()) return;
    addCustomPlace({
      provinceId: newProvinceId,
      districtId: newDistrictId,
      name: newPlaceName.trim(),
      category: newPlaceCat.trim() || 'Featured Place',
      description: newPlaceDesc.trim(),
      image: activeProvObj.coverImage,
    });
    setNewPlaceName('');
    setNewPlaceDesc('');
    showToast('New Sri Lankan destination added live to the Island Atlas!');
  };

  return (
    <motion.div
      className="trip-modal-backdrop no-print"
      role="dialog"
      aria-modal="true"
      aria-label="WayLanka Admin Panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="admin-modal"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="admin-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span className="why-card__icon" style={{ width: '40px', height: '40px' }}>
              <ShieldCheck size={20} />
            </span>
            <div>
              <span className="destination-card__tag">WayLanka Management Console</span>
              <h2 className="trip-modal__title" style={{ fontSize: '1.5rem', marginTop: '0.1rem' }}>
                Admin <em>Control Panel</em>
              </h2>
            </div>
          </div>

          {savedToast && (
            <span className="weather-live-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem' }}>
              <Check size={14} /> {savedToast}
            </span>
          )}

          <button
            type="button"
            className="modal-card__close"
            style={{ position: 'static' }}
            aria-label="Close Admin Panel"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </header>

        {/* Body Layout: Sidebar + Content */}
        <div className="admin-body">
          <nav className="admin-sidebar" aria-label="Admin Navigation">
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'overview' ? 'admin-nav-btn--active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={16} />
              <span>Overview</span>
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'enquiries' ? 'admin-nav-btn--active' : ''}`}
              onClick={() => setActiveTab('enquiries')}
            >
              <Inbox size={16} />
              <span>Enquiries ({enquiries.length})</span>
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'packages' ? 'admin-nav-btn--active' : ''}`}
              onClick={() => setActiveTab('packages')}
            >
              <Package size={16} />
              <span>Packages</span>
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'places' ? 'admin-nav-btn--active' : ''}`}
              onClick={() => setActiveTab('places')}
            >
              <MapPin size={16} />
              <span>Add Places</span>
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'users' ? 'admin-nav-btn--active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <Users size={16} />
              <span>Users ({users.length})</span>
            </button>
          </nav>

          <div className="admin-content">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div>
                <h3 className="admin-section-title">Platform Live Metrics</h3>
                <div className="admin-kpi-grid">
                  <div className="admin-kpi-card">
                    <span className="form-label">Total Destinations</span>
                    <strong className="admin-kpi-val">{basePlacesCount + customPlaces.length}</strong>
                    <span className="admin-kpi-sub">Across 9 Provinces · 25 Districts</span>
                  </div>
                  <div className="admin-kpi-card">
                    <span className="form-label">Customer Enquiries</span>
                    <strong className="admin-kpi-val">{enquiries.length}</strong>
                    <span className="admin-kpi-sub">{newEnquiriesCount} New awaiting reply</span>
                  </div>
                  <div className="admin-kpi-card">
                    <span className="form-label">Registered Users</span>
                    <strong className="admin-kpi-val">{users.length}</strong>
                    <span className="admin-kpi-sub">Travellers &amp; Admin accounts</span>
                  </div>
                  <div className="admin-kpi-card">
                    <span className="form-label">Active Packages</span>
                    <strong className="admin-kpi-val">{packages.length}</strong>
                    <span className="admin-kpi-sub">Live editable pricing</span>
                  </div>
                </div>

                <h4 className="admin-section-title" style={{ marginTop: '2rem', fontSize: '1.15rem' }}>
                  Latest Customer Enquiries
                </h4>
                <div className="admin-list">
                  {enquiries.slice(0, 4).map((enq) => (
                    <div key={enq.id} className="admin-row-card">
                      <div>
                        <strong style={{ color: 'var(--text-primary)' }}>{enq.fullName}</strong>{' '}
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          ({enq.email})
                        </span>
                        <div style={{ fontSize: '0.84rem', color: 'var(--accent-gold)', marginTop: '0.2rem' }}>
                          {enq.interest}
                        </div>
                      </div>
                      <span className={`status-pill status-pill--${enq.status.toLowerCase()}`}>
                        {enq.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: ENQUIRIES INBOX */}
            {activeTab === 'enquiries' && (
              <div>
                <h3 className="admin-section-title">Customer Enquiries Inbox</h3>
                {enquiries.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No customer enquiries yet.</p>
                ) : (
                  <div className="admin-list">
                    {enquiries.map((enq) => (
                      <div key={enq.id} className="admin-enquiry-card">
                        <div className="admin-enquiry-card__top">
                          <div>
                            <strong style={{ fontSize: '1rem' }}>{enq.fullName}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {enq.email} · {enq.createdAt}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <select
                              aria-label={`Status for ${enq.fullName}`}
                              className="form-select"
                              style={{ padding: '0.38rem 0.65rem', fontSize: '0.76rem', width: 'auto' }}
                              value={enq.status}
                              onChange={(e) => {
                                updateEnquiryStatus(enq.id, e.target.value);
                                showToast(`Updated ${enq.fullName} to ${e.target.value}`);
                              }}
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Booked">Booked</option>
                            </select>

                            <a
                              href={`mailto:${enq.email}?subject=${encodeURIComponent(
                                `Re: WayLanka — ${enq.interest}`
                              )}`}
                              className="gmap-step-btn"
                              title="Reply via Email"
                            >
                              <Mail size={14} />
                            </a>

                            <button
                              type="button"
                              className="gmap-step-btn"
                              aria-label="Delete enquiry"
                              onClick={() => deleteEnquiry(enq.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div style={{ fontSize: '0.82rem', color: 'var(--accent-gold)', marginTop: '0.45rem' }}>
                          {enq.interest}
                        </div>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                          {enq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: MANAGE PACKAGES */}
            {activeTab === 'packages' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <h3 className="admin-section-title" style={{ marginBottom: 0 }}>
                    Manage Travel Packages (Live Pricing)
                  </h3>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      resetPackages();
                      showToast('Packages restored to defaults.');
                    }}
                  >
                    <RotateCcw size={13} /> Reset Defaults
                  </button>
                </div>

                <div className="admin-list">
                  {packages.map((pkg) => (
                    <div key={pkg.id} className="admin-pkg-card">
                      <div className="form-grid">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Package Title</label>
                          <input
                            className="form-input"
                            value={pkg.title}
                            onChange={(e) => updatePackage(pkg.id, { title: e.target.value })}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Duration</label>
                          <input
                            className="form-input"
                            value={pkg.duration}
                            onChange={(e) => updatePackage(pkg.id, { duration: e.target.value })}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Price (e.g. $245)</label>
                          <input
                            className="form-input"
                            value={pkg.illustrativePrice}
                            onChange={(e) =>
                              updatePackage(pkg.id, { illustrativePrice: e.target.value })
                            }
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Suitability Label</label>
                          <input
                            className="form-input"
                            value={pkg.suitability}
                            onChange={(e) => updatePackage(pkg.id, { suitability: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: ADD NEW SRI LANKAN PLACE */}
            {activeTab === 'places' && (
              <div>
                <h3 className="admin-section-title">Add New Destination to Island Atlas</h3>
                <form onSubmit={handleAddPlace} className="admin-pkg-card" style={{ marginBottom: '1.5rem' }}>
                  <div className="form-grid">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Province</label>
                      <select
                        className="form-select"
                        value={newProvinceId}
                        onChange={(e) => {
                          const nextProv = sriLankaProvinces.find((p) => p.id === e.target.value);
                          setNewProvinceId(e.target.value);
                          if (nextProv) setNewDistrictId(nextProv.districts[0].id);
                        }}
                      >
                        {sriLankaProvinces.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">District</label>
                      <select
                        className="form-select"
                        value={newDistrictId}
                        onChange={(e) => setNewDistrictId(e.target.value)}
                      >
                        {activeProvObj.districts.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} District
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Place Name</label>
                      <input
                        className="form-input"
                        placeholder="e.g. Ella Spice Garden"
                        value={newPlaceName}
                        onChange={(e) => setNewPlaceName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Category</label>
                      <input
                        className="form-input"
                        placeholder="e.g. Waterfall, Heritage, Beach"
                        value={newPlaceCat}
                        onChange={(e) => setNewPlaceCat(e.target.value)}
                      />
                    </div>

                    <div className="form-group form-group--full" style={{ marginBottom: 0 }}>
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-textarea"
                        style={{ minHeight: '80px' }}
                        placeholder="Short authentic description of this Sri Lankan destination..."
                        value={newPlaceDesc}
                        onChange={(e) => setNewPlaceDesc(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                    <Plus size={14} /> Add Place to Island Atlas
                  </button>
                </form>

                {customPlaces.length > 0 && (
                  <div>
                    <h4 className="form-label" style={{ marginBottom: '0.75rem' }}>
                      Admin-Added Destinations ({customPlaces.length})
                    </h4>
                    <div className="admin-list">
                      {customPlaces.map((cp) => (
                        <div key={cp.id} className="admin-row-card">
                          <div>
                            <strong>{cp.name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {cp.category} · District ID: {cp.districtId}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="gmap-step-btn"
                            aria-label={`Delete ${cp.name}`}
                            onClick={() => deleteCustomPlace(cp.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: USERS */}
            {activeTab === 'users' && (
              <div>
                <h3 className="admin-section-title">Registered Accounts</h3>
                <div className="admin-list">
                  {users.map((u) => (
                    <div key={u.id} className="admin-row-card">
                      <div>
                        <strong>{u.name}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {u.email} · Joined {u.joinedAt}
                        </div>
                      </div>
                      <span
                        className={`status-pill ${
                          u.role === 'admin' ? 'status-pill--booked' : 'status-pill--contacted'
                        }`}
                      >
                        {u.role.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
