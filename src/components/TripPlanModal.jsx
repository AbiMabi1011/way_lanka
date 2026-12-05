import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  MapPin,
  Navigation,
  MessageCircle,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Check,
  Printer,
  Layers,
  Route,
  Calendar,
  Crosshair,
  Loader2,
} from 'lucide-react';
import { buildWhatsAppUrl, siteConfig } from '../config/siteConfig';

const DISTRICT_COORDS = {
  Jaffna: [9.66, 80.02],
  Kilinochchi: [9.38, 80.38],
  Mullaitivu: [9.27, 80.81],
  Mannar: [8.98, 79.9],
  Vavuniya: [8.75, 80.5],
  Trincomalee: [8.59, 81.22],
  Anuradhapura: [8.31, 80.4],
  Puttalam: [8.04, 79.84],
  Polonnaruwa: [7.94, 81.02],
  Batticaloa: [7.73, 81.67],
  Kurunegala: [7.49, 80.36],
  Matale: [7.47, 80.62],
  Kandy: [7.29, 80.63],
  Ampara: [7.3, 81.68],
  Kegalle: [7.25, 80.35],
  Gampaha: [7.08, 80.01],
  Badulla: [6.99, 81.06],
  'Nuwara Eliya': [6.95, 80.79],
  Colombo: [6.93, 79.86],
  Monaragala: [6.87, 81.35],
  Ratnapura: [6.68, 80.4],
  Kalutara: [6.59, 79.96],
  Hambantota: [6.14, 81.12],
  Galle: [6.05, 80.22],
  Matara: [5.95, 80.55],
};

const PRESET_STARTS = [
  {
    id: 'cmb',
    label: 'Bandaranaike Airport (CMB), Katunayake',
    query: 'Bandaranaike International Airport, Katunayake, Sri Lanka',
    coords: [7.18, 79.88],
  },
  {
    id: 'colombo',
    label: 'Colombo City',
    query: 'Colombo, Sri Lanka',
    coords: [6.93, 79.86],
  },
  {
    id: 'kandy',
    label: 'Kandy City',
    query: 'Kandy, Sri Lanka',
    coords: [7.29, 80.63],
  },
  {
    id: 'galle',
    label: 'Galle',
    query: 'Galle, Sri Lanka',
    coords: [6.05, 80.22],
  },
  {
    id: 'jaffna',
    label: 'Jaffna',
    query: 'Jaffna, Sri Lanka',
    coords: [9.66, 80.02],
  },
  {
    id: 'ella',
    label: 'Ella',
    query: 'Ella, Sri Lanka',
    coords: [6.87, 81.05],
  },
  {
    id: 'custom',
    label: 'Enter Custom Start Location...',
    query: '',
    coords: [7.87, 80.77],
  },
];

