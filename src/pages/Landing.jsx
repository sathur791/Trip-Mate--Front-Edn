import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FolderKanban,
  MapPin,
  Minus,
  PieChart,
  Plus,
  Route,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Users,
  Wallet,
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

const BUDGET_FILTERS = [
  { id: 'all', label: 'All Budgets' },
  { id: 'under50', label: 'Under ₹50,000' },
  { id: 'mid', label: '₹50,000 – ₹1,00,000' },
  { id: 'luxury', label: 'Luxury ₹1,00,000+' },
];

const EXPERIENCE_CARDS = [
  {
    title: 'Mountain Escapes',
    subtitle: 'Alpine peaks & quiet valleys',
    slug: 'switzerland',
    query: 'Switzerland',
  },
  {
    title: 'Beach Getaways',
    subtitle: 'Sunlit lagoons & island coves',
    slug: 'maldives',
    query: 'Beach',
  },
  {
    title: 'Forest Retreats',
    subtitle: 'Emerald backwaters & tea hills',
    slug: 'kerala',
    query: 'Kerala',
  },
  {
    title: 'Adventure Trails',
    subtitle: 'Cliffs, temples & coastal ridges',
    slug: 'bali',
    query: 'Adventure',
  },
  {
    title: 'Cultural Journeys',
    subtitle: 'Lantern streets & heritage shrines',
    slug: 'japan',
    query: 'Japan',
  },
  {
    title: 'Weekend Getaways',
    subtitle: 'Short flights & vibrant markets',
    slug: 'thailand',
    query: 'Thailand',
  },
];

const WHY_ITEMS = [
  {
    icon: Compass,
    title: 'Plan Your Trips',
    text: 'Shape multi-day routes around your preferred pace, travel companions, and season.',
  },
  {
    icon: Route,
    title: 'Organise Day-wise Itineraries',
    text: 'Arrange each day as a calm vertical timeline with timings, places, and notes.',
  },
  {
    icon: Wallet,
    title: 'Manage Travel Expenses',
    text: 'Record stays, meals, transport, and experiences in one structured ledger.',
  },
  {
    icon: PieChart,
    title: 'Monitor Your Budget',
    text: 'Compare planned totals, activity estimates, and actual spend at a glance.',
  },
  {
    icon: FolderKanban,
    title: 'Keep Every Detail Organised',
    text: 'Save favourite places and return to every itinerary safely in your account.',
  },
];

