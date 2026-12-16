import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Mountain,
  Plus,
  ShoppingBag,
  Sparkles,
  Trees,
  Users,
  Utensils,
  Wallet,
  Waves,
  X,
} from 'lucide-react';
import api, { message } from '../services/api';
import { useAuth } from '../context/Auth';
import { DESTINATIONS } from '../data/catalog';
import { useToast } from '../components/ui';
import { money, prettyDay, today } from '../services/format';

const DRAFT_KEY = 'tripmate_planner_draft';

const STEP_LABELS = [
  'Destination',
  'Dates',
  'Travellers',
  'Budget',
  'Preferences',
  'Create',
];

const PREFERENCE_OPTIONS = [
  { name: 'Adventure', icon: Mountain },
  { name: 'Relaxation', icon: Waves },
  { name: 'Sightseeing', icon: Compass },
  { name: 'Shopping', icon: ShoppingBag },
  { name: 'Food', icon: Utensils },
  { name: 'Nature', icon: Trees },
];

const addDaysIso = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
};

export default function TripPlanner() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const go = useNavigate();

  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [destinations, setDestinations] = useState(() => {
    const d = searchParams.get('destination');
    return d ? [d] : [];
  });
  const [customDest, setCustomDest] = useState('');
  const [departureLocation, setDepartureLocation] = useState(searchParams.get('departure') || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || today());
  const [endDate, setEndDate] = useState(() =>
    addDaysIso(searchParams.get('startDate') || today(), 5),
  );
  const [travelers, setTravelers] = useState(Number(searchParams.get('travelers') || 2));
  const [budget, setBudget] = useState(searchParams.get('budget') || '60000');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [preferences, setPreferences] = useState(['Sightseeing', 'Food']);

  // Restore saved draft if returning from Login / Sign Up
  useEffect(() => {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft.destinations?.length && !searchParams.get('destination')) {
        setDestinations(draft.destinations);
        setDepartureLocation(draft.departureLocation || '');
        if (draft.startDate) setStartDate(draft.startDate);
        if (draft.endDate) setEndDate(draft.endDate);
        if (draft.travelers) setTravelers(draft.travelers);
        if (draft.budget) setBudget(draft.budget);
        if (draft.title) setTitle(draft.title);
        if (draft.description) setDescription(draft.description);
        if (draft.preferences) setPreferences(draft.preferences);
        setStep(5);
      }
    } catch {
      // Ignore malformed draft
    }
    sessionStorage.removeItem(DRAFT_KEY);
  }, [searchParams]);

  const toggleDestChip = (name) => {
    setDestinations((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
    setError('');
  };

  const addCustomDest = () => {
    const clean = customDest.trim();
    if (!clean) return;
    if (!destinations.includes(clean)) {
      setDestinations((prev) => [...prev, clean]);
    }
    setCustomDest('');
    setError('');
  };

  const togglePref = (name) => {
    setPreferences((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  const validateStep = (targetStep) => {
    if (targetStep === 0 && destinations.length === 0) {
      setError('Select or add at least one destination.');
      return false;
    }
    if (targetStep === 1) {
      if (!startDate || !endDate) {
        setError('Choose both start and end dates.');
        return false;
      }
      if (endDate < startDate) {
        setError('End date cannot be before start date.');
        return false;
      }
    }
    if (targetStep === 2 && (!travelers || travelers < 1)) {
      setError('Enter at least 1 traveller.');
      return false;
    }
    if (targetStep === 3 && (budget === '' || Number(budget) < 0)) {
      setError('Enter a valid non-negative estimated budget.');
      return false;
    }
    setError('');
    return true;
  };

  const nextStep = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const handleCreateTrip = async () => {
    for (let i = 0; i <= 3; i += 1) {
      if (!validateStep(i)) {
        setStep(i);
        return;
      }
    }

    const payload = {
      title: title.trim() || `${destinations[0]} Getaway`,
      destination: destinations[0],
      destinations,
      departureLocation: departureLocation.trim() || undefined,
      startDate,
      endDate,
      travelers: Number(travelers),
      budget: Number(budget),
      preferences,
      description: description.trim() || undefined,
    };

    if (!user) {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      showToast('Sign up or log in to save this trip to your account', 'info');
      go('/register?redirect=/plan');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const res = await api.post('/trips', { ...payload, generateStarter: true });
      go(`/trips/${res.data._id}`, {
        state: { toast: 'Trip created with starter itinerary!', celebrate: true },
      });
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="planner-wrap">
      <div className="page-head">
        <div>
          <h1>Personalized trip planner</h1>
          <p className="page-head-sub">
            Plan your destinations, dates, group size, budget, and travel style in 6 quick steps
          </p>
        </div>
      </div>

      <div className="planner-steps" role="tablist" aria-label="Trip planner steps">
        {STEP_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={step === idx}
            className={`planner-step-btn ${step === idx ? 'is-current' : idx < step ? 'is-done' : ''}`}
            onClick={() => {
              if (idx < step || validateStep(step)) {
                setError('');
                setStep(idx);
              }
            }}
          >
            <span>Step {idx + 1}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <section className="card planner-card">
        {step === 0 && (
          <>
            <div>
              <h2>Step 1: Where would you like to go?</h2>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                Pick one or multiple destinations to include in your trip.
              </p>
            </div>

            <div className="planner-pick-grid">
              {DESTINATIONS.map((d) => {
                const selected = destinations.includes(d.name);
                return (
                  <button
                    key={d.slug}
                    type="button"
                    aria-pressed={selected}
                    className={`planner-pick ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleDestChip(d.name)}
                  >
                    <img src={d.image} alt="" />
                    <span className="planner-pick-scrim" aria-hidden="true" />
                    <span>{d.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="row">
              <div style={{ flex: 1 }}>
                <label htmlFor="planner-custom-dest">Add another destination</label>
                <input
                  id="planner-custom-dest"
                  placeholder="e.g. Tokyo, Udaipur, Amalfi..."
                  value={customDest}
                  onChange={(e) => setCustomDest(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomDest();
                    }
                  }}
                />
              </div>
              <button type="button" className="btn-secondary" style={{ alignSelf: 'end' }} onClick={addCustomDest}>
                <Plus size={15} /> Add
              </button>
            </div>

            {destinations.length > 0 && (
              <div className="chip-list" aria-label="Selected destinations">
                {destinations.map((d) => (
                  <span key={d} className="dest-chip">
                    {d}
                    <button type="button" aria-label={`Remove ${d}`} onClick={() => toggleDestChip(d)}>
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <h2>Step 2: When are you travelling?</h2>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                Set your travel dates and optional departure city.
              </p>
            </div>

            <div className="form">
              <label htmlFor="planner-start">
                Start date
                <input
                  id="planner-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (endDate && e.target.value > endDate) setEndDate(e.target.value);
                  }}
                />
              </label>
              <label htmlFor="planner-end">
                End date
                <input
                  id="planner-end"
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>
              <label htmlFor="planner-departure">
                Departure location (optional)
                <input
                  id="planner-departure"
                  placeholder="e.g. Bengaluru, Mumbai..."
                  value={departureLocation}
                  onChange={(e) => setDepartureLocation(e.target.value)}
                />
              </label>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <h2>Step 3: How many travellers?</h2>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                Adjust the group size for this trip.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <div className="stepper">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  aria-label="Decrease travellers"
                  onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                >
                  −
                </button>
                <strong>{travelers}</strong>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  aria-label="Increase travellers"
                  onClick={() => setTravelers((n) => Math.min(50, n + 1))}
                >
                  +
                </button>
              </div>

              <div className="filter-pills">
                {[1, 2, 4, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`filter-pill ${travelers === n ? 'is-active' : ''}`}
                    onClick={() => setTravelers(n)}
                  >
                    <Users size={13} aria-hidden="true" />
                    {n} {n === 1 ? 'Solo' : n === 2 ? 'Couple / 2' : `${n} Travellers`}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2>Step 4: Set your estimated budget</h2>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                Give your trip a name and a total target budget to track expenses against.
              </p>
            </div>

            <div className="form">
              <label htmlFor="planner-budget">
                Total trip budget (₹)
                <input
                  id="planner-budget"
                  type="number"
                  min={0}
                  step="100"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </label>
              <label htmlFor="planner-title">
                Trip title (optional)
                <input
                  id="planner-title"
                  placeholder={`${destinations[0] || 'My'} Getaway`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
            </div>

            <div className="filter-pills" aria-label="Budget presets">
              {[30000, 60000, 100000, 150000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`filter-pill ${Number(budget) === amt ? 'is-active' : ''}`}
                  onClick={() => setBudget(String(amt))}
                >
                  <Wallet size={13} aria-hidden="true" />
                  ₹{money(amt)}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div>
              <h2>Step 5: Choose your travel preferences</h2>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                Select all styles that fit your trip.
              </p>
            </div>

            <div className="pref-grid">
              {PREFERENCE_OPTIONS.map(({ name, icon: Icon }) => {
                const selected = preferences.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={selected}
                    className={`pref-tile ${selected ? 'is-selected' : ''}`}
                    onClick={() => togglePref(name)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{name}</span>
                  </button>
                );
              })}
            </div>

            <label htmlFor="planner-notes">
              Trip notes (optional)
              <input
                id="planner-notes"
                placeholder="Any special occasion, must-try food, or pacing notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </>
        )}

        {step === 5 && (
          <>
            <div>
              <h2>Step 6: Review and create your trip</h2>
              <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 4 }}>
                Everything below will be saved to your MongoDB trip workspace.
              </p>
            </div>

            <div className="planner-summary">
              <div>
                <span>Trip title</span>
                <strong>{title.trim() || `${destinations[0]} Getaway`}</strong>
              </div>
              <div>
                <span>Destinations</span>
                <strong>{destinations.join(' → ')}</strong>
              </div>
              <div>
                <span>Travel dates</span>
                <strong>{prettyDay(startDate)} – {prettyDay(endDate)}</strong>
              </div>
              <div>
                <span>Departure from</span>
                <strong>{departureLocation.trim() || 'Not specified'}</strong>
              </div>
              <div>
                <span>Travellers</span>
                <strong>{travelers} {travelers === 1 ? 'Traveller' : 'Travellers'}</strong>
              </div>
              <div>
                <span>Estimated budget</span>
                <strong>₹{money(budget)}</strong>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <span>Preferences</span>
                <strong>{preferences.length ? preferences.join(', ') : 'None selected'}</strong>
              </div>
            </div>

            {!user && (
              <div className="auth-dest-note" role="status">
                <Sparkles size={15} aria-hidden="true" />
                <span>You are not logged in yet—clicking Create Trip will save this draft and take you to Sign Up / Log In.</span>
              </div>
            )}
          </>
        )}

        {error && <p className="form-alert" role="alert">{error}</p>}

        <div className="planner-nav">
          {step > 0 ? (
            <button type="button" className="btn-secondary" onClick={() => { setError(''); setStep((s) => s - 1); }}>
              <ArrowLeft size={15} aria-hidden="true" />
              Previous
            </button>
          ) : (
            <Link className="button btn-secondary" to="/destinations">
              Browse destinations
            </Link>
          )}

          {step < 5 ? (
            <button type="button" className="btn-sunset" onClick={nextStep}>
              Next step
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn-sunset" disabled={busy} onClick={handleCreateTrip}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {busy ? 'Creating trip…' : user ? 'Create Trip' : 'Sign Up & Create Trip'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
