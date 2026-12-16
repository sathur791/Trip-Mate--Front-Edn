import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Compass, Plus, Search, X } from 'lucide-react';
import api, { message } from '../services/api';
import useLoad from '../hooks/useLoad';
import { ConfirmDialog, EmptyState, TripCard, Wait, useToast } from '../components/ui';
import { day, status } from '../services/format';

const statuses = ['All', 'Upcoming', 'Ongoing', 'Completed'];
const PREFERENCES = ['Adventure', 'Relaxation', 'Sightseeing', 'Shopping', 'Food', 'Nature'];

export function Trips() {
  const { data, error, reload } = useLoad('/trips');
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('newest');
  const [confirmTrip, setConfirmTrip] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const counts = useMemo(() => {
    if (!data) return { All: 0, Upcoming: 0, Ongoing: 0, Completed: 0 };
    return data.reduce(
      (acc, t) => {
        const s = status(t);
        acc.All += 1;
        acc[s] += 1;
        return acc;
      },
      { All: 0, Upcoming: 0, Ongoing: 0, Completed: 0 },
    );
  }, [data]);

  const visible = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    const list = data.filter((t) => {
      if (filter !== 'All' && status(t) !== filter) return false;
      if (!q) return true;
      const destText = `${t.destination || ''} ${(t.destinations || []).join(' ')}`.toLowerCase();
      return t.title.toLowerCase().includes(q) || destText.includes(q);
    });

    const sorted = [...list];
    if (sort === 'start-asc') sorted.sort((a, b) => day(a.startDate).localeCompare(day(b.startDate)));
    else if (sort === 'start-desc') sorted.sort((a, b) => day(b.startDate).localeCompare(day(a.startDate)));
    else if (sort === 'budget-desc') sorted.sort((a, b) => b.budget - a.budget);
    else if (sort === 'budget-asc') sorted.sort((a, b) => a.budget - b.budget);
    return sorted;
  }, [data, query, filter, sort]);

  const clearFilters = () => {
    setQuery('');
    setFilter('All');
    setSort('newest');
  };

  const handleDeleteTrip = async () => {
    if (!confirmTrip) return;
    setDeleting(true);
    try {
      await api.delete(`/trips/${confirmTrip._id}`);
      showToast(`Deleted "${confirmTrip.title}"`);
      setConfirmTrip(null);
      reload();
    } catch (err) {
      showToast(message(err), 'error');
      setConfirmTrip(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My Trips</h1>
          <p className="page-head-sub">
            {data ? `${data.length} ${data.length === 1 ? 'trip' : 'trips'} saved` : 'Manage your trips and budgets'}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link className="button btn-secondary" to="/plan">
            Guided Planner
          </Link>
          <Link className="button btn-sunset" to="/trips/new">
            <Plus size={16} aria-hidden="true" />
            Create New Trip
          </Link>
        </div>
      </div>

      {!data ? (
        <Wait error={error} onRetry={reload} count={4} />
      ) : !data.length ? (
        <EmptyState
          icon={Compass}
          title="No trips yet"
          description="Plan your first getaway by picking destinations, travel dates, and a budget."
          action={
            <Link className="button btn-sunset" to="/trips/new">
              <Plus size={16} aria-hidden="true" />
              Create New Trip
            </Link>
          }
        />
      ) : (
        <>
          <div className="toolbar" role="region" aria-label="Search and filter trips">
            <div className="search-box">
              <Search size={16} className="search-box-icon" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search trips by name or destination"
                placeholder="Search title or destination…"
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

            <div className="filter-pills" role="group" aria-label="Filter by status">
              {statuses.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={filter === s}
                  className={`filter-pill ${filter === s ? 'is-active' : ''}`}
                  onClick={() => setFilter(s)}
                >
                  {s} ({counts[s]})
                </button>
              ))}
            </div>

            <select
              className="sort-select"
              aria-label="Sort trips"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Sort: Newest added</option>
              <option value="start-asc">Start date: Soonest</option>
              <option value="start-desc">Start date: Latest</option>
              <option value="budget-desc">Budget: High to low</option>
              <option value="budget-asc">Budget: Low to high</option>
            </select>
          </div>

          {!visible.length ? (
            <EmptyState
              icon={Search}
              title="No matching trips"
              description="Try another search term or reset your status filter."
              action={
                <button type="button" className="btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="trips-grid">
              {visible.map((t) => (
                <TripCard key={t._id} trip={t} onDelete={setConfirmTrip} />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmTrip)}
        title={confirmTrip ? `Delete "${confirmTrip.title}"?` : ''}
        body="This will permanently remove the trip, its itinerary, and all recorded expenses."
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={handleDeleteTrip}
        onCancel={() => !deleting && setConfirmTrip(null)}
      />
    </>
  );
}

function TripFormBody({ id, data, prefill }) {
  const go = useNavigate();
  const initialDests = id
    ? data.destinations?.length
      ? data.destinations
      : [data.destination].filter(Boolean)
    : prefill.destination
      ? [prefill.destination]
      : [];

  const [title, setTitle] = useState(id ? data.title : prefill.destination ? `${prefill.destination} Getaway` : '');
  const [destinations, setDestinations] = useState(initialDests);
  const [destInput, setDestInput] = useState('');
  const [departureLocation, setDepartureLocation] = useState(id ? data.departureLocation || '' : '');
  const [startDate, setStartDate] = useState(id ? day(data.startDate) : prefill.startDate || '');
  const [endDate, setEndDate] = useState(id ? day(data.endDate) : prefill.endDate || '');
  const [travelers, setTravelers] = useState(id ? String(data.travelers || 2) : prefill.travelers || '2');
  const [budget, setBudget] = useState(id ? String(data.budget ?? '') : prefill.budget || '');
  const [preferences, setPreferences] = useState(id ? data.preferences || [] : []);
  const [description, setDescription] = useState(id ? data.description || '' : '');
  const [errors, setErrors] = useState({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const addDest = () => {
    const val = destInput.trim();
    if (!val) return;
    if (!destinations.includes(val)) setDestinations((d) => [...d, val]);
    setDestInput('');
    setErrors((e) => ({ ...e, destinations: '' }));
  };

  const togglePref = (p) =>
    setPreferences((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  const submit = async (e) => {
    e.preventDefault();
    const pendingDest = destInput.trim();
    const finalDests = pendingDest && !destinations.includes(pendingDest)
      ? [...destinations, pendingDest]
      : destinations;

    const nextErrs = {};
    if (!title.trim()) nextErrs.title = 'Trip name is required.';
    if (!finalDests.length) nextErrs.destinations = 'Add at least one destination.';
    if (!startDate) nextErrs.startDate = 'Start date is required.';
    if (!endDate) nextErrs.endDate = 'End date is required.';
    if (startDate && endDate && endDate < startDate) {
      nextErrs.endDate = 'End date cannot be before start date.';
    }
    if (budget === '' || Number(budget) < 0) nextErrs.budget = 'Budget must be 0 or higher.';
    setErrors(nextErrs);
    if (Object.keys(nextErrs).length) return;

    setBusy(true);
    setNote('');
    try {
      const payload = {
        title: title.trim(),
        destination: finalDests[0],
        destinations: finalDests,
        departureLocation: departureLocation.trim() || undefined,
        travelers: Math.max(1, Number(travelers || 1)),
        preferences,
        startDate,
        endDate,
        budget: Number(budget),
        description: description.trim() || undefined,
      };
      const res = id ? await api.put(`/trips/${id}`, payload) : await api.post('/trips', payload);
      go(`/trips/${res.data._id}`, {
        state: id
          ? { toast: 'Trip updated!' }
          : { toast: 'Trip created! Adventure awaits.', celebrate: true },
      });
    } catch (err) {
      setNote(message(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form-sections" onSubmit={submit} noValidate>
      {/* SECTION 1: BASIC DETAILS */}
      <section className="form-section-card">
        <div className="form-section-head">
          <span className="form-section-badge">1</span>
          <div>
            <h2>Trip Basics</h2>
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>Name your trip, destination(s), and group size</p>
          </div>
        </div>

        <div className="form">
          <label htmlFor="tf-title">
            <span>Trip name</span>
            <input
              id="tf-title"
              value={title}
              maxLength={100}
              placeholder="e.g. Bali Island Escape"
              className={errors.title ? 'input-invalid' : undefined}
              onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <span className="field-error" role="alert">{errors.title}</span>}
          </label>

          <label htmlFor="tf-travelers">
            <span>Number of travellers</span>
            <select
              id="tf-travelers"
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Traveller' : 'Travellers'}
                </option>
              ))}
            </select>
          </label>

          <div style={{ gridColumn: '1 / -1', display: 'grid', gap: 8 }}>
            <label htmlFor="tf-dest">
              <span>Destination (add one or more stops)</span>
              <div className="row">
                <input
                  id="tf-dest"
                  value={destInput}
                  maxLength={100}
                  placeholder="Type a destination and press Add (e.g. Bali, Ubud)"
                  className={errors.destinations ? 'input-invalid' : undefined}
                  onChange={(e) => setDestInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addDest();
                    }
                  }}
                />
                <button type="button" className="btn-secondary" onClick={addDest}>
                  <Plus size={15} /> Add
                </button>
              </div>
            </label>
            {destinations.length > 0 && (
              <div className="chip-list">
                {destinations.map((d) => (
                  <span key={d} className="dest-chip">
                    {d}
                    <button
                      type="button"
                      aria-label={`Remove ${d}`}
                      onClick={() => setDestinations((list) => list.filter((x) => x !== d))}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {errors.destinations && <span className="field-error" role="alert">{errors.destinations}</span>}
          </div>
        </div>
      </section>

      {/* SECTION 2: DATES & BUDGET */}
      <section className="form-section-card">
        <div className="form-section-head">
          <span className="form-section-badge">2</span>
          <div>
            <h2>Schedule &amp; Estimated Budget</h2>
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>Choose your travel dates and planned total budget</p>
          </div>
        </div>

        <div className="form">
          <label htmlFor="tf-start">
            <span>Start date</span>
            <input
              id="tf-start"
              type="date"
              value={startDate}
              className={errors.startDate ? 'input-invalid' : undefined}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate && e.target.value > endDate) setEndDate(e.target.value);
              }}
            />
            {errors.startDate && <span className="field-error" role="alert">{errors.startDate}</span>}
          </label>

          <label htmlFor="tf-end">
            <span>End date</span>
            <input
              id="tf-end"
              type="date"
              min={startDate || undefined}
              value={endDate}
              className={errors.endDate ? 'input-invalid' : undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
            {errors.endDate && <span className="field-error" role="alert">{errors.endDate}</span>}
          </label>

          <label htmlFor="tf-budget">
            <span>Total estimated budget (₹)</span>
            <input
              id="tf-budget"
              type="number"
              min={0}
              step="0.01"
              placeholder="e.g. 60000"
              value={budget}
              className={errors.budget ? 'input-invalid' : undefined}
              onChange={(e) => setBudget(e.target.value)}
            />
            {errors.budget && <span className="field-error" role="alert">{errors.budget}</span>}
          </label>

          <label htmlFor="tf-departure">
            <span>Departure city (optional)</span>
            <input
              id="tf-departure"
              value={departureLocation}
              maxLength={100}
              placeholder="e.g. Bengaluru, Mumbai"
              onChange={(e) => setDepartureLocation(e.target.value)}
            />
          </label>
        </div>
      </section>

      {/* SECTION 3: DESCRIPTION & PREFERENCES */}
      <section className="form-section-card">
        <div className="form-section-head">
          <span className="form-section-badge">3</span>
          <div>
            <h2>Trip Description &amp; Style</h2>
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>Add notes and optional travel preferences</p>
          </div>
        </div>

        <label htmlFor="tf-desc">
          <span>Trip description (optional)</span>
          <textarea
            id="tf-desc"
            rows={3}
            value={description}
            maxLength={1000}
            placeholder="Share what you want to experience, accommodation ideas, or reminders..."
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <div style={{ display: 'grid', gap: 8 }}>
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-heading)' }}>
            Travel preferences (optional)
          </span>
          <div className="filter-pills">
            {PREFERENCES.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={preferences.includes(p)}
                className={`filter-pill ${preferences.includes(p) ? 'is-active' : ''}`}
                onClick={() => togglePref(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {note && <p className="form-alert" role="alert">{note}</p>}

        <div className="form-actions">
          <button type="submit" className="btn-sunset" disabled={busy}>
            {busy ? 'Saving…' : id ? 'Save Changes' : 'Create Trip'}
          </button>
          <Link className="button btn-secondary" to={id ? `/trips/${id}` : '/dashboard'}>
            Cancel
          </Link>
        </div>
      </section>
    </form>
  );
}

export function TripForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { data, error, reload } = useLoad(id ? `/trips/${id}` : '/auth/me');

  if (!data) return <Wait error={error} onRetry={reload} count={2} />;

  const prefill = {
    destination: searchParams.get('destination') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    travelers: searchParams.get('travelers') || '',
    budget: searchParams.get('budget') || '',
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{id ? 'Edit trip' : 'Create new trip'}</h1>
          <p className="page-head-sub">
            {id
              ? 'Update destinations, dates, travellers, or budget'
              : 'Fill out the sections below to save your trip to MongoDB'}
          </p>
        </div>
      </div>
      <TripFormBody key={id || 'new'} id={id} data={data} prefill={prefill} />
    </>
  );
}