const TRIP_PROMPTS = [
  {
    id: 'bali-retreat',
    prompt: '5-day Bali nature & coast journey',
    destination: 'Bali',
    slug: 'bali',
    budget: 45000,
    travelers: 2,
    vibe: 'Rice Terraces · Coast · Wellness',
    days: [
      { day: 1, title: 'Tegallalang Ridge Walk & Waterfall Morning', location: 'Ubud', time: '09:00 AM', cost: 1800 },
      { day: 2, title: 'Coastal Snorkel Excursion', location: 'Nusa Penida', time: '08:00 AM', cost: 4200 },
      { day: 3, title: 'Uluwatu Cliff Temple & Sunset Bay', location: 'Uluwatu', time: '04:30 PM', cost: 2900 },
    ],
  },
  {
    id: 'kerala-highlands',
    prompt: '4-day Kerala misty hills & backwaters',
    destination: 'Kerala',
    slug: 'kerala',
    budget: 18000,
    travelers: 2,
    vibe: 'Forest Hills · Canoes · Heritage',
    days: [
      { day: 1, title: 'Fort Kochi Heritage Promenade at Dusk', location: 'Fort Kochi', time: '04:30 PM', cost: 600 },
      { day: 2, title: 'Tea Estate Ridge & Echo Point', location: 'Munnar Hills', time: '09:30 AM', cost: 1500 },
      { day: 3, title: 'Quiet Morning Village Canoe Ride', location: 'Alleppey', time: '07:30 AM', cost: 2200 },
    ],
  },
  {
    id: 'swiss-highlands',
    prompt: '6-day Swiss highland rail escape',
    destination: 'Switzerland',
    slug: 'switzerland',
    budget: 125000,
    travelers: 2,
    vibe: 'Highland Peaks · Lakes · Trains',
    days: [
      { day: 1, title: 'Chapel Bridge & Lakeside Stroll', location: 'Lucerne', time: '10:30 AM', cost: 2500 },
      { day: 2, title: 'Alpine Rail Pass to Jungfraujoch', location: 'Interlaken', time: '08:00 AM', cost: 14000 },
      { day: 3, title: 'Dawn Reflection at Matterhorn Trail', location: 'Zermatt', time: '07:00 AM', cost: 5500 },
    ],
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { data: remoteDestinations } = useLoad('/destinations');
  const { data: remotePackages } = useLoad('/packages');

  const [budgetBand, setBudgetBand] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [pkgCategory, setPkgCategory] = useState('All');
  const [activePkg, setActivePkg] = useState(null);
  const [pkgTravellers, setPkgTravellers] = useState(2);
  const [surpriseDest, setSurpriseDest] = useState(null);
  const [activePromptId, setActivePromptId] = useState(TRIP_PROMPTS[0].id);

  const [searchForm, setSearchForm] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    travellers: '2',
  });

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

  const activePrompt = useMemo(
    () => TRIP_PROMPTS.find((p) => p.id === activePromptId) || null,
    [activePromptId],
  );

  const filteredDestinations = useMemo(() => {
    const q = searchForm.destination.trim().toLowerCase();
    const list = destinations.filter((d) => {
      if (q) {
        const hay = `${d.name} ${d.country} ${d.region} ${d.shortDescription || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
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
  }, [destinations, searchForm.destination, budgetBand, sortBy]);

  const filteredPackages = useMemo(() => {
    const list =
      pkgCategory === 'All'
        ? packages
        : packages.filter((p) => p.category === pkgCategory);
    return list.slice(0, 6);
  }, [packages, pkgCategory]);

  const expPhotos = useMemo(() => {
    const bySlug = new Map(destinations.map((d) => [d.slug, d.image]));
    return EXPERIENCE_CARDS.map((c) => ({
      ...c,
      image: bySlug.get(c.slug) || HERO_PHOTO,
    }));
  }, [destinations]);

  const inspirationPair = useMemo(() => {
    const swiss = destinations.find((d) => d.slug === 'switzerland') || destinations[0];
    const bali = destinations.find((d) => d.slug === 'bali') || destinations[1] || destinations[0];
    return [swiss, bali].filter(Boolean);
  }, [destinations]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.destination.trim()) params.set('q', searchForm.destination.trim());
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
    setSurpriseDest(pool[Math.floor(Math.random() * pool.length)]);
  };

  const resetFilters = () => {
    setBudgetBand('all');
    setSortBy('featured');
    setSearchForm((s) => ({ ...s, destination: '' }));
  };

  return (
    <>
      {/* A. Full-Width Highland Retreat Hero */}
      <section className="highland-hero">
        <img
          src={HERO_PHOTO}
          alt="Misty highland mountain peaks above calm water at sunrise"
          className="highland-hero-bg"
        />
        <div className="highland-hero-scrim" aria-hidden="true" />

        <div className="highland-hero-inner">
          <span className="highland-kicker">
            <Compass size={14} aria-hidden="true" /> Thoughtful Travel Planning
          </span>
          <h1 className="highland-hero-title">
            Find Your Way to <em>Somewhere Beautiful.</em>
          </h1>
          <p className="highland-hero-sub">
            Discover extraordinary destinations, create meaningful journeys and turn every trip into a story worth remembering.
          </p>
          <div className="highland-hero-actions">
            <a href="#places-grid" className="btn btn-cream">
              Start Exploring <ArrowRight size={16} />
            </a>
            <Link to="/plan" className="btn btn-outline-cream">
              Plan Your Journey
            </Link>
          </div>
        </div>
      </section>

      {/* B. Integrated Minimal Destination Search */}
      <div className="search-dock-wrap">
        <form
          className="airbnb-search-pill"
          onSubmit={handleSearchSubmit}
          aria-label="Search destinations"
        >
          <div className="pill-field">
            <label htmlFor="landing-where">
              <MapPin size={12} aria-hidden="true" /> Destination
            </label>
            <input
              id="landing-where"
              type="text"
              placeholder="Where would you like to go?"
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
            <label htmlFor="landing-start">
              <Calendar size={12} aria-hidden="true" /> Start date
            </label>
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
            <label htmlFor="landing-end">
              <Calendar size={12} aria-hidden="true" /> End date
            </label>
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
            <label htmlFor="landing-travellers">
              <Users size={12} aria-hidden="true" /> Travellers
            </label>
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

          <button type="submit" className="pill-search-btn" aria-label="Search destinations">
            <Search size={17} />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* C. Featured Destinations — Editorial Magazine Layout */}
      <section id="places-grid" className="airbnb-container">
        <div className="editorial-head">
          <div>
            <span className="editorial-eyebrow">Curated Destinations</span>
            <h2>Places That Stay With You</h2>
            <p className="editorial-sub">
              Explore scenic coastlines, alpine valleys, and cultural capitals with realistic budget estimates.
            </p>
          </div>
          <span className="dest-count-pill">
            <Sparkles size={13} />
            {filteredDestinations.length} of {destinations.length} destinations
          </span>
        </div>

        <div className="quick-filters-bar" role="region" aria-label="Filter destinations">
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

            <button type="button" className="btn-surprise" onClick={handleSurpriseMe}>
              <Shuffle size={14} /> Surprise me
            </button>
          </div>
        </div>

        {!filteredDestinations.length ? (
          <EmptyState
            icon={Compass}
            title="No destinations match those filters"
            description="Try widening your budget range or clearing your search."
            action={
              <button type="button" className="btn btn-sunset" onClick={resetFilters}>
                Show all destinations
              </button>
            }
          />
        ) : (
          <div className="editorial-dest-grid">
            {filteredDestinations.map((dest) => (
              <DestinationCard key={dest.slug} dest={dest} />
            ))}
          </div>
        )}
      </section>

      {/* D. Explore by Experience */}
      <section className="airbnb-section-sand" aria-labelledby="experience-heading">
        <div className="airbnb-container">
          <div className="editorial-head">
            <div>
              <span className="editorial-eyebrow">Travel Styles</span>
              <h2 id="experience-heading">Explore by Experience</h2>
              <p className="editorial-sub">
                Choose a travel mood to discover destinations matched to how you love to explore.
              </p>
            </div>
            <Link to="/destinations" className="btn btn-secondary btn-sm">
              Browse all places <ArrowRight size={15} />
            </Link>
          </div>

          <div className="experience-grid">
            {expPhotos.map((exp) => (
              <Link
                key={exp.title}
                to={`/destinations?q=${encodeURIComponent(exp.query)}`}
                className="experience-card"
              >
                <img src={exp.image} alt={exp.title} loading="lazy" />
                <div className="experience-scrim" aria-hidden="true" />
                <div className="experience-content">
                  <span>{exp.subtitle}</span>
                  <h3>{exp.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* E. Why TripMate? + Instant Sample Journey Preview */}
      <section id="about-us" className="airbnb-container" aria-labelledby="why-heading">
        <div className="editorial-head">
          <div>
            <span className="editorial-eyebrow">Calm Craftsmanship</span>
            <h2 id="why-heading">Why TripMate?</h2>
            <p className="editorial-sub">
              Everything required to shape a clear itinerary and keep your travel budget balanced—without clutter.
            </p>
          </div>
        </div>

        <div className="why-grid">
          {WHY_ITEMS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="why-card">
              <div className="why-icon">
                <Icon size={20} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <div className="mindtrip-studio" aria-label="Sample itinerary preview">
          <div className="mindtrip-studio-head">
            <div>
              <h3 style={{ fontSize: '1.25rem' }}>Preview a Sample Day-by-Day Plan</h3>
              <p className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                Select a journey prompt to preview stops, timings, and estimated costs before opening Trip Planner.
              </p>
            </div>
            {activePrompt && <span className="tag">{activePrompt.vibe}</span>}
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
                  <strong style={{ color: 'var(--forest-deep)' }}>₹{money(activePrompt.budget)}</strong>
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
      </section>

      {/* F. Editorial Travel Inspiration & Curated Ideas */}
      <section className="airbnb-section-mist" aria-labelledby="inspiration-heading">
        <div className="airbnb-container">
          <div className="inspiration-grid">
            <div className="inspiration-photo-stack">
              {inspirationPair.map((item) => (
                <Link key={item.slug} to={`/destinations/${item.slug}`}>
                  <img src={item.image} alt={item.alt || item.name} loading="lazy" />
                </Link>
              ))}
            </div>

            <div>
              <span className="editorial-eyebrow">Field Notes &amp; Inspiration</span>
              <h2 id="inspiration-heading">Slow Down, Travel Better</h2>
              <p className="editorial-sub">
                From early-morning ridge walks in Bali to scenic alpine trains in Switzerland, great journeys leave room to breathe between stops.
              </p>

              <ul className="inspiration-tips-list">
                <li>
                  <CheckCircle2 size={17} style={{ color: 'var(--forest)', flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong>Balance pace &amp; budget:</strong> Pair high-experience days with quiet lakeside walks or local market mornings.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} style={{ color: 'var(--forest)', flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong>Seasonal timing matters:</strong> Check each destination’s ideal months in our guide before locking dates.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={17} style={{ color: 'var(--forest)', flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong>Estimate before you depart:</strong> Attach activity cost estimates to your itinerary to prevent mid-trip surprises.
                  </span>
                </li>
              </ul>

              <div className="hero-actions">
                <Link to="/plan" className="btn btn-sunset">
                  Start Your Itinerary <ArrowRight size={16} />
                </Link>
                <Link to="/packages" className="btn btn-secondary">
                  View Holiday Ideas
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Holiday Ideas & Sample Community Reviews */}
      <section className="airbnb-container" aria-labelledby="packages-heading">
        <div className="editorial-head">
          <div>
            <span className="editorial-eyebrow">Illustrative Itineraries</span>
            <h2 id="packages-heading">Curated Holiday Ideas</h2>
            <p className="editorial-sub">
              Sample multi-day routes with estimated per-person budgets ready to customize in Trip Planner.
            </p>
          </div>
          <Link to="/packages" className="btn btn-secondary btn-sm">
            View all ideas <ArrowRight size={15} />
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

        <div className="pkg-grid" style={{ marginBottom: 56 }}>
          {filteredPackages.map((pkg) => (
            <article key={pkg.id || pkg.slug} className="pkg-card">
              <div className="pkg-photo-wrap">
                <img src={pkg.image} alt={`${pkg.title} in ${pkg.destination}`} loading="lazy" />
                <span className="pkg-cat-pill">{pkg.category}</span>
              </div>
              <div className="pkg-body">
                <h3>{pkg.title}</h3>
                <p className="pkg-meta">
                  <MapPin size={14} /> {pkg.destination} · {pkg.days} days
                </p>
                <div className="pkg-highlights">
                  {(pkg.highlights || []).slice(0, 2).map((h) => (
                    <span key={h} className="tag">{h}</span>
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

        <div className="editorial-head">
          <div>
            <span className="editorial-eyebrow">Community Notes</span>
            <h2>Stories From Travellers</h2>
          </div>
          <span className="demo-badge">Sample Demo Reviews</span>
        </div>

        <div className="reviews-grid" style={{ marginBottom: 52 }}>
          {DEMO_REVIEWS.map((rev) => (
            <article key={rev.id} className="review-card">
              <div className="review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} size={15} fill="currentColor" />
                ))}
              </div>
              <p className="review-quote">“{rev.review || rev.quote}”</p>
              <div className="review-author">
                <span className="review-avatar">{rev.initials || rev.avatar}</span>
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
            <h2>Ready to Shape Your Next Journey?</h2>
            <p>
              Explore inspiring places, map your days, and keep every travel expense calm and transparent.
            </p>
          </div>
          <div className="hero-actions">
            <Link to="/destinations" className="btn btn-cream">
              Start Exploring
            </Link>
            <Link to="/plan" className="btn btn-terracotta">
              Plan Your Journey <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Surprise Me Modal */}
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
                  <strong style={{ color: 'var(--forest-deep)' }}>
                    ₹{money(surpriseDest.estimatedBudget)}
                  </strong>
                </div>
              </div>

              <div className="modal-actions" style={{ flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-secondary" onClick={handleSurpriseMe}>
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

      {/* Package Quick View Modal */}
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
            <img src={activePkg.image} alt={activePkg.title} className="pkg-modal-photo" />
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
                  <strong style={{ color: 'var(--forest-deep)' }}>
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
