import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  Globe,
  Heart,
  Landmark,
  ListChecks,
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
import { DestinationCard, EmptyState } from '../components/ui';
import { money, today } from '../services/format';

const CATEGORY_TABS = [
  { id: 'All', label: 'Explore all', icon: Compass, color: '#0D9488', bg: '#E6F7F5' },
  { id: 'Adventure', label: 'Adventure', icon: Compass, color: '#EA580C', bg: '#FFF7ED' },
  { id: 'Beach Escapes', label: 'Beach', icon: Waves, color: '#0284C7', bg: '#E0F2FE' },
  { id: 'Mountain Getaways', label: 'Mountains', icon: Mountain, color: '#0F766E', bg: '#CCFBF1' },
  { id: 'Cultural Trips', label: 'Cultural', icon: Landmark, color: '#6366F1', bg: '#EEF2FF' },
  { id: 'Romantic Getaways', label: 'Romantic', icon: Heart, color: '#DB2777', bg: '#FCE7F3' },
  { id: 'Budget Travel', label: 'Budget', icon: Wallet, color: '#059669', bg: '#ECFDF5' },
  { id: 'Family Trips', label: 'Family', icon: Users, color: '#D97706', bg: '#FEF3C7' },
];

const BUDGET_FILTERS = [
  { id: 'all', label: 'Any budget' },
  { id: 'under50', label: 'Under ₹50,000' },
  { id: 'mid', label: '₹50,000 – ₹1,00,000' },
  { id: 'luxury', label: 'Luxury ₹1,00,000+' },
];

const TRUST_ITEMS = [
  { icon: Globe, title: 'Curated Guides', text: 'Handpicked global & India destinations' },
  { icon: CalendarCheck, title: 'Personalized Plans', text: '6-step multi-day trip builder' },
  { icon: Wallet, title: 'Smart Budgets', text: 'Estimated vs actual expense charts' },
  { icon: ListChecks, title: 'Day-wise Routes', text: 'Activities, timings & cost per stop' },
];

const TRIP_PROMPTS = [
  {
    id: 'bali-romantic',
    prompt: '5-day Romantic Bali escape',
    destination: 'Bali',
    slug: 'bali',
    budget: 45000,
    travelers: 2,
    vibe: 'Beach · Culture · Sunset Dining',
    days: [
      { day: 1, title: 'Ubud Rice Terraces & Waterfall Walk', location: 'Tegallalang, Ubud', time: '09:00 AM', cost: 1800 },
      { day: 2, title: 'Nusa Penida Snorkel Boat Day', location: 'Crystal Bay', time: '08:00 AM', cost: 4200 },
      { day: 3, title: 'Uluwatu Cliff Temple & Jimbaran Dinner', location: 'Uluwatu Coast', time: '04:30 PM', cost: 2900 },
    ],
  },
  {
    id: 'kerala-budget',
    prompt: '4-day Budget Kerala backwaters',
    destination: 'Kerala',
    slug: 'kerala',
    budget: 18000,
    travelers: 2,
    vibe: 'Nature · Backwaters · Tea Hills',
    days: [
      { day: 1, title: 'Fort Kochi Sunset & Chinese Fishing Nets', location: 'Fort Kochi', time: '04:30 PM', cost: 600 },
      { day: 2, title: 'Munnar Tea Museum & Echo Point Drive', location: 'Munnar Hills', time: '09:30 AM', cost: 1500 },
      { day: 3, title: 'Alleppey Village Canoe Cruise', location: 'Alappuzha', time: '07:30 AM', cost: 2200 },
    ],
  },
  {
    id: 'swiss-scenic',
    prompt: '6-day Scenic Switzerland rail trip',
    destination: 'Switzerland',
    slug: 'switzerland',
    budget: 125000,
    travelers: 2,
    vibe: 'Alps · Scenic Trains · Lakes',
    days: [
      { day: 1, title: 'Chapel Bridge & Lake Lucerne Walk', location: 'Lucerne', time: '10:30 AM', cost: 2500 },
      { day: 2, title: 'Jungfraujoch Alpine Rail Excursion', location: 'Interlaken', time: '08:00 AM', cost: 14000 },
      { day: 3, title: 'Matterhorn Sunrise Viewpoint', location: 'Zermatt', time: '07:00 AM', cost: 5500 },
    ],
  },
  {
    id: 'japan-culture',
    prompt: '5-day Culture & Food in Japan',
    destination: 'Japan',
    slug: 'japan',
    budget: 110000,
    travelers: 2,
    vibe: 'Temples · Street Food · Shinkansen',
    days: [
      { day: 1, title: 'Senso-ji Temple & Shibuya Evening', location: 'Tokyo', time: '10:00 AM', cost: 2800 },
      { day: 2, title: 'Early Fushimi Inari Shrine Trail', location: 'Kyoto', time: '07:30 AM', cost: 1200 },
      { day: 3, title: 'Dotonbori Canal Street Food Tour', location: 'Osaka', time: '06:00 PM', cost: 3400 },
    ],
  },
];

