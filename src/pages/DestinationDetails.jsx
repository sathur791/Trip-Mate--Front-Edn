import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Lightbulb,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import {
  PACKAGES,
  attachDestinationImage,
  attachPackageImage,
  getDestinationBySlug,
} from '../data/catalog';
import useLoad from '../hooks/useLoad';
import { EmptyState, SaveDestinationButton, Wait } from '../components/ui';
import { money } from '../services/format';

function parseDefaultDays(durationStr) {
  const match = String(durationStr || '').match(/\d+/);
  return match ? Math.max(2, Math.min(14, Number(match[0]))) : 5;
}

export default function DestinationDetails() {
  const { slug } = useParams();
  const { data: remoteDest, error, reload } = useLoad(`/destinations/${slug}`);
  const [activePkg, setActivePkg] = useState(null);
  const [travellers, setTravellers] = useState(2);
  const [days, setDays] = useState(5);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [activePin, setActivePin] = useState(0);

  const fallbackDest = useMemo(() => getDestinationBySlug(slug), [slug]);

  const dest = useMemo(() => {
    const validRemote = remoteDest && typeof remoteDest === 'object' ? remoteDest : null;
    const remoteObj =
      validRemote?.destination || (validRemote?.slug ? validRemote : null);
    const raw = remoteObj
      ? { ...fallbackDest, ...remoteObj }
      : fallbackDest;
    return raw ? attachDestinationImage(raw) : null;
  }, [remoteDest, fallbackDest]);

  useEffect(() => {
    if (dest) {
      setDays(parseDefaultDays(dest.recommendedDuration));
      setTravellers(2);
      setSelectedActivities([]);
      setActivePin(0);
    }
  }, [dest]);

  useEffect(() => {
    if (!activePkg) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActivePkg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePkg]);

  const relatedPackages = useMemo(() => {
    if (!dest) return [];
    const remotePkgs = Array.isArray(remoteDest?.packages) ? remoteDest.packages : null;
    if (remotePkgs?.length) {
      return remotePkgs.map(attachPackageImage);
    }
    const list = PACKAGES.filter(
      (p) =>
        p.destinationSlug === dest.slug ||
        p.destination.toLowerCase() === dest.name.toLowerCase()
    );
    return (list.length ? list : PACKAGES.slice(0, 3)).map(attachPackageImage);
  }, [dest, remoteDest]);

  if (!dest && !error) {
    return (
      <div className="airbnb-detail-wrap">
        <Wait cards={2} />
      </div>
    );
  }

  if (!dest) {
    return (
      <div className="airbnb-detail-wrap">
        <EmptyState
          icon={MapPin}
          title="Destination not found"
          description="We couldn't find details for this destination."
          action={
            <div className="row" style={{ gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={reload}>
                Retry
              </button>
              <Link to="/destinations" className="btn btn-sunset">
                Browse destinations
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const baseDuration = parseDefaultDays(dest.recommendedDuration);
  const baseTotal = Number(dest.estimatedBudget || 60000);
  const perPersonPerDay = baseTotal / 2 / baseDuration;
  const activityExtra = selectedActivities.length * 1500 * travellers;
  const liveTotalEstimate = Math.round(
    (perPersonPerDay * travellers * days + activityExtra) / 100
  ) * 100;
  const perPersonEstimate = Math.round(liveTotalEstimate / travellers);

  const toggleActivity = (item) => {
    setSelectedActivities((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  return (
    <div className="airbnb-detail-wrap">
      <div style={{ marginBottom: 14 }}>
        <Link to="/destinations" className="btn-ghost btn-sm">
          <ArrowLeft size={15} /> All destinations
        </Link>
      </div>

      {/* Airbnb-style listing title bar */}
      <div className="airbnb-detail-top">
        <div>
          <span className="detail-kicker">
            <MapPin size={13} />
            {dest.region} · {dest.popularity || 'Popular destination'}
          </span>
          <h1>
            {dest.name}, {dest.country}
          </h1>
        </div>
        <SaveDestinationButton slug={dest.slug} name={dest.name} variant="button" />
      </div>

      {/* Large rounded listing hero photo */}
      <img
        src={dest.image}
        alt={dest.alt || `${dest.name}, ${dest.country}`}
        className="airbnb-detail-photo"
      />

      {/* 2-column listing layout: overview + interactive calculator sticky card */}
      <div className="airbnb-listing-grid">
        <div>
          <section className="airbnb-listing-section" style={{ paddingTop: 0 }}>
            <h2>About {dest.name}</h2>
            <p className="lead" style={{ color: 'var(--ink-soft)', marginTop: 8 }}>
              {dest.overview || dest.shortDescription}
            </p>
          </section>

          {!!dest.attractions?.length && (
            <section className="airbnb-listing-section">
              <h2>Top attractions to explore</h2>
              <p className="muted" style={{ fontSize: '0.86rem', marginTop: 4 }}>
                Select a spot pin to inspect highlights and start planning around it.
              </p>
              <div className="pin-chips" role="tablist" aria-label="Attraction pins">
                {dest.attractions.map((place, idx) => (
                  <button
                    key={place}
                    type="button"
                    role="tab"
                    aria-selected={activePin === idx}
                    className={`pin-chip${activePin === idx ? ' is-active' : ''}`}
                    onClick={() => setActivePin(idx)}
                  >
                    <span className="pin-num">{idx + 1}</span>
                    <span>{place}</span>
                  </button>
                ))}
              </div>
              {dest.attractions[activePin] && (
                <div className="pin-spotlight">
                  <div>
                    <strong style={{ color: 'var(--ocean-deep)', display: 'block' }}>
                      Stop #{activePin + 1}: {dest.attractions[activePin]}
                    </strong>
                    <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      Recommended highlight in {dest.name}, {dest.country} · Best season: {dest.bestTime}
                    </span>
                  </div>
                  <Link
                    to={`/plan?destination=${encodeURIComponent(dest.name)}&budget=${liveTotalEstimate}&travelers=${travellers}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Build trip with stop <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </section>
          )}

          {!!dest.activities?.length && (
            <section className="airbnb-listing-section">
              <div className="section-head" style={{ margin: 0 }}>
                <div>
                  <h2>Signature experiences</h2>
                  <p className="muted" style={{ fontSize: '0.86rem' }}>
                    Tap experiences below to include them in your live trip estimate.
                  </p>
                </div>
                {!!selectedActivities.length && (
                  <span className="dest-count-pill">
                    {selectedActivities.length} selected
                  </span>
                )}
              </div>
              <ul className="icon-list" style={{ marginTop: 12 }}>
                {dest.activities.map((item) => {
                  const picked = selectedActivities.includes(item);
                  return (
                    <li
                      key={item}
                      role="button"
                      tabIndex={0}
                      aria-pressed={picked}
                      onClick={() => toggleActivity(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleActivity(item);
                        }
                      }}
                      style={{
                        cursor: 'pointer',
                        border: picked ? '1.5px solid var(--brand)' : '1px solid transparent',
                        background: picked ? 'var(--brand-soft)' : 'var(--bg-sand)',
                        transition: 'all 0.16s ease',
                      }}
                    >
                      {picked ? (
                        <CheckCircle2 size={17} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                      ) : (
                        <Compass size={17} style={{ color: 'var(--teal-bright)', flexShrink: 0 }} />
                      )}
                      <span style={{ flex: 1, fontWeight: picked ? 600 : 400 }}>{item}</span>
                      <span className="muted" style={{ fontSize: '0.75rem' }}>
                        {picked ? 'Added' : '+ Add'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {!!dest.tips?.length && (
            <section className="airbnb-listing-section">
              <h2>Good to know before you go</h2>
              <ul className="icon-list" style={{ marginTop: 12 }}>
                {dest.tips.map((tip) => (
                  <li key={tip}>
                    <Lightbulb size={16} style={{ color: '#D97706', flexShrink: 0 }} />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Interactive sticky Airbnb reservation & live budget estimator card */}
        <aside aria-label="Interactive trip estimator">
          <div className="airbnb-sticky-card">
            <div className="airbnb-sticky-price">
              <strong>₹{money(perPersonEstimate)}</strong>
              <span>est. per person</span>
            </div>

            <div className="budget-calc-box">
              <div className="calc-stepper-row">
                <span>Travellers</span>
                <div className="calc-mini-stepper">
                  <button
                    type="button"
                    aria-label="Decrease travellers"
                    onClick={() => setTravellers((n) => Math.max(1, n - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <strong>{travellers}</strong>
                  <button
                    type="button"
                    aria-label="Increase travellers"
                    onClick={() => setTravellers((n) => Math.min(12, n + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="calc-stepper-row">
                <span>Trip duration</span>
                <div className="calc-mini-stepper">
                  <button
                    type="button"
                    aria-label="Decrease days"
                    onClick={() => setDays((d) => Math.max(2, d - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <strong>{days}d</strong>
                  <button
                    type="button"
                    aria-label="Increase days"
                    onClick={() => setDays((d) => Math.min(21, d + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="calc-breakdown">
                <div>
                  <span>Stay (~50%)</span>
                  <strong>₹{money(Math.round(liveTotalEstimate * 0.5))}</strong>
                </div>
                <div>
                  <span>Food (~25%)</span>
                  <strong>₹{money(Math.round(liveTotalEstimate * 0.25))}</strong>
                </div>
                <div>
                  <span>Fun (~25%)</span>
                  <strong>₹{money(Math.round(liveTotalEstimate * 0.25))}</strong>
                </div>
              </div>
            </div>

            <div className="airbnb-fact-table">
              <div className="airbnb-fact-row">
                <span>
                  <Calendar size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                  Best time
                </span>
                <strong>{dest.bestTime}</strong>
              </div>
              <div className="airbnb-fact-row">
                <span>
                  <Clock size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                  Recommended stay
                </span>
                <strong>{dest.recommendedDuration}</strong>
              </div>
              <div className="airbnb-fact-row">
                <span>
                  <Wallet size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                  Total for {travellers} {travellers === 1 ? 'traveller' : 'travellers'} · {days} days
                </span>
                <strong style={{ color: 'var(--brand)', fontSize: '1.05rem' }}>
                  ₹{money(liveTotalEstimate)}
                </strong>
              </div>
            </div>

            <Link
              to={`/plan?destination=${encodeURIComponent(dest.name)}&budget=${liveTotalEstimate}&travelers=${travellers}`}
              className="btn btn-sunset"
              style={{ width: '100%' }}
            >
              Plan a Trip to {dest.name} <ArrowRight size={16} />
            </Link>

            <Link
              to={`/trips/new?destination=${encodeURIComponent(dest.name)}&budget=${liveTotalEstimate}&travelers=${travellers}`}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              <Sparkles size={15} /> Quick Create Trip
            </Link>
          </div>
        </aside>
      </div>

      {/* Related holiday ideas */}
      {!!relatedPackages.length && (
        <section style={{ marginTop: 48 }}>
          <div className="section-head">
            <div>
              <h2>Holiday ideas featuring {dest.name}</h2>
              <p className="muted">
                Estimated sample itineraries to inspire your personalized plan.
              </p>
            </div>
          </div>

          <div className="pkg-grid">
            {relatedPackages.map((pkg) => (
              <article key={pkg.id || pkg.slug} className="pkg-card">
                <div className="pkg-photo-wrap">
                  <img src={pkg.image} alt={pkg.title} loading="lazy" />
                  <span className="pkg-cat-pill">{pkg.category}</span>
                </div>
                <div className="pkg-body">
                  <h3>{pkg.title}</h3>
                  <p className="pkg-meta">
                    <MapPin size={14} /> {pkg.destination} · {pkg.days} days
                  </p>
                  <div className="pkg-highlights">
                    {(pkg.highlights || []).slice(0, 2).map((h) => (
                      <span key={h} className="tag">
                        {h}
                      </span>
                    ))}
                  </div>
                  <div className="pkg-footer">
                    <span className="pkg-price">
                      Est. <strong>₹{money(pkg.estimatedPricePerPerson)}</strong> / person
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActivePkg(pkg)}
                    >
                      View details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activePkg && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-pkg-title"
          onClick={() => setActivePkg(null)}
        >
          <div className="modal pkg-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close modal"
              onClick={() => setActivePkg(null)}
            >
              <X size={18} />
            </button>
            <img
              src={activePkg.image}
              alt={activePkg.title}
              className="pkg-modal-photo"
            />
            <div className="pkg-modal-body">
              <span className="pkg-cat-pill-inline">{activePkg.category}</span>
              <h3 id="detail-pkg-title">{activePkg.title}</h3>
              <p className="muted">
                {activePkg.destination} · {activePkg.days} days · Est.{' '}
                <strong>₹{money(activePkg.estimatedPricePerPerson)}</strong> per person
              </p>
              <ul className="pkg-modal-list">
                {(activePkg.highlights || []).map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} /> {item}
                  </li>
                ))}
              </ul>
              <div className="modal-actions">
                <Link
                  to={`/plan?destination=${encodeURIComponent(activePkg.destination)}&budget=${
                    Number(activePkg.estimatedPricePerPerson || 0) * 2
                  }`}
                  className="btn btn-sunset"
                  onClick={() => setActivePkg(null)}
                >
                  Customize in Trip Planner <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
