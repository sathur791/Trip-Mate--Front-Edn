import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Minus, Plus, Search, X } from 'lucide-react';
import {
  DESTINATIONS as FALLBACK_DESTINATIONS,
  PACKAGES as FALLBACK_PACKAGES,
  PACKAGE_CATEGORIES,
  attachDestinationImage,
  attachPackageImage,
} from '../data/catalog';
import useLoad from '../hooks/useLoad';
import { EmptyState } from '../components/ui';
import { money } from '../services/format';

export default function Packages() {
  const [searchParams] = useSearchParams();
  const pkgRes = useLoad('/packages');
  const destRes = useLoad('/destinations');
  const [category, setCategory] = useState(searchParams.get('category') || 'All Categories');
  const [destination, setDestination] = useState(searchParams.get('destination') || 'All');
  const [duration, setDuration] = useState('all');
  const [budget, setBudget] = useState(searchParams.get('budget') || 'all');
  const [query, setQuery] = useState('');
  const [activePkg, setActivePkg] = useState(null);
  const [pkgTravellers, setPkgTravellers] = useState(2);

  useEffect(() => {
    if (!activePkg) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActivePkg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePkg]);

  const destinations = useMemo(
    () =>
      Array.isArray(destRes.data) && destRes.data.length
        ? destRes.data.map(attachDestinationImage)
        : FALLBACK_DESTINATIONS,
    [destRes.data],
  );
  const packages = useMemo(
    () =>
      Array.isArray(pkgRes.data) && pkgRes.data.length
        ? pkgRes.data.map(attachPackageImage)
        : FALLBACK_PACKAGES,
    [pkgRes.data],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packages.filter((p) => {
      if (category !== 'All Categories' && p.category !== category) return false;
      if (destination !== 'All' && p.destination !== destination) return false;
      if (duration === 'short' && p.days > 5) return false;
      if (duration === 'medium' && (p.days < 6 || p.days > 7)) return false;
      if (duration === 'long' && p.days < 8) return false;
      if (budget === 'under-45' && p.estimatedPricePerPerson >= 45000) return false;
      if (budget === '45-80' && (p.estimatedPricePerPerson < 45000 || p.estimatedPricePerPerson > 80000))
        return false;
      if (budget === '80-plus' && p.estimatedPricePerPerson <= 80000) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [packages, category, destination, duration, budget, query]);

  const reset = () => {
    setCategory('All Categories');
    setDestination('All');
    setDuration('all');
    setBudget('all');
    setQuery('');
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Holiday packages</h1>
          <p className="page-head-sub">
            Sample trip outlines to inspire your itinerary — all prices shown are planning estimates
          </p>
        </div>
        <Link className="button btn-sunset" to="/plan">
          Build Custom Trip
        </Link>
      </div>

      <div className="pkg-filters" role="region" aria-label="Filter holiday packages">
        <div className="search-box" style={{ flex: '1 1 220px' }}>
          <Search size={16} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search packages"
            placeholder="Search packages or highlights..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={15} />
            </button>
          )}
        </div>

        <div className="pkg-select-group">
          <select
            className="sort-select"
            aria-label="Filter by destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          >
            <option value="All">All destinations</option>
            {destinations.map((d) => (
              <option key={d.slug} value={d.name}>{d.name}</option>
            ))}
          </select>

          <select
            className="sort-select"
            aria-label="Filter by duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="all">Any duration</option>
            <option value="short">4–5 days</option>
            <option value="medium">6–7 days</option>
            <option value="long">8+ days</option>
          </select>

          <select
            className="sort-select"
            aria-label="Filter by budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          >
            <option value="all">Any budget</option>
            <option value="under-45">Under ₹45,000</option>
            <option value="45-80">₹45,000 – ₹80,000</option>
            <option value="80-plus">Above ₹80,000</option>
          </select>
        </div>

        <div className="filter-pills" style={{ width: '100%' }} role="group" aria-label="Travel categories">
          {PACKAGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              className={`filter-pill ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {!visible.length ? (
        <EmptyState
          icon={Search}
          title="No packages match these filters"
          description="Try clearing a filter or build your own custom itinerary from scratch."
          action={
            <button type="button" className="btn-secondary" onClick={reset}>
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="pkg-grid">
          {visible.map((pkg) => (
            <article key={pkg.id} className="pkg-card">
              <div className="dest-photo-wrap">
                <img src={pkg.image} alt={pkg.title} className="dest-photo" loading="lazy" />
                <div className="dest-badge-row">
                  <span className="dest-region">{pkg.category}</span>
                </div>
              </div>
              <div className="pkg-body">
                <div className="pkg-meta">
                  <span>{pkg.destination}</span>
                  <span>{pkg.days} Days</span>
                </div>
                <h3>{pkg.title}</h3>
                <ul className="pkg-highlights">
                  {pkg.highlights.map((h) => (
                    <li key={h}>
                      <Check size={13} color="var(--forest)" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <div className="pkg-footer">
                  <div className="pkg-price">
                    <span>Estimated per person</span>
                    <strong>₹{money(pkg.estimatedPricePerPerson)}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => {
                      setPkgTravellers(2);
                      setActivePkg(pkg);
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activePkg && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pkg-page-modal"
          onClick={() => setActivePkg(null)}
        >
          <div className="modal pkg-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close"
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
              <h3 id="pkg-page-modal">{activePkg.title}</h3>
              <p className="muted">
                <strong>{activePkg.destination}</strong> · {activePkg.days} Days · Est.{' '}
                <strong>₹{money(activePkg.estimatedPricePerPerson)}</strong> per person
              </p>

              <div className="budget-calc-box">
                <div className="calc-stepper-row">
                  <span>Travellers</span>
                  <div className="calc-mini-stepper">
                    <button
                      type="button"
                      aria-label="Decrease travellers"
                      onClick={() => setPkgTravellers((n) => Math.max(1, n - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <strong>{pkgTravellers}</strong>
                    <button
                      type="button"
                      aria-label="Increase travellers"
                      onClick={() => setPkgTravellers((n) => Math.min(10, n + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div className="calc-stepper-row">
                  <span>Estimated group total</span>
                  <strong style={{ color: 'var(--brand)' }}>
                    ₹{money(Number(activePkg.estimatedPricePerPerson || 0) * pkgTravellers)}
                  </strong>
                </div>
              </div>

              <ul className="pkg-modal-list">
                {activePkg.highlights.map((h) => (
                  <li key={h}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="modal-actions">
                <Link
                  className="btn btn-secondary"
                  to={`/destinations/${activePkg.destinationSlug}`}
                  onClick={() => setActivePkg(null)}
                >
                  Destination guide
                </Link>
                <Link
                  className="btn btn-sunset"
                  to={`/plan?destination=${encodeURIComponent(activePkg.destination)}&budget=${
                    Number(activePkg.estimatedPricePerPerson || 0) * pkgTravellers
                  }&travelers=${pkgTravellers}`}
                  onClick={() => setActivePkg(null)}
                >
                  Customize in Trip Planner <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