const HOW_STEPS = [
  {
    num: '1',
    title: 'Discover Places You Love',
    text: 'Compare scenic destinations, best seasons, attractions, and real starting budget estimates.',
  },
  {
    num: '2',
    title: 'Build Your Day-wise Plan',
    text: 'Pick travel dates, travellers, and activities inside TripMate’s interactive planner.',
  },
  {
    num: '3',
    title: 'Track Every Expense Live',
    text: 'Monitor remaining budget with a live countdown, boarding-pass summary, and visual charts.',
  },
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
  const { hash } = useLocation();
  const { data: remoteDestinations } = useLoad('/destinations');
  const { data: remotePackages } = useLoad('/packages');

  const [activeCategory, setActiveCategory] = useState('All');
  const [budgetBand, setBudgetBand] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [pkgCategory, setPkgCategory] = useState('All');
  const [activePkg, setActivePkg] = useState(null);
  const [pkgTravellers, setPkgTravellers] = useState(2);
  const [surpriseDest, setSurpriseDest] = useState(null);
  const [activePromptId, setActivePromptId] = useState(TRIP_PROMPTS[0].id);

  const activePrompt = useMemo(
    () => TRIP_PROMPTS.find((p) => p.id === activePromptId) || null,
    [activePromptId],
  );

  useEffect(() => {
    if (hash === '#about-us') {
      document.getElementById('about-us')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  useEffect(() => {
    if (!surpriseDest && !activePkg) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSurpriseDest(null);
        setActivePkg(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [surpriseDest, activePkg]);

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
    <>
      {/* Full-Bleed Atmospheric Travel Hero */}
      <section className="travel-hero">
        <img
          src={HERO_PHOTO}
          alt="Scenic mountain lake sunrise surrounded by dramatic peaks"
          className="travel-hero-bg"
        />
        <div className="travel-hero-scrim" aria-hidden="true" />

        <div className="travel-hero-inner">
          <span className="travel-hero-badge">
            <Sparkles size={14} /> TripMate Discovery &amp; Planner
          </span>
          <h1 className="travel-hero-title">
            Your Journey. Your Story.{' '}
            <span className="travel-hero-accent">Your TripMate.</span>
          </h1>
          <p className="travel-hero-sub">
            Discover iconic destinations, estimate real trip costs interactively, and manage day-wise itineraries and budgets in one calm workspace.
          </p>

          <form
            className="airbnb-search-pill"
            onSubmit={handleSearchSubmit}
            aria-label="Search destinations"
          >
            <div className="pill-field">
              <label htmlFor="landing-where">Where to?</label>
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
              <label htmlFor="landing-start">Start date</label>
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
              <label htmlFor="landing-end">End date</label>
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
              <label htmlFor="landing-travellers">Travellers</label>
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

          <div className="trending-strip" aria-label="Quick travel themes">
            <span className="trending-label">Popular themes:</span>
            {['Romantic Getaways', 'Beach Escapes', 'Mountain Getaways', 'Adventure', 'Budget Travel'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`trending-chip${activeCategory === cat ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat);
                  document.getElementById('explore-grid')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {cat.replace(' Getaways', '').replace(' Escapes', '').replace(' Travel', '')}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Overlapping 4-column Trust Indicators */}
      <div className="trust-bar-wrap">
        <div className="trust-bar">
          {TRUST_ITEMS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="trust-item">
              <span className="trust-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Icon Strip */}
      <div className="cat-strip-wrap">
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
      </div>

      {/* Popular Destinations — live filterable grid */}
      <section id="explore-grid" className="airbnb-container">
        {/* Mindtrip-Inspired Instant Modular Idea Cards */}
        <div className="mindtrip-studio" aria-label="Instant trip idea preview">
          <div className="mindtrip-studio-head">
            <div>
              <h2 style={{ fontSize: '1.15rem' }}>
                <Sparkles size={16} style={{ color: 'var(--teal)', verticalAlign: 'text-bottom', marginRight: 6 }} />
                Tap a trip idea to preview modular day cards
              </h2>
              <p className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                Inspect sample stops, timings, and estimated costs—then open straight in Trip Planner.
              </p>
            </div>
            {activePrompt && (
              <span className="tag">{activePrompt.vibe}</span>
            )}
          </div>

          <div className="mindtrip-prompt-row" role="tablist" aria-label="Sample itinerary prompts">
            {TRIP_PROMPTS.map((item) => {
              const selected = activePromptId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`prompt-pill${selected ? ' is-active' : ''}`}
                  onClick={() => setActivePromptId((prev) => (prev === item.id ? '' : item.id))}
                >
                  “{item.prompt}”
                </button>
              );
            })}
          </div>

          {activePrompt && (
            <>
              <div className="preview-days-grid">
                {activePrompt.days.map((d) => (
                  <div key={d.day} className="preview-day-card">
                    <div className="preview-day-top">
                      <span className="preview-day-badge">Day {d.day}</span>
                      <span className="est-cost-pill">Est. ₹{money(d.cost)}</span>
                    </div>
                    <h4>{d.title}</h4>
                    <div className="preview-stop-meta">
                      <span>
                        <MapPin size={12} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} />
                        {d.location}
                      </span>
                      <span>
                        <Clock size={12} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} />
                        {d.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="preview-studio-footer">
                <span className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                  Sample estimate for {activePrompt.travelers} travellers:{' '}
                  <strong style={{ color: 'var(--ocean-deep)' }}>₹{money(activePrompt.budget)}</strong>
                </span>
                <div className="row" style={{ gap: 8 }}>
                  <Link to={`/destinations/${activePrompt.slug}`} className="btn btn-secondary btn-sm">
                    Destination guide
                  </Link>
                  <Link
                    to={`/plan?destination=${encodeURIComponent(activePrompt.destination)}&budget=${activePrompt.budget}&travelers=${activePrompt.travelers}`}
                    className="btn btn-sunset btn-sm"
                  >
                    Open in Trip Planner <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="section-head" style={{ marginTop: 0 }}>
          <div>
            <h2>
              {activeCategory === 'All'
                ? 'Explore popular destinations'
                : `${activeCategory} destinations`}
            </h2>
            <p className="muted">
              Filter by travel style, budget range, or let TripMate pick a surprise getaway.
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
              <DestinationCard key={dest.slug} dest={dest} />
            ))}
          </div>
        )}

        {/* Editorial Journey Feature Banner */}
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
              <Link to="/plan" className="btn btn-coral">
                Start Planning <ArrowRight size={16} />
              </Link>
              <Link to="/trips/new" className="btn hero-btn-primary">
                Create Custom Trip
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How TripMate Works — Warm Coastal Sand Section */}
      <section className="airbnb-section-sand" aria-labelledby="how-heading">
        <div className="airbnb-container">
          <div className="section-head" style={{ marginTop: 0 }}>
            <div>
              <h2 id="how-heading">How TripMate works</h2>
              <p className="muted">
                From destination inspiration to daily expense analytics in three effortless steps.
              </p>
            </div>
          </div>

          <div className="how-grid">
            {HOW_STEPS.map((step) => (
              <div key={step.num} className="how-step">
                <span className="how-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Holiday Ideas */}
      <section className="airbnb-container" aria-labelledby="packages-heading">
        <div className="section-head" style={{ marginTop: 0 }}>
          <div>
            <h2 id="packages-heading">Curated holiday ideas</h2>
            <p className="muted">
              Sample itineraries with estimated budgets you can customize interactively.
            </p>
          </div>
          <Link to="/packages" className="btn btn-secondary btn-sm">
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

      {/* Why Choose TripMate — Soft Sky Mist Section */}
      <section
        id="about-us"
        className="airbnb-section-mist"
        aria-labelledby="why-heading"
      >
        <div className="airbnb-container">
          <div className="section-head" style={{ marginTop: 0 }}>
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

      {/* Traveller Testimonials & Final Ocean CTA */}
      <section className="airbnb-container" aria-labelledby="reviews-heading">
        <div className="section-head" style={{ marginTop: 0 }}>
          <div>
            <h2 id="reviews-heading">Stories from our community</h2>
            <p className="muted">
              Sample traveller stories showcasing how TripMate brings plans together.
            </p>
          </div>
          <span className="demo-badge">Sample Demo Reviews</span>
        </div>

        <div className="reviews-grid" style={{ marginBottom: 48 }}>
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

        <div className="final-cta-box">
          <div>
            <h2>Ready to plan your next adventure?</h2>
            <p>
              Explore destinations, customize your travel budget, and build a clear itinerary in minutes.
            </p>
          </div>
          <div className="hero-actions">
            <Link to="/destinations" className="btn hero-btn-primary">
              Explore Destinations
            </Link>
            <Link to="/plan" className="btn btn-coral">
              Start Planning <ArrowRight size={16} />
            </Link>
          </div>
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
                  <strong style={{ color: 'var(--teal-hover)' }}>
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

      {/* Interactive Quick View Package Modal */}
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
                  <strong style={{ color: 'var(--teal-hover)' }}>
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
    </>
  );
}
