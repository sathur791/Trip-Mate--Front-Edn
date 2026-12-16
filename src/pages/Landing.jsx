import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  Landmark,
  MapPin,
  Minus,
  Mountain,
  PieChart,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  Users,
  Wallet,
  Waves,
  X,
} from 'lucide-react';
import {
  DESTINATIONS,
  DEMO_REVIEWS,
  HERO_PHOTO,
  PACKAGES,
  PACKAGE_CATEGORIES,
  attachDestinationImage,
  attachPackageImage,
} from '../data/catalog';
import useLoad from '../hooks/useLoad';
import { EmptyState, SaveDestinationButton } from '../components/ui';
import { money, today } from '../services/format';

const CATEGORY_TABS = [
  { id: 'All', label: 'Explore all', icon: Compass, color: '#FF385C', bg: '#FFF0F3' },
  { id: 'Adventure', label: 'Adventure', icon: Compass, color: '#F97316', bg: '#FFEDD5' },
  { id: 'Beach Escapes', label: 'Beach', icon: Waves, color: '#00A699', bg: '#E6FAF8' },
  { id: 'Mountain Getaways', label: 'Mountains', icon: Mountain, color: '#0284C7', bg: '#E0F2FE' },
  { id: 'Cultural Trips', label: 'Cultural', icon: Landmark, color: '#7C3AED', bg: '#EDE9FE' },
  { id: 'Romantic Getaways', label: 'Romantic', icon: Heart, color: '#EC4899', bg: '#FCE7F3' },
  { id: 'Budget Travel', label: 'Budget', icon: Wallet, color: '#10B981', bg: '#D1FAE5' },
  { id: 'Family Trips', label: 'Family', icon: Users, color: '#4F46E5', bg: '#E0E7FF' },
];

const BUDGET_FILTERS = [
  { id: 'all', label: 'Any budget' },
  { id: 'under50', label: 'Under ₹50,000' },
  { id: 'mid', label: '₹50,000 – ₹1,00,000' },
  { id: 'luxury', label: 'Luxury ₹1,00,000+' },
];

