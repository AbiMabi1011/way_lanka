import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Calendar,
  Compass,
  Search,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Plus,
  Check,
  X,
  CloudSun,
} from 'lucide-react';
import { sriLankaProvinces } from '../data/sriLankaAtlas';
import { SECTION_COPY } from '../data/translations';
import SriLankaMap from './SriLankaMap';
import { resolvePlaceImage } from '../utils/placeImages';
import { useDistrictWeather } from '../hooks/useDistrictWeather';
import { useAuth } from '../context/AuthContext';

const GLOBAL_CATEGORIES = [
  { id: 'all', label: 'All (By Province)', keywords: [] },
  {
    id: 'heritage',
    label: 'UNESCO & Heritage',
    keywords: ['unesco', 'heritage', 'fort', 'ancient', 'kingdom', 'archaeolog', 'colonial', 'museum'],
  },
  {
    id: 'coast',
    label: 'Beaches & Surf',
    keywords: ['beach', 'coast', 'bay', 'surf', 'cove', 'coral', 'marine', 'island', 'lagoon'],
  },
  {
    id: 'wildlife',
    label: 'Wildlife & Parks',
    keywords: ['wildlife', 'safari', 'national park', 'elephant', 'bird', 'wetland', 'rainforest', 'sanctuary'],
  },
  {
    id: 'mountains',
    label: 'Waterfalls & Peaks',
    keywords: ['waterfall', 'falls', 'peak', 'mountain', 'hike', 'trail', 'tea', 'highland', 'viewpoint'],
  },
  {
    id: 'sacred',
    label: 'Sacred Temples',
    keywords: ['temple', 'kovil', 'vihara', 'stupa', 'sacred', 'pilgrimage', 'shrine', 'bodhi'],
  },
];