function projectToSvg(lat, lon) {
  const clampedLat = Math.max(5.85, Math.min(9.9, lat));
  const clampedLon = Math.max(79.55, Math.min(81.95, lon));
  const x = 52 + ((clampedLon - 79.55) / (81.95 - 79.55)) * 216;
  const y = 415 - ((clampedLat - 5.85) / (9.9 - 5.85)) * 382;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

function PrintableRouteMap({ savedPlaces, startNode }) {
  const allPoints = [];

  if (startNode) {
    const pt = projectToSvg(startNode.coords[0], startNode.coords[1]);
    allPoints.push({
      key: 'start',
      badge: 'S',
      label: startNode.shortLabel,
      x: pt.x,
      y: pt.y,
      isStart: true,
    });
  }

  savedPlaces.forEach((place, idx) => {
    const [lat, lon] = DISTRICT_COORDS[place.district] || [7.87, 80.77];
    const jitterX = ((idx % 3) - 1) * 5;
    const jitterY = (Math.floor(idx / 3) % 2 === 0 ? -1 : 1) * 4;
    const pt = projectToSvg(lat, lon);
    allPoints.push({
      key: `${place.district}-${place.name}-${idx}`,
      badge: String(idx + 1),
      label: place.district,
      x: pt.x + jitterX,
      y: pt.y + jitterY,
      isStart: false,
    });
  });

  const routePath = allPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');

  return (
    <svg
      viewBox="0 0 320 440"
      className="print-route-svg"
      role="img"
      aria-label="Full Sri Lanka Route Map"
    >
      <path
        d="M128 24 C146 18, 162 34, 166 56 C172 78, 196 102, 214 134 C232 170, 260 202, 268 248 C274 286, 262 332, 236 368 C212 400, 178 422, 142 416 C110 410, 88 378, 82 340 C76 300, 82 260, 84 222 C86 184, 92 146, 104 112 C114 84, 114 32, 128 24 Z"
        fill="#f5f3ee"
        stroke="#b5893a"
        strokeWidth="2"
      />

      {allPoints.length >= 2 && (
        <path
          d={routePath}
          fill="none"
          stroke="#b5893a"
          strokeWidth="2.5"
          strokeDasharray="5 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {allPoints.map((stop) => (
        <g key={stop.key}>
          <circle
            cx={stop.x}
            cy={stop.y}
            r="10"
            fill={stop.isStart ? '#b5893a' : '#121614'}
            stroke={stop.isStart ? '#121614' : '#b5893a'}
            strokeWidth="2"
          />
          <text
            x={stop.x}
            y={stop.y + 3.5}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            {stop.badge}
          </text>
          <text
            x={stop.x + (stop.x > 195 ? -13 : 13)}
            y={stop.y + 3}
            textAnchor={stop.x > 195 ? 'end' : 'start'}
            fill="#121614"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            {stop.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function TripPlanModal({
  savedPlaces,
  onClose,
  onRemovePlace,
  onMovePlace,
  onClearAll,
  onSendToConcierge,
}) {
  const [mapMode, setMapMode] = useState('route');
  const [selectedStopIdx, setSelectedStopIdx] = useState(0);
  const [mapType, setMapType] = useState('m');
  const [copied, setCopied] = useState(false);

  // Starting point preference: 'select' (choose start location) or 'gps' (fetch live user location)
  const [startMode, setStartMode] = useState('select');
  const [presetStartId, setPresetStartId] = useState('cmb');
  const [customStartText, setCustomStartText] = useState('');
  const [gpsLocation, setGpsLocation] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const handleFetchGps = () => {
    setStartMode('gps');
    setGpsError('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. Please choose a start location.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLocation({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lon: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsLoading(false);
        setMapMode('route');
      },
      () => {
        setGpsError('Location access denied. You can choose a starting city below instead.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Resolve active starting node
  const startNode = useMemo(() => {
    if (startMode === 'gps' && gpsLocation) {
      return {
        label: `My Live Location (${gpsLocation.lat}, ${gpsLocation.lon})`,
        shortLabel: 'My Location',
        query: `${gpsLocation.lat},${gpsLocation.lon}`,
        coords: [gpsLocation.lat, gpsLocation.lon],
      };
    }

    if (startMode === 'select') {
      if (presetStartId === 'custom') {
        const trimmed = customStartText.trim();
        if (!trimmed) return null;
        return {
          label: trimmed,
          shortLabel: trimmed.split(',')[0].slice(0, 14),
          query: trimmed.toLowerCase().includes('sri lanka') ? trimmed : `${trimmed}, Sri Lanka`,
          coords: [7.29, 80.63],
        };
      }
      const preset = PRESET_STARTS.find((p) => p.id === presetStartId);
      if (preset) {
        return {
          label: preset.label,
          shortLabel: preset.label.split(',')[0].slice(0, 14),
          query: preset.query,
          coords: preset.coords,
        };
      }
    }

    return null;
  }, [startMode, gpsLocation, presetStartId, customStartText]);

  const uniqueProvinces = useMemo(
    () => [...new Set(savedPlaces.map((p) => p.province))],
    [savedPlaces]
  );

  const uniqueDistricts = useMemo(
    () => [...new Set(savedPlaces.map((p) => p.district))],
    [savedPlaces]
  );

  const suggestedDays = Math.max(2, Math.ceil(savedPlaces.length * 0.85));
  const activeStop = savedPlaces[selectedStopIdx] || savedPlaces[0];

  // Build ordered stops including optional starting point
  const routeQueries = useMemo(() => {
    const placeQueries = savedPlaces.map((p) => `${p.name}, ${p.district}, Sri Lanka`);
    return startNode ? [startNode.query, ...placeQueries] : placeQueries;
  }, [savedPlaces, startNode]);

  const embedUrl = useMemo(() => {
    if (!routeQueries.length) {
      return `https://maps.google.com/maps?q=Sri%20Lanka&t=${mapType}&z=7&output=embed`;
    }

    if (mapMode === 'route' && routeQueries.length >= 2) {
      const origin = routeQueries[0];
      const daddr = routeQueries.slice(1).join(' to: ');
      return `https://maps.google.com/maps?saddr=${encodeURIComponent(
        origin
      )}&daddr=${encodeURIComponent(daddr)}&t=${mapType}&ie=UTF8&output=embed`;
    }

    const target = activeStop || savedPlaces[0];
    const q = `${target.name}, ${target.district}, Sri Lanka`;
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      q
    )}&t=${mapType}&z=13&ie=UTF8&iwloc=&output=embed`;
  }, [routeQueries, mapMode, mapType, activeStop, savedPlaces]);

  const externalRouteUrl = useMemo(() => {
    if (!routeQueries.length) return 'https://www.google.com/maps/place/Sri+Lanka';
    if (routeQueries.length === 1) {
      return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        routeQueries[0]
      )}`;
    }
    const origin = routeQueries[0];
    const destination = routeQueries[routeQueries.length - 1];
    const waypoints =
      routeQueries.length > 2
        ? `&waypoints=${encodeURIComponent(routeQueries.slice(1, -1).join('|'))}`
        : '';
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      origin
    )}&destination=${encodeURIComponent(destination)}${waypoints}`;
  }, [routeQueries]);

  const handleCopy = async () => {
    const startLine = startNode ? `Start: ${startNode.label}\n` : '';
    const text =
      `WayLanka — Custom Sri Lanka Route Plan (${savedPlaces.length} Stops · Est. ${suggestedDays} Days)\n\n` +
      startLine +
      savedPlaces
        .map(
          (p, i) =>
            `Stop ${String(i + 1).padStart(2, '0')}: ${p.name} — ${p.district} District (${p.province})`
        )
        .join('\n') +
      `\n\nGoogle Maps Route: ${externalRouteUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappText = `Hello WayLanka! Here is my custom Sri Lanka route plan (${
    startNode ? `Starting from ${startNode.label}, ` : ''
  }${savedPlaces.length} stops, ~${suggestedDays} days):\n${savedPlaces
    .map((p, i) => `${i + 1}. ${p.name} (${p.district})`)
    .join('\n')}`;

  return (
    <>
      {/* INTERACTIVE SCREEN MODAL */}
      <motion.div
        className="trip-modal-backdrop no-print"
        role="dialog"
        aria-modal="true"
        aria-labelledby="trip-plan-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="trip-modal"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          <header className="trip-modal__header">
            <div>
              <span className="destination-card__tag">
                <Route size={13} aria-hidden="true" />
                WayLanka Bespoke Route Planner
              </span>
              <h2 id="trip-plan-title" className="trip-modal__title">
                Your Sri Lanka <em>Journey Blueprint</em>
              </h2>
            </div>

            <div className="trip-modal__stats">
              <div className="trip-stat-pill">
                <strong>{savedPlaces.length}</strong>
                <span>Stops</span>
              </div>
              <div className="trip-stat-pill">
                <strong>{uniqueDistricts.length}</strong>
                <span>Districts</span>
              </div>
              <div className="trip-stat-pill">
                <strong>{uniqueProvinces.length}</strong>
                <span>Provinces</span>
              </div>
              <div className="trip-stat-pill">
                <strong>~{suggestedDays}d</strong>
                <span>Suggested</span>
              </div>
            </div>

            <button
              type="button"
              className="modal-card__close"
              style={{ position: 'static' }}
              aria-label="Close trip route planner"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </header>

          <div className="trip-modal__body">
            <div className="trip-timeline-col">
              {/* STARTING POINT SELECTOR: GPS OR CHOOSE START LOCATION */}
              <div className="trip-start-box">
                <span className="form-label" style={{ display: 'block', marginBottom: '0.55rem' }}>
                  Starting Point Preference
                </span>

                <div className="trip-start-tabs" role="tablist" aria-label="Choose starting point mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={startMode === 'gps'}
                    className={`gmap-ctrl-btn ${startMode === 'gps' ? 'gmap-ctrl-btn--active' : ''}`}
                    onClick={handleFetchGps}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    {gpsLoading ? (
                      <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                    ) : (
                      <Crosshair size={12} aria-hidden="true" />
                    )}
                    Use My Location
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={startMode === 'select'}
                    className={`gmap-ctrl-btn ${
                      startMode === 'select' ? 'gmap-ctrl-btn--active' : ''
                    }`}
                    onClick={() => {
                      setStartMode('select');
                      setMapMode('route');
                    }}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    <MapPin size={12} aria-hidden="true" />
                    Choose Start
                  </button>
                </div>

                {startMode === 'gps' && (
                  <div style={{ marginTop: '0.6rem' }}>
                    {gpsLoading && (
                      <p style={{ fontSize: '0.76rem', color: 'var(--accent-gold)' }}>
                        Fetching your live GPS coordinates...
                      </p>
                    )}
                    {gpsLocation && !gpsLoading && (
                      <p style={{ fontSize: '0.76rem', color: 'var(--success-color)' }}>
                        GPS Locked: {gpsLocation.lat}, {gpsLocation.lon} — Route updated from your
                        location.
                      </p>
                    )}
                    {gpsError && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--error-color)' }}>{gpsError}</p>
                    )}
                  </div>
                )}

                {startMode === 'select' && (
                  <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label htmlFor="trip-start-select" className="skip-link">
                      Select starting location
                    </label>
                    <select
                      id="trip-start-select"
                      className="form-select"
                      style={{ padding: '0.6rem 0.75rem', fontSize: '0.82rem' }}
                      value={presetStartId}
                      onChange={(e) => {
                        setPresetStartId(e.target.value);
                        setMapMode('route');
                      }}
                    >
                      {PRESET_STARTS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>

                    {presetStartId === 'custom' && (
                      <input
                        type="text"
                        className="form-input"
                        style={{ padding: '0.6rem 0.75rem', fontSize: '0.82rem' }}
                        placeholder="Type city, hotel, or address (e.g. Negombo)"
                        value={customStartText}
                        onChange={(e) => setCustomStartText(e.target.value)}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="trip-col-head">
                <span className="form-label">Ordered Route Sequence</span>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  Click any stop to inspect · Reorder with arrows
                </span>
              </div>

              <div className="trip-timeline">
                {startNode && (
                  <div className="trip-stop-card trip-stop-card--start">
                    <div className="trip-stop-card__rail" aria-hidden="true">
                      <span className="trip-stop-card__num trip-stop-card__num--start">S</span>
                      <span className="trip-stop-card__line" />
                    </div>
                    <div className="trip-stop-card__main">
                      <span className="trip-stop-card__meta">Starting Point</span>
                      <strong className="trip-stop-card__name">{startNode.label}</strong>
                    </div>
                  </div>
                )}

                {savedPlaces.map((place, idx) => {
                  const isSelected = mapMode === 'stop' && selectedStopIdx === idx;
                  return (
                    <div
                      key={`${place.district}-${place.name}`}
                      className={`trip-stop-card ${isSelected ? 'trip-stop-card--active' : ''}`}
                    >
                      <div className="trip-stop-card__rail" aria-hidden="true">
                        <span className="trip-stop-card__num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {idx < savedPlaces.length - 1 && <span className="trip-stop-card__line" />}
                      </div>

                      <button
                        type="button"
                        className="trip-stop-card__main"
                        onClick={() => {
                          setSelectedStopIdx(idx);
                          setMapMode('stop');
                        }}
                      >
                        <span className="trip-stop-card__meta">
                          {place.province} · {place.district} District
                        </span>
                        <strong className="trip-stop-card__name">{place.name}</strong>
                        <span className="trip-stop-card__cat">
                          <MapPin size={11} aria-hidden="true" />
                          {place.category}
                        </span>
                      </button>

                      <div className="trip-stop-card__controls">
                        <button
                          type="button"
                          className="gmap-step-btn"
                          aria-label={`Move ${place.name} up`}
                          disabled={idx === 0}
                          onClick={() => onMovePlace(idx, -1)}
                          style={{ opacity: idx === 0 ? 0.3 : 1 }}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="gmap-step-btn"
                          aria-label={`Move ${place.name} down`}
                          disabled={idx === savedPlaces.length - 1}
                          onClick={() => onMovePlace(idx, 1)}
                          style={{ opacity: idx === savedPlaces.length - 1 ? 0.3 : 1 }}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="gmap-step-btn"
                          aria-label={`Remove ${place.name}`}
                          onClick={() => onRemovePlace(place)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="trip-map-col">
              <div className="trip-map-toolbar">
                <div className="gmap-card__controls">
                  <button
                    type="button"
                    className={`gmap-ctrl-btn ${
                      mapMode === 'route' ? 'gmap-ctrl-btn--active' : ''
                    }`}
                    onClick={() => setMapMode('route')}
                  >
                    <Route size={12} aria-hidden="true" />
                    {routeQueries.length >= 2
                      ? `Full Route (${routeQueries.length} Points)`
                      : 'Pin View'}
                  </button>
                  {activeStop && (
                    <button
                      type="button"
                      className={`gmap-ctrl-btn ${
                        mapMode === 'stop' ? 'gmap-ctrl-btn--active' : ''
                      }`}
                      onClick={() => setMapMode('stop')}
                    >
                      <MapPin size={12} aria-hidden="true" />
                      Inspect: {activeStop.name}
                    </button>
                  )}
                </div>

                <div className="gmap-card__controls">
                  <button
                    type="button"
                    className={`gmap-ctrl-btn ${mapType === 'm' ? 'gmap-ctrl-btn--active' : ''}`}
                    onClick={() => setMapType('m')}
                  >
                    Map
                  </button>
                  <button
                    type="button"
                    className={`gmap-ctrl-btn ${mapType === 'k' ? 'gmap-ctrl-btn--active' : ''}`}
                    onClick={() => setMapType('k')}
                  >
                    <Layers size={12} aria-hidden="true" />
                    Satellite
                  </button>
                </div>
              </div>

              <div className="trip-map-frame">
                <iframe
                  key={embedUrl}
                  title="Live Google Maps Route for Your Sri Lanka Trip"
                  src={embedUrl}
                  className="gmap-iframe"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="trip-map-caption">
                <Calendar size={14} color="#D6AD65" aria-hidden="true" />
                <span>
                  {startNode
                    ? `Live driving route starting from ${startNode.label} through ${savedPlaces.length} Sri Lankan destination${
                        savedPlaces.length > 1 ? 's' : ''
                      }.`
                    : `Live route across ${savedPlaces.length} Sri Lankan destinations.`}
                </span>
              </div>
            </div>
          </div>

          <footer className="trip-modal__footer">
            <div className="trip-modal__footer-left">
              <button type="button" className="btn btn-outline btn-sm" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied Route' : 'Copy Plan'}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                <Printer size={14} />
                Print / PDF
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={onClearAll}>
                Clear All
              </button>
            </div>

            <div className="trip-modal__footer-right">
              <a
                href={externalRouteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <Navigation size={14} aria-hidden="true" />
                Open in Google Maps
              </a>
              <a
                href={buildWhatsAppUrl(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <MessageCircle size={14} aria-hidden="true" />
                WhatsApp Plan
              </a>
              <button type="button" className="btn btn-primary btn-sm" onClick={onSendToConcierge}>
                Send Route to Concierge
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </motion.div>
      </motion.div>

      {/* DEDICATED CLEAN SINGLE-PAGE PRINTABLE ITINERARY SHEET */}
      <div className="print-only-sheet" aria-hidden="true">
        <div className="print-sheet__header">
          <img
            src="/images/waylanka-logo.png"
            alt="WayLanka — Explore Sri Lanka"
            className="print-sheet__logo"
          />
          <div style={{ textAlign: 'right' }}>
            <div className="print-sheet__title">Sri Lanka Journey Blueprint</div>
            <div className="print-sheet__sub">
              {savedPlaces.length} Stops · {uniqueDistricts.length} Districts ·{' '}
              {uniqueProvinces.length} Provinces · Suggested ~{suggestedDays} Days
            </div>
          </div>
        </div>

        <div className="print-sheet__grid">
          <div className="print-sheet__stops">
            <h3 className="print-sheet__heading">Ordered Route Itinerary</h3>
            <ol className="print-sheet__list">
              {startNode && (
                <li className="print-sheet__item">
                  <span
                    className="print-sheet__num"
                    style={{ background: '#b5893a', color: '#ffffff' }}
                  >
                    S
                  </span>
                  <div>
                    <div className="print-sheet__place">{startNode.label}</div>
                    <div className="print-sheet__loc">Starting Point</div>
                  </div>
                </li>
              )}
              {savedPlaces.map((place, idx) => (
                <li key={`print-${place.district}-${place.name}`} className="print-sheet__item">
                  <span className="print-sheet__num">{String(idx + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="print-sheet__place">{place.name}</div>
                    <div className="print-sheet__loc">
                      {place.district} District · {place.province} · {place.category}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="print-sheet__map-col">
            <h3 className="print-sheet__heading">Full Sri Lanka Route Map</h3>
            <div className="print-sheet__map-box">
              <PrintableRouteMap savedPlaces={savedPlaces} startNode={startNode} />
            </div>
          </div>
        </div>

        <div className="print-sheet__footer">
          <span>
            WayLanka — Explore Sri Lanka · {siteConfig.email} · {siteConfig.phoneDisplay}
          </span>
          <span>Live Directions: maps.google.com</span>
        </div>
      </div>
    </>
  );
}
