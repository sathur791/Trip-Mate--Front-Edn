import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Search, X } from 'lucide-react';
import { DESTINATIONS as FALLBACK_DESTINATIONS, attachDestinationImage } from '../data/catalog';
import useLoad from '../hooks/useLoad';
import { useAuth } from '../context/Auth';
import { DestinationCard, EmptyState } from '../components/ui';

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
  const [sortBy, setSortBy] = useState('featured');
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
    const list = destinations.filter((d) => {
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
    if (sortBy === 'budget-asc') {
      return [...list].sort((a, b) => (a.estimatedBudget || 0) - (b.estimatedBudget || 0));
    }
    if (sortBy === 'budget-desc') {
      return [...list].sort((a, b) => (b.estimatedBudget || 0) - (a.estimatedBudget || 0));
    }
    return list;
  }, [destinations, query, region, savedOnly, savedDestinations, sortBy]);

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

        <select
          className="sort-select"
          aria-label="Sort destinations"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="featured">Sort: Featured</option>
          <option value="budget-asc">Budget: Low to High</option>
          <option value="budget-desc">Budget: High to Low</option>
        </select>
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
                setSortBy('featured');
                setSavedOnly(false);
              }}
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="editorial-dest-grid">
          {visible.map((dest) => (
            <DestinationCard key={dest.slug} dest={dest} />
          ))}
        </div>
      )}
    </>
  );
}