export default function IslandAtlas({
  savedPlaces = [],
  onToggleSavePlace,
  externalTarget,
  language = 'EN',
  availableExtras = {},
}) {
  const copy = SECTION_COPY[language] || SECTION_COPY.EN;
  const { customPlaces } = useAuth();
  const [selectedProvinceId, setSelectedProvinceId] = useState(sriLankaProvinces[0].id);

  // Merge any Admin-added custom places cleanly into the 9 Provinces -> 25 Districts atlas
  const mergedProvinces = useMemo(() => {
    if (!customPlaces.length) return sriLankaProvinces;
    return sriLankaProvinces.map((prov) => ({
      ...prov,
      districts: prov.districts.map((dist) => {
        const extras = customPlaces.filter(
          (cp) => cp.provinceId === prov.id && cp.districtId === dist.id
        );
        return extras.length ? { ...dist, places: [...extras, ...dist.places] } : dist;
      }),
    }));
  }, [customPlaces]);
  const [selectedDistrictId, setSelectedDistrictId] = useState(
    sriLankaProvinces[0].districts[0].id
  );
  const [focusedPlace, setFocusedPlace] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [globalCategory, setGlobalCategory] = useState('all');

  if (
    externalTarget &&
    externalTarget.nonce &&
    (externalTarget.provinceId !== selectedProvinceId ||
      externalTarget.districtId !== selectedDistrictId) &&
    externalTarget._applied !== true
  ) {
    externalTarget._applied = true;
    setSelectedProvinceId(externalTarget.provinceId);
    setSelectedDistrictId(externalTarget.districtId);
    setFocusedPlace(null);
  }

  const activeProvince = useMemo(
    () => mergedProvinces.find((p) => p.id === selectedProvinceId) || mergedProvinces[0],
    [mergedProvinces, selectedProvinceId]
  );

  const activeDistrict = useMemo(
    () =>
      activeProvince.districts.find((d) => d.id === selectedDistrictId) ||
      activeProvince.districts[0],
    [activeProvince, selectedDistrictId]
  );

  const liveWeather = useDistrictWeather(activeDistrict.id, activeDistrict.coordinates);

  const globalCategoryMatches = useMemo(() => {
    if (globalCategory === 'all') return [];
    const cat = GLOBAL_CATEGORIES.find((c) => c.id === globalCategory);
    if (!cat) return [];
    const results = [];
    for (const province of sriLankaProvinces) {
      for (const district of province.districts) {
        for (const place of district.places) {
          const text = `${place.name} ${place.category} ${place.description}`.toLowerCase();
          if (cat.keywords.some((kw) => text.includes(kw))) {
            results.push({ province, district, place });
          }
        }
      }
    }
    return results;
  }, [globalCategory]);

  const allDistrictEntries = useMemo(
    () =>
      mergedProvinces.flatMap((province) =>
        province.districts.map((district) => ({
          provinceId: province.id,
          provinceName: province.name,
          district,
        }))
      ),
    [mergedProvinces]
  );

  const currentFlatIndex = allDistrictEntries.findIndex(
    (entry) => entry.district.id === activeDistrict.id
  );

  const totalPlaces = useMemo(
    () => allDistrictEntries.reduce((sum, entry) => sum + entry.district.places.length, 0),
    [allDistrictEntries]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches = [];
    for (const province of sriLankaProvinces) {
      for (const district of province.districts) {
        for (const place of district.places) {
          const haystack =
            `${province.name} ${district.name} ${place.name} ${place.category} ${place.description}`.toLowerCase();
          if (haystack.includes(q)) {
            matches.push({
              provinceId: province.id,
              provinceName: province.name,
              districtId: district.id,
              districtName: district.name,
              place,
            });
          }
        }
      }
    }
    return matches.slice(0, 12);
  }, [searchQuery]);

  const handleSelectProvinceById = (provinceId) => {
    const target = sriLankaProvinces.find((p) => p.id === provinceId);
    if (!target) return;
    setSelectedProvinceId(target.id);
    setSelectedDistrictId(target.districts[0].id);
    setFocusedPlace(null);
  };

  const handleJumpToDistrict = (provinceId, districtId) => {
    setSelectedProvinceId(provinceId);
    setSelectedDistrictId(districtId);
    setFocusedPlace(null);
    setSearchQuery('');
  };

  const handleStepDistrict = (direction) => {
    const nextIdx =
      (currentFlatIndex + direction + allDistrictEntries.length) % allDistrictEntries.length;
    const target = allDistrictEntries[nextIdx];
    setSelectedProvinceId(target.provinceId);
    setSelectedDistrictId(target.district.id);
    setFocusedPlace(null);
  };

  const handlePinOnMap = (place) => {
    setFocusedPlace(place);
    document.getElementById('atlas-live-map')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const isPlaceSaved = (placeName, districtName) =>
    savedPlaces.some((item) => item.name === placeName && item.district === districtName);

  return (
    <section id="atlas" className="section section-alt" aria-labelledby="atlas-heading">
      <div className="container">
        <div className="section-header-row">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="section-eyebrow">{copy.atlasEyebrow}</span>
            <h2 id="atlas-heading" className="section-title">
              {copy.atlasTitle}
            </h2>
            <p className="section-subtitle">
              Explore every province and district of Sri Lanka — {totalPlaces}+ real UNESCO
              landmarks, beaches, national parks, waterfalls, and sacred sites with photography,
              interactive island map navigation, and Google Maps links.
            </p>
          </motion.div>

          <div className="atlas-search-wrap">
            <Search size={16} className="atlas-search__icon" aria-hidden="true" />
            <label htmlFor="atlas-search" className="skip-link">
              Search provinces, districts, or tourist places
            </label>
            <input
              id="atlas-search"
              type="text"
              className="atlas-search__input"
              placeholder="Search Sigiriya, Jaffna, Yala, Trincomalee..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="atlas-search__clear"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Instant Search Results */}
        <AnimatePresence>
          {searchQuery.trim() && (
            <motion.div
              className="atlas-search-results"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="atlas-search-results__header">
                <span>
                  {searchResults.length > 0
                    ? `Showing ${searchResults.length} real destinations matching “${searchQuery.trim()}”`
                    : `No places found for “${searchQuery.trim()}”. Try Sigiriya, Galle, Ella, Wilpattu, or Arugam Bay.`}
                </span>
              </div>

              {searchResults.length > 0 && (
                <div className="atlas-search-results__grid">
                  {searchResults.map((item) => (
                    <button
                      key={`${item.districtId}-${item.place.name}`}
                      type="button"
                      className="atlas-search-item"
                      onClick={() => handleJumpToDistrict(item.provinceId, item.districtId)}
                    >
                      <span className="atlas-search-item__crumb">
                        {item.provinceName} · {item.districtName}
                      </span>
                      <strong className="atlas-search-item__title">{item.place.name}</strong>
                      <span className="atlas-search-item__cat">{item.place.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Island-Wide Category Filter Pills */}
        <div className="atlas-global-cats" role="tablist" aria-label="Filter all 206 places by category">
          {GLOBAL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={globalCategory === cat.id}
              className={`concierge-chip ${globalCategory === cat.id ? 'concierge-chip--active' : ''}`}
              onClick={() => setGlobalCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Global Category Filter Results (Across All 9 Provinces) */}
        <AnimatePresence>
          {globalCategory !== 'all' && (
            <motion.div
              className="atlas-search-results"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="atlas-search-results__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span>
                  Found <strong>{globalCategoryMatches.length}</strong> real Sri Lankan places across all 9 provinces
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setGlobalCategory('all')}
                >
                  Back to Province View
                </button>
              </div>

              <div className="atlas-places-grid">
                {globalCategoryMatches.slice(0, 18).map(({ province, district, place }) => {
                  const saved = isPlaceSaved(place.name, district.name);
                  const placeImg = resolvePlaceImage(place, district.coverImage, availableExtras);
                  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${place.name}, ${district.name}, Sri Lanka`
                  )}`;
                  return (
                    <article
                      key={`${district.id}-${place.name}`}
                      className="atlas-place-card atlas-place-card--visual"
                    >
                      <div className="atlas-place-card__media">
                        <img src={placeImg} alt={place.name} loading="lazy" />
                        <div className="atlas-place-card__media-overlay" aria-hidden="true" />
                        <span className="atlas-place-card__badge">
                          {district.name} · {place.category}
                        </span>
                      </div>
                      <div className="atlas-place-card__body">
                        <h5 className="atlas-place-card__title">{place.name}</h5>
                        <p className="atlas-place-card__desc">{place.description}</p>
                        <div className="atlas-place-card__actions">
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.85rem' }}>
                            <button
                              type="button"
                              className="atlas-map-link"
                              onClick={() => {
                                handleJumpToDistrict(province.id, district.id);
                                setGlobalCategory('all');
                                setFocusedPlace(place);
                              }}
                            >
                              <MapPin size={13} />
                              Locate
                            </button>
                            <a
                              href={mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="atlas-map-link"
                            >
                              Maps <ExternalLink size={11} />
                            </a>
                          </div>
                          <button
                            type="button"
                            className={`atlas-save-btn ${saved ? 'atlas-save-btn--saved' : ''}`}
                            onClick={() =>
                              onToggleSavePlace({
                                name: place.name,
                                district: district.name,
                                province: province.name,
                                category: place.category,
                              })
                            }
                          >
                            {saved ? <Check size={13} /> : <Plus size={13} />}
                            {saved ? 'Saved' : 'Add'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LEVEL 1: Live Interactive Google Map + 9 Provinces Grid */}
        <div id="atlas-live-map" className="atlas-map-layout">
          <SriLankaMap
            activeProvince={activeProvince}
            activeDistrict={activeDistrict}
            focusedPlace={focusedPlace}
            onSelectPlaceOnMap={(pin) => {
              if (pin.districtId && pin.districtId !== activeDistrict.id) {
                setSelectedDistrictId(pin.districtId);
              }
              setFocusedPlace(pin);
            }}
            onResetFocus={() => setFocusedPlace(null)}
          />

          <div>
            <div className="atlas-step">
              <div className="atlas-step__label">
                <span className="atlas-step__num">01</span>
                <span>Select a Province (All 9 Provinces)</span>
              </div>

              <div className="atlas-provinces" role="tablist" aria-label="Sri Lanka Provinces">
                {sriLankaProvinces.map((province) => {
                  const isActive = province.id === activeProvince.id;
                  return (
                    <button
                      key={province.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`atlas-province-btn ${
                        isActive ? 'atlas-province-btn--active' : ''
                      }`}
                      onClick={() => handleSelectProvinceById(province.id)}
                    >
                      <span className="atlas-province-btn__name">{province.name}</span>
                      <span className="atlas-province-btn__meta">
                        {province.districts.length} Districts · {province.capital}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* LEVEL 2: Districts inside Selected Province */}
            <div className="atlas-step" style={{ marginBottom: 0 }}>
              <div className="atlas-step__label">
                <span className="atlas-step__num">02</span>
                <span>
                  Districts of {activeProvince.name} ({activeProvince.districts.length})
                </span>
              </div>

              <div
                className="atlas-districts"
                role="tablist"
                aria-label={`Districts of ${activeProvince.name}`}
              >
                {activeProvince.districts.map((district) => {
                  const isActive = district.id === activeDistrict.id;
                  return (
                    <button
                      key={district.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`atlas-district-btn ${
                        isActive ? 'atlas-district-btn--active' : ''
                      }`}
                      onClick={() => {
                        setSelectedDistrictId(district.id);
                        setFocusedPlace(null);
                      }}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="atlas-district-pill"
                          className="atlas-district-btn__pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span className="atlas-district-btn__name">{district.name} District</span>
                      <span className="atlas-district-btn__count">
                        {district.places.length} Places
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* LEVEL 3: Dedicated District Tourist Guide with Visual Photo Cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDistrict.id}
            className="atlas-district-page"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="atlas-district-hero">
              <div className="atlas-district-hero__media" aria-hidden="true">
                <img
                  src={activeDistrict.coverImage}
                  alt={`${activeDistrict.name} District, ${activeProvince.name}, Sri Lanka`}
                  loading="lazy"
                />
                <div className="atlas-district-hero__overlay" />
              </div>

              <div className="atlas-district-hero__content">
                <nav className="atlas-breadcrumb" aria-label="Atlas Breadcrumb">
                  <span>Sri Lanka</span>
                  <ChevronRight size={13} aria-hidden="true" />
                  <span>{activeProvince.name}</span>
                  <ChevronRight size={13} aria-hidden="true" />
                  <strong>{activeDistrict.name} District</strong>
                </nav>

                <h3 className="atlas-district-hero__title">
                  {activeDistrict.name} <em>Tourist Guide</em>
                </h3>
                <p className="atlas-district-hero__summary">{activeDistrict.summary}</p>

                <div className="atlas-district-hero__meta">
                  <span>
                    <Compass size={14} aria-hidden="true" />
                    {activeDistrict.coordinates}
                  </span>
                  <span>
                    <Calendar size={14} aria-hidden="true" />
                    Best Time: {activeDistrict.bestSeason}
                  </span>
                  <span>
                    <MapPin size={14} aria-hidden="true" />
                    {activeDistrict.places.length} Real Destinations
                  </span>
                  {liveWeather && (
                    <span className="weather-live-pill">
                      <CloudSun size={14} aria-hidden="true" />
                      {liveWeather.temp}°C · {liveWeather.condition} (Live)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="atlas-places-body">
              <div className="atlas-places-header">
                <h4 className="atlas-places-heading">
                  Places to Visit in {activeDistrict.name} District
                </h4>
                <span className="atlas-places-sub">
                  District {currentFlatIndex + 1} of {allDistrictEntries.length}
                </span>
              </div>

              <div className="atlas-places-grid">
                {activeDistrict.places.map((place, idx) => {
                  const saved = isPlaceSaved(place.name, activeDistrict.name);
                  const placeImg = resolvePlaceImage(
                    place,
                    activeDistrict.coverImage,
                    availableExtras
                  );
                  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${place.name}, ${activeDistrict.name}, Sri Lanka`
                  )}`;

                  return (
                    <article key={place.name} className="atlas-place-card atlas-place-card--visual">
                      <div className="atlas-place-card__media">
                        <img
                          src={placeImg}
                          alt={`${place.name} in ${activeDistrict.name} District, Sri Lanka`}
                          loading="lazy"
                        />
                        <div className="atlas-place-card__media-overlay" aria-hidden="true" />
                        <span className="atlas-place-card__badge">{place.category}</span>
                        <span className="atlas-place-card__num-pill">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <div className="atlas-place-card__body">
                        <h5 className="atlas-place-card__title">{place.name}</h5>
                        <p className="atlas-place-card__desc">{place.description}</p>

                        <div className="atlas-place-card__actions">
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.85rem' }}>
                            <button
                              type="button"
                              className="atlas-map-link"
                              onClick={() => handlePinOnMap(place)}
                              aria-label={`Locate ${place.name} on embedded Google Map`}
                            >
                              <MapPin size={13} aria-hidden="true" />
                              Locate
                            </button>
                            <a
                              href={mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="atlas-map-link"
                              aria-label={`Open ${place.name} in Google Maps`}
                            >
                              Maps
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          </div>

                          <button
                            type="button"
                            className={`atlas-save-btn ${saved ? 'atlas-save-btn--saved' : ''}`}
                            onClick={() =>
                              onToggleSavePlace({
                                name: place.name,
                                district: activeDistrict.name,
                                province: activeProvince.name,
                                category: place.category,
                              })
                            }
                          >
                            {saved ? (
                              <>
                                <Check size={13} aria-hidden="true" />
                                Saved
                              </>
                            ) : (
                              <>
                                <Plus size={13} aria-hidden="true" />
                                Add to Trip
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="atlas-district-footer">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleStepDistrict(-1)}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  Previous District
                </button>

                <span className="atlas-district-footer__note">
                  {activeProvince.name} · {activeProvince.tagline}
                </span>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleStepDistrict(1)}
                >
                  Next District
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