const WHY_ITEMS = [
  {
    icon: Compass,
    title: 'Personalized Trip Planning',
    text: 'Build multi-day plans tailored to your destination, dates, travellers, and budget.',
  },
  {
    icon: Route,
    title: 'Day-wise Itineraries',
    text: 'Organize activities with locations, timings, and estimated costs day by day.',
  },
  {
    icon: Wallet,
    title: 'Smart Expense Tracking',
    text: 'Log real travel expenses by category and compare estimated vs actual spend.',
  },
  {
    icon: PieChart,
    title: 'Clear Budget Analytics',
    text: 'Visualize spending breakdowns and remaining funds with interactive Recharts graphs.',
  },
  {
    icon: ShieldCheck,
    title: 'Saved Favourites & Sync',
    text: 'Bookmark dream destinations and access every trip safely from your account.',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { data: remoteDestinations } = useLoad('/destinations');
  const { data: remotePackages } = useLoad('/packages');

  const [activeCategory, setActiveCategory] = useState('All');
  const [budgetBand, setBudgetBand] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [pkgCategory, setPkgCategory] = useState('All');
  const [activePkg, setActivePkg] = useState(null);
  const [pkgTravellers, setPkgTravellers] = useState(2);
  const [surpriseDest, setSurpriseDest] = useState(null);

  const [searchForm, setSearchForm] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    travellers: '2',
  });

  const destinations = useMemo(() => {
    const base =
      Array.isArray(remoteDestinations) && remoteDestinations.length
        ? remoteDestinations
        : DESTINATIONS;
    return base.map(attachDestinationImage);
  }, [remoteDestinations]);

  const packages = useMemo(() => {
    const base =
      Array.isArray(remotePackages) && remotePackages.length
        ? remotePackages
        : PACKAGES;
    return base.map(attachPackageImage);
  }, [remotePackages]);

  const filteredDestinations = useMemo(() => {
    const q = searchForm.destination.trim().toLowerCase();
    const key = activeCategory.toLowerCase();

    const list = destinations.filter((d) => {
      if (q) {
        const hay = `${d.name} ${d.country} ${d.region} ${d.shortDescription || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (activeCategory !== 'All') {
        const cats = (d.categories || []).map((c) => c.toLowerCase());
        const hay = `${d.shortDescription || ''} ${d.overview || ''}`.toLowerCase();
        const catMatch =
          cats.some((c) => c.includes(key) || key.includes(c)) ||
          (key.includes('family') && hay.includes('family')) ||
          (key.includes('budget') && (d.estimatedBudget || 0) <= 65000);
        if (!catMatch) return false;
      }

      const est = Number(d.estimatedBudget || 0);
      if (budgetBand === 'under50' && est >= 50000) return false;
      if (budgetBand === 'mid' && (est < 50000 || est > 100000)) return false;
      if (budgetBand === 'luxury' && est <= 100000) return false;

      return true;
    });

    if (sortBy === 'budget-asc') {
      return [...list].sort((a, b) => (a.estimatedBudget || 0) - (b.estimatedBudget || 0));
    }
    if (sortBy === 'budget-desc') {
      return [...list].sort((a, b) => (b.estimatedBudget || 0) - (a.estimatedBudget || 0));
    }
    return list;
  }, [destinations, searchForm.destination, activeCategory, budgetBand, sortBy]);

  const filteredPackages = useMemo(() => {
    const list =
      pkgCategory === 'All'
        ? packages
        : packages.filter((p) => p.category === pkgCategory);
    return list.slice(0, 6);
  }, [packages, pkgCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.destination.trim()) {
      params.set('q', searchForm.destination.trim());
    }
    if (searchForm.startDate) params.set('startDate', searchForm.startDate);
    if (searchForm.endDate) params.set('endDate', searchForm.endDate);
    if (searchForm.travellers) params.set('travelers', searchForm.travellers);
    const qs = params.toString();
    navigate(qs ? `/destinations?${qs}` : '/destinations');
  };

  const handleSurpriseMe = () => {
    const basePool = filteredDestinations.length ? filteredDestinations : destinations;
    if (!basePool.length) return;
    const pool =
      surpriseDest && basePool.length > 1
        ? basePool.filter((d) => d.slug !== surpriseDest.slug)
        : basePool;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSurpriseDest(pick);
  };

  const resetFilters = () => {
    setActiveCategory('All');
    setBudgetBand('all');
    setSortBy('featured');
    setSearchForm((s) => ({ ...s, destination: '' }));
  };

  return (
    <main id="main-content">
      {/* Vibrant Airbnb-style search header + interactive category strip */}
      <section className="airbnb-search-section">
        <div className="airbnb-search-wrap">
          <h1 className="airbnb-hero-title">
            Your Journey. Your Story.{' '}
            <span className="airbnb-hero-accent">Your TripMate.</span>
          </h1>
          <p className="airbnb-hero-sub">
            Filter destinations live below, customize trip costs, and build day-wise itineraries in seconds.
          </p>

          <form
            className="airbnb-search-pill"
            onSubmit={handleSearchSubmit}
            aria-label="Search destinations"
          >
            <div className="pill-field">
              <label htmlFor="landing-where">Where</label>
              <input
                id="landing-where"
                type="text"
                placeholder="Type Bali, Paris, Kyoto..."
                value={searchForm.destination}
                onChange={(e) =>
                  setSearchForm((s) => ({ ...s, destination: e.target.value }))
                }
              />
              {searchForm.destination && (
                <button
                  type="button"
                  className="pill-clear-btn"
                  aria-label="Clear destination filter"
                  onClick={() => setSearchForm((s) => ({ ...s, destination: '' }))}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="pill-field">
              <label htmlFor="landing-start">Check in</label>
              <input
                id="landing-start"
                type="date"
                min={today()}
                value={searchForm.startDate}
                onChange={(e) =>
                  setSearchForm((s) => ({
                    ...s,
                    startDate: e.target.value,
                    endDate:
                      s.endDate && e.target.value && s.endDate < e.target.value
                        ? e.target.value
                        : s.endDate,
                  }))
                }
              />
            </div>

            <div className="pill-field">
              <label htmlFor="landing-end">Check out</label>
              <input
                id="landing-end"
                type="date"
                min={searchForm.startDate || today()}
                value={searchForm.endDate}
                onChange={(e) =>
                  setSearchForm((s) => ({ ...s, endDate: e.target.value }))
                }
              />
            </div>

            <div className="pill-field">
              <label htmlFor="landing-travellers">Who</label>
              <select
                id="landing-travellers"
                value={searchForm.travellers}
                onChange={(e) =>
                  setSearchForm((s) => ({ ...s, travellers: e.target.value }))
                }
              >
                <option value="1">1 traveller</option>
                <option value="2">2 travellers</option>
                <option value="3">3 travellers</option>
                <option value="4">4 travellers</option>
                <option value="6">6+ travellers</option>
              </select>
            </div>

            <button
              type="submit"
              className="pill-search-btn"
              aria-label="Search destinations"
            >
              <Search size={18} />
              <span>Search</span>
            </button>
          </form>
        </div>

        {/* Colorful horizontal category icon strip */}
        <div className="cat-strip" role="tablist" aria-label="Travel styles">
          {CATEGORY_TABS.map(({ id, label, icon: Icon, color, bg }) => {
            const active = activeCategory === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`cat-tab${active ? ' is-active' : ''}`}
                style={{ '--tab-color': color, '--tab-bg': bg }}
                onClick={() => setActiveCategory(id)}
              >
                <span className="cat-tab-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Destinations — live filterable colorful photo-first grid */}
      <section className="airbnb-container">
        <div className="section-head">
          <div>
            <h2>
              {activeCategory === 'All'
                ? 'Explore popular destinations'
                : `${activeCategory} destinations`}
            </h2>
            <p className="muted">
              Click any category, budget chip, or destination to customize your journey.
            </p>
          </div>
          <span className="dest-count-pill">
            <Sparkles size={13} />
            Showing {filteredDestinations.length} of {destinations.length} places
          </span>
        </div>

        <div className="quick-filters-bar" role="region" aria-label="Quick destination filters">
          <div className="filter-pills">
            {BUDGET_FILTERS.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`pill-btn${budgetBand === b.id ? ' is-active' : ''}`}
                onClick={() => setBudgetBand(b.id)}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="quick-controls-right">
            <select
              aria-label="Sort destinations"
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Sort: Featured</option>
              <option value="budget-asc">Budget: Low to High</option>
              <option value="budget-desc">Budget: High to Low</option>
            </select>

            <button
              type="button"
              className="btn-surprise"
              onClick={handleSurpriseMe}
            >
              <Shuffle size={14} /> Surprise me
            </button>
          </div>
        </div>

        {!filteredDestinations.length ? (
          <EmptyState
            icon={Compass}
            title="No destinations match those filters"
            description="Try widening your budget range or clearing your search query."
            action={
              <button type="button" className="btn btn-sunset" onClick={resetFilters}>
                Show all destinations
              </button>
            }
          />
        ) : (
          <div className="dest-grid">
            {filteredDestinations.map((dest) => (
              <article key={dest.slug} className="dest-card">
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="dest-photo-wrap"
                  aria-label={`Explore ${dest.name}, ${dest.country}`}
                >
                  <img
                    src={dest.image}
                    alt={dest.alt || `${dest.name}, ${dest.country}`}
                    className="dest-photo"
                    loading="lazy"
                  />
                  <div className="dest-badge-row">
                    <span className="dest-region">
                      {dest.popularity || dest.region}
                    </span>
                    <span
                      onClick={(e) => e.preventDefault()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <SaveDestinationButton slug={dest.slug} name={dest.name} />
                    </span>
                  </div>
                </Link>

                <Link to={`/destinations/${dest.slug}`} className="dest-body">
                  <div className="dest-title-row">
                    <h3>
                      {dest.name}, {dest.country}
                    </h3>
                    <span className="dest-rating-inline">
                      <Clock size={12} />
                      <span>{dest.recommendedDuration}</span>
                    </span>
                  </div>
                  <p>{dest.shortDescription}</p>
                  <div className="dest-footer-row">
                    <span className="dest-budget">
                      <strong>₹{money(dest.estimatedBudget)}</strong> est. total
                    </span>
                    <span className="dest-cta">Explore →</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}

        {/* Vibrant editorial feature banner */}
        <div className="airbnb-feature-banner">
          <img
            src={HERO_PHOTO}
            alt="Mountain sunrise overlooking calm valley water"
          />
          <div className="airbnb-feature-scrim" aria-hidden="true" />
          <div className="airbnb-feature-copy">
            <span className="eyebrow">
              <Sparkles size={14} /> Interactive Trip Builder
            </span>
            <h2>Plan your next adventure in minutes</h2>
            <p>
              Pick dates, select travel preferences, build a day-by-day route, and keep every rupee organized.
            </p>
            <div className="hero-actions">
              <Link to="/plan" className="btn btn-sunset">
                Start Planning <ArrowRight size={16} />
              </Link>
              <Link to="/trips/new" className="btn hero-btn-primary">
                Create Custom Trip
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Holiday Ideas */}
      <section className="airbnb-container" aria-labelledby="packages-heading">
        <div className="section-head">
          <div>
            <h2 id="packages-heading">Curated holiday ideas</h2>
            <p className="muted">
              Sample itineraries with estimated budgets you can customize interactively.
            </p>
          </div>
          <Link to="/packages" className="btn-ghost btn-sm">
            Explore all ideas <ArrowRight size={15} />
          </Link>
        </div>

        <div className="filter-pills" style={{ marginBottom: 22 }}>
          {['All', ...PACKAGE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-btn${pkgCategory === cat ? ' is-active' : ''}`}
              onClick={() => setPkgCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="pkg-grid">
          {filteredPackages.map((pkg) => (
            <article key={pkg.id || pkg.slug} className="pkg-card">
              <div className="pkg-photo-wrap">
                <img
                  src={pkg.image}
                  alt={`${pkg.title} in ${pkg.destination}`}
                  loading="lazy"
                />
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
                    onClick={() => {
                      setPkgTravellers(2);
                      setActivePkg(pkg);
                    }}
                  >
                    Quick view
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why Choose TripMate */}
      <section
        id="about-us"
        className="airbnb-section-sand"
        aria-labelledby="why-heading"
      >
        <div className="airbnb-container">
          <div className="section-head">
            <div>
              <h2 id="why-heading">Why travellers plan with TripMate</h2>
              <p className="muted">
                Designed around clarity, real budgets, and effortless day-by-day planning.
              </p>
            </div>
          </div>

          <div className="why-grid">
            {WHY_ITEMS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="why-card">
                <div className="why-icon">
                  <Icon size={21} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Traveller Testimonials (clearly marked Sample Demo Content) */}
      <section className="airbnb-container" aria-labelledby="reviews-heading">
        <div className="section-head">
          <div>
            <h2 id="reviews-heading">Stories from our community</h2>
            <p className="muted">
              Sample traveller stories showcasing how TripMate brings plans together.
            </p>
          </div>
          <span className="demo-badge">Sample Demo Reviews</span>
        </div>

        <div className="reviews-grid">
          {DEMO_REVIEWS.map((rev) => (
            <article key={rev.id} className="review-card">
              <div className="review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} size={15} fill="currentColor" />
                ))}
              </div>
              <p className="review-quote">“{rev.review || rev.quote}”</p>
              <div className="review-author">
                <span
                  className="review-avatar"
                  style={rev.accent ? { background: rev.accent } : undefined}
                >
                  {rev.initials || rev.avatar}
                </span>
                <div>
                  <strong>{rev.name}</strong>
                  <span>{rev.destination}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Surprise Me Destination Modal */}
      {surpriseDest && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="surprise-modal-title"
          onClick={() => setSurpriseDest(null)}
        >
          <div className="modal pkg-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close surprise destination"
              onClick={() => setSurpriseDest(null)}
            >
              <X size={18} />
            </button>
            <img
              src={surpriseDest.image}
              alt={surpriseDest.alt || `${surpriseDest.name}, ${surpriseDest.country}`}
              className="pkg-modal-photo"
            />
            <div className="pkg-modal-body">
              <span className="pkg-cat-pill-inline">
                <Sparkles size={12} style={{ marginRight: 5 }} />
                Surprise Pick · {surpriseDest.region}
              </span>
              <h3 id="surprise-modal-title">
                {surpriseDest.name}, {surpriseDest.country}
              </h3>
              <p className="muted" style={{ fontSize: '0.92rem' }}>
                {surpriseDest.shortDescription}
              </p>

              <div className="budget-calc-box">
                <div className="calc-stepper-row">
                  <span>Ideal duration</span>
                  <strong>{surpriseDest.recommendedDuration}</strong>
                </div>
                <div className="calc-stepper-row">
                  <span>Best time</span>
                  <strong>{surpriseDest.bestTime}</strong>
                </div>
                <div className="calc-stepper-row">
                  <span>Estimated total (2 travellers)</span>
                  <strong style={{ color: 'var(--brand)' }}>
                    ₹{money(surpriseDest.estimatedBudget)}
                  </strong>
                </div>
              </div>

              <div className="modal-actions" style={{ flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSurpriseMe}
                >
                  <Shuffle size={15} /> Try another
                </button>
                <Link
                  to={`/destinations/${surpriseDest.slug}`}
                  className="btn btn-secondary"
                  onClick={() => setSurpriseDest(null)}
                >
                  View details
                </Link>
                <Link
                  to={`/plan?destination=${encodeURIComponent(surpriseDest.name)}&budget=${
                    surpriseDest.estimatedBudget || 60000
                  }`}
                  className="btn btn-sunset"
                  onClick={() => setSurpriseDest(null)}
                >
                  Plan this trip <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Quick View Package Modal with live traveller cost calculator */}
      {activePkg && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pkg-modal-title"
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
              <h3 id="pkg-modal-title">{activePkg.title}</h3>
              <p className="muted">
                {activePkg.destination} · {activePkg.days} days · Est.{' '}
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
                {(activePkg.highlights || []).map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} /> {item}
                  </li>
                ))}
              </ul>
              <div className="modal-actions">
                <Link
                  to={`/destinations/${activePkg.destinationSlug}`}
                  className="btn btn-secondary"
                  onClick={() => setActivePkg(null)}
                >
                  Explore {activePkg.destination}
                </Link>
                <Link
                  to={`/plan?destination=${encodeURIComponent(activePkg.destination)}&budget=${
                    Number(activePkg.estimatedPricePerPerson || 0) * pkgTravellers
                  }&travelers=${pkgTravellers}`}
                  className="btn btn-sunset"
                  onClick={() => setActivePkg(null)}
                >
                  Plan This Trip <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
