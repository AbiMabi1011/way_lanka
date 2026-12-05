import { useState, useMemo } from 'react';
import {
  MapPin,
  Navigation,
  Layers,
  RotateCcw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function SriLankaMap({
  activeProvince,
  activeDistrict,
  focusedPlace,
  onSelectPlaceOnMap,
  onResetFocus,
}) {
  const [mapType, setMapType] = useState('m'); // 'm' = Road Map, 'k' = Satellite
  const [showOverview, setShowOverview] = useState(false);
  const [pinScope, setPinScope] = useState('province'); // 'province' | 'district'

  // All places in the selected province (with district metadata)
  const provincePlaces = useMemo(
    () =>
      activeProvince.districts.flatMap((d) =>
        d.places.map((p) => ({
          ...p,
          districtId: d.id,
          districtName: d.name,
        }))
      ),
    [activeProvince]
  );

  const visiblePins = useMemo(() => {
    if (pinScope === 'district') {
      return activeDistrict.places.map((p) => ({
        ...p,
        districtId: activeDistrict.id,
        districtName: activeDistrict.name,
      }));
    }
    return provincePlaces;
  }, [pinScope, activeDistrict, provincePlaces]);

  const activePinIdx = focusedPlace
    ? visiblePins.findIndex(
        (p) =>
          p.name === focusedPlace.name &&
          (!focusedPlace.districtName || p.districtName === focusedPlace.districtName)
      )
    : -1;

  const focusedDistrictName = focusedPlace?.districtName || activeDistrict.name;

  const query = showOverview
    ? 'Sri Lanka'
    : focusedPlace
    ? `${focusedPlace.name}, ${focusedDistrictName}, Sri Lanka`
    : `${activeDistrict.name} District, ${activeProvince.name}, Sri Lanka`;

  const zoom = showOverview ? 7 : focusedPlace ? 14 : 10;

  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    query
  )}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    query
  )}`;

  const openMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query
  )}`;

  const displayTitle = showOverview
    ? 'Sri Lanka · Full Island'
    : focusedPlace
    ? focusedPlace.name
    : `${activeDistrict.name} District`;

  const displaySubtitle = showOverview
    ? '9 Provinces · 25 Districts · 206 Places'
    : focusedPlace
    ? `${focusedDistrictName} District · ${activeProvince.name}`
    : `${activeProvince.name} · ${activeDistrict.coordinates}`;

  const handleSelectPin = (pin) => {
    setShowOverview(false);
    onSelectPlaceOnMap?.(pin);
  };

  const handleStepPin = (dir) => {
    if (visiblePins.length === 0) return;
    setShowOverview(false);
    const nextIdx =
      activePinIdx === -1
        ? 0
        : (activePinIdx + dir + visiblePins.length) % visiblePins.length;
    onSelectPlaceOnMap?.(visiblePins[nextIdx]);
  };

  return (
    <div className="gmap-card" aria-label="Live Interactive Google Map of Sri Lanka">
      <div className="gmap-card__header">
        <div>
          <span className="gmap-card__eyebrow">
            <MapPin size={12} aria-hidden="true" />
            Live Google Maps · {activeProvince.name}
          </span>
          <h3 className="gmap-card__title">{displayTitle}</h3>
          <span className="gmap-card__sub">{displaySubtitle}</span>
        </div>

        <div className="gmap-card__controls">
          <button
            type="button"
            className={`gmap-ctrl-btn ${mapType === 'm' ? 'gmap-ctrl-btn--active' : ''}`}
            onClick={() => setMapType('m')}
            title="Road Map View"
          >
            Map
          </button>
          <button
            type="button"
            className={`gmap-ctrl-btn ${mapType === 'k' ? 'gmap-ctrl-btn--active' : ''}`}
            onClick={() => setMapType('k')}
            title="Satellite View"
          >
            <Layers size={12} aria-hidden="true" />
            Satellite
          </button>
          <button
            type="button"
            className={`gmap-ctrl-btn ${showOverview ? 'gmap-ctrl-btn--active' : ''}`}
            onClick={() => {
              setShowOverview((prev) => !prev);
              if (focusedPlace && onResetFocus) onResetFocus();
            }}
            title="Toggle Full Sri Lanka Overview"
          >
            <RotateCcw size={12} aria-hidden="true" />
            {showOverview ? 'Province' : 'Island'}
          </button>
        </div>
      </div>

      <div className="gmap-frame-wrap">
        <iframe
          key={`${query}-${mapType}-${zoom}`}
          title={`Google Map of ${query}`}
          src={embedUrl}
          className="gmap-iframe"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {/* Interactive Place Pins for Selected Province / District */}
      <div className="gmap-pins-panel">
        <div className="gmap-pins-bar">
          <div className="gmap-pins-scope" role="tablist" aria-label="Map pin scope">
            <button
              type="button"
              role="tab"
              aria-selected={pinScope === 'province'}
              className={`gmap-scope-btn ${pinScope === 'province' ? 'gmap-scope-btn--active' : ''}`}
              onClick={() => setPinScope('province')}
            >
              All {activeProvince.name.replace(' Province', '')} ({provincePlaces.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pinScope === 'district'}
              className={`gmap-scope-btn ${pinScope === 'district' ? 'gmap-scope-btn--active' : ''}`}
              onClick={() => setPinScope('district')}
            >
              {activeDistrict.name} ({activeDistrict.places.length})
            </button>
          </div>

          <div className="gmap-pins-stepper">
            <button
              type="button"
              className="gmap-step-btn"
              aria-label="Previous place on map"
              onClick={() => handleStepPin(-1)}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="gmap-step-btn"
              aria-label="Next place on map"
              onClick={() => handleStepPin(1)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="gmap-pins-list" aria-label={`Places in ${activeProvince.name}`}>
          {visiblePins.map((pin) => {
            const isSelected =
              !showOverview &&
              focusedPlace &&
              focusedPlace.name === pin.name &&
              focusedDistrictName === pin.districtName;
            return (
              <button
                key={`${pin.districtId}-${pin.name}`}
                type="button"
                className={`gmap-pin-chip ${isSelected ? 'gmap-pin-chip--active' : ''}`}
                onClick={() => handleSelectPin(pin)}
              >
                <MapPin size={11} aria-hidden="true" />
                <span>{pin.name}</span>
                {pinScope === 'province' && (
                  <em className="gmap-pin-chip__dist">{pin.districtName}</em>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="gmap-card__footer">
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
        >
          <Navigation size={13} aria-hidden="true" />
          Get Directions
        </a>
        <a
          href={openMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm"
        >
          Open Maps
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
