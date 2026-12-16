import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Heart, Search, X } from 'lucide-react';
import { DESTINATIONS as FALLBACK_DESTINATIONS, attachDestinationImage } from '../data/catalog';
import useLoad from '../hooks/useLoad';
import { useAuth } from '../context/Auth';
import { EmptyState, SaveDestinationButton } from '../components/ui';

export default function Destinations() {
  const [searchParams] = useSearchParams();
  const { user, savedDestinations } = useAuth();
  const destRes = useLoad('/destinations');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const styleLabel = searchParams.get('style') || '';
  const startDate = searchParams.get('startDate') || '';
  const endDate = searchParams.get('endDate') || '';
  const travelers = searchParams.get('travelers') || searchParams.get('travellers') || '';
  const [region, setRegion] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const destinations = useMemo(
    () =>
      Array.isArray(destRes.data) && destRes.data.length
        ? destRes.data.map(attachDestinationImage)
        : FALLBACK_DESTINATIONS,
    [destRes.data],
  );

  const regions = useMemo(
    () => ['All', ...Array.from(new Set(destinations.map((d) => d.region)))],
    [destinations],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      if (region !== 'All' && d.region !== region) return false;
      if (savedOnly && !savedDestinations.includes(d.slug)) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q) ||
        d.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [destinations, query, region, savedOnly, savedDestinations]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Explore destinations</h1>
          <p className="page-head-sub">
            Discover curated places, best travel seasons, and estimated starting budgets
          </p>
        </div>
        <Link className="button btn-sunset" to="/plan">
          Plan Your Trip
        </Link>
      </div>

      {styleLabel && (
        <div className="editing-banner" style={{ marginBottom: 16 }}>
          <span>Showing destinations for travel style: <strong>{styleLabel}</strong></span>
        </div>
      )}

      {(startDate || endDate || travelers) && (
        <div className="editing-banner" style={{ marginBottom: 16 }}>
          <span>
            Planning for {travelers || 2} {Number(travelers) === 1 ? 'traveller' : 'travellers'}
            {startDate ? ` · ${startDate}` : ''}
            {endDate ? ` to ${endDate}` : ''}
          </span>
          <Link
            className="button btn-sunset btn-sm"
            to={`/trips/new?${new URLSearchParams({
              ...(query.trim() ? { destination: query.trim() } : {}),
              ...(startDate ? { startDate } : {}),
              ...(endDate ? { endDate } : {}),
              ...(travelers ? { travelers } : {}),
            }).toString()}`}
          >
            Create Trip Now
          </Link>
        </div>
      )}

      <div className="toolbar" role="region" aria-label="Filter destinations">
        <div className="search-box">
          <Search size={16} className="search-box-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search destinations"
            placeholder="Search Bali, beaches, Switzerland..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => setQuery('')}
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by region">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={region === r}
              className={`filter-pill ${region === r ? 'is-active' : ''}`}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>

        {user && (
          <button
            type="button"
            aria-pressed={savedOnly}
            className={`filter-pill ${savedOnly ? 'is-active' : ''}`}
            onClick={() => setSavedOnly((v) => !v)}
          >
            <Heart size={13} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
            Saved ({savedDestinations.length})
          </button>
        )}
      </div>

      {!visible.length ? (
        <EmptyState
          icon={Search}
          title="No destinations match"
          description="Try another search keyword or reset your region filter."
          action={
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuery('');
                setRegion('All');
                setSavedOnly(false);
              }}
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="dest-grid">
          {visible.map((dest) => (
            <Link key={dest.slug} className="dest-card" to={`/destinations/${dest.slug}`}>
              <div className="dest-photo-wrap">
                <img src={dest.image} alt={dest.alt} className="dest-photo" loading="lazy" />
                <div className="dest-badge-row">
                  <span className="dest-region">{dest.popularity || dest.region}</span>
                  <SaveDestinationButton slug={dest.slug} name={dest.name} />
                </div>
              </div>
              <div className="dest-body">
                <div className="dest-title-row">
                  <h3>{dest.name}</h3>
                  <span className="dest-country">{dest.country}</span>
                </div>
                <p>{dest.shortDescription}</p>
                <div className="dest-footer-row">
                  <span className="dest-budget">{dest.budgetLabel}</span>
                  <span className="dest-cta">
                    Explore <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
