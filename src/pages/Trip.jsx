import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CalendarClock,
  Clock,
  Compass,
  Copy,
  ListTodo,
  MapPin,
  Navigation,
  Pencil,
  Plane,
  PlaneTakeoff,
  Plus,
  Receipt,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api, { message } from '../services/api';
import useLoad from '../hooks/useLoad';
import {
  BudgetProgress,
  BudgetRing,
  CelebrationBurst,
  ConfirmDialog,
  EmptyState,
  Form,
  Stat,
  StatusBadge,
  Wait,
  useToast,
} from '../components/ui';
import { CATEGORIES, getCategoryMeta } from '../services/categories';
import { DESTINATIONS } from '../data/catalog';
import { day, daysLabel, diffDays, money, prettyDay, status, today, total } from '../services/format';
import { getTripPhoto } from '../services/media';

const optional = { required: false };

function CategoryBadge({ category }) {
  const { icon: Icon, textColor, bg } = getCategoryMeta(category);
  return (
    <span className="cat-badge" style={{ color: textColor, backgroundColor: bg }}>
      <Icon size={14} aria-hidden="true" />
      <span>{category}</span>
    </span>
  );
}

const tooltipStyle = {
  backgroundColor: '#ffffff',
  border: '1px solid #D9CBB4',
  borderRadius: '10px',
  boxShadow: '0 8px 24px rgba(38, 61, 48, 0.1)',
  fontSize: '0.85rem',
};

export default function Trip({ section }) {
  const { id } = useParams();
  const go = useNavigate();
  const { pathname, state } = useLocation();
  const { showToast } = useToast();
  const { data: trip, error, setData, reload } = useLoad(`/trips/${id}`);

  const [editing, setEditing] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [dayFilter, setDayFilter] = useState('all');
  const [targetDayNum, setTargetDayNum] = useState(1);
  const [addingIdea, setAddingIdea] = useState('');

  useEffect(() => {
    setEditing(null);
    setDayFilter('all');
    setTargetDayNum(1);
  }, [section, id]);

  useEffect(() => {
    if (state) {
      const msg = typeof state === 'string' ? state : state.toast;
      if (msg) showToast(msg);
      if (typeof state === 'object' && state.celebrate) setCelebrating(true);
      go(pathname, { replace: true, state: null });
    }
  }, [state, pathname, go, showToast]);

  const items = useMemo(() => {
    if (!trip || !section) return [];
    return [...trip[section]].sort((a, b) =>
      (day(a.date) + (a.time || '')).localeCompare(day(b.date) + (b.time || '')),
    );
  }, [trip, section]);

  const groupedItinerary = useMemo(() => {
    if (!trip || section !== 'itinerary') return [];
    const groups = [];
    for (const item of items) {
      const dateKey = day(item.date);
      const last = groups[groups.length - 1];
      if (last && last.date === dateKey) {
        last.items.push(item);
      } else {
        groups.push({
          date: dateKey,
          dayNum: diffDays(day(trip.startDate), dateKey) + 1,
          items: [item],
        });
      }
    }
    return groups;
  }, [trip, section, items]);

  const expenseCategories = useMemo(() => {
    if (!trip?.expenses?.length) return [];
    const map = trip.expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0);
      return acc;
    }, {});
    return Object.entries(map)
      .map(([name, amount]) => ({ name, amount: Math.round(amount * 100) / 100 }))
      .sort((a, b) => b.amount - a.amount);
  }, [trip]);

  const suggestedIdeas = useMemo(() => {
    if (!trip) return [];
    const hay = `${trip.destination || ''} ${(trip.destinations || []).join(' ')} ${trip.title || ''}`.toLowerCase();
    const matched = DESTINATIONS.find(
      (d) =>
        hay.includes(d.slug) ||
        hay.includes(d.name.toLowerCase()) ||
        hay.includes(d.country.toLowerCase()),
    );
    const existingTitles = new Set((trip.itinerary || []).map((i) => i.title.toLowerCase()));
    const pool = matched
      ? [
          { title: matched.activities?.[0] || `Explore ${matched.name}`, location: matched.attractions?.[0] || matched.name, time: '09:30', estimatedCost: 1200 },
          { title: matched.activities?.[1] || `Iconic tour in ${matched.name}`, location: matched.attractions?.[1] || matched.name, time: '14:00', estimatedCost: 2200 },
          { title: matched.activities?.[2] || `Sunset spot in ${matched.name}`, location: matched.attractions?.[2] || matched.name, time: '17:30', estimatedCost: 1500 },
          { title: matched.activities?.[3] || `Local food walk in ${matched.name}`, location: matched.name, time: '19:30', estimatedCost: 900 },
        ]
      : [
          { title: 'Arrival check-in & neighbourhood stroll', location: trip.destination, time: '14:00', estimatedCost: 0 },
          { title: 'Signature city landmark visit', location: trip.destination, time: '10:00', estimatedCost: 1200 },
          { title: 'Sunset viewpoint & local dinner', location: trip.destination, time: '18:00', estimatedCost: 1800 },
          { title: 'Morning market & souvenir walk', location: trip.destination, time: '09:30', estimatedCost: 800 },
        ];
    return pool.filter((idea) => !existingTitles.has(idea.title.toLowerCase()));
  }, [trip]);

  if (!trip) return <Wait error={error} onRetry={reload} count={4} />;

  const actualSpent = total(trip.expenses);
  const estimatedItineraryCost = trip.itinerary.reduce(
    (sum, item) => sum + Number(item.estimatedCost || 0),
    0,
  );
  const startIso = day(trip.startDate);
  const endIso = day(trip.endDate);
  const tripDays = Math.max(1, diffDays(startIso, endIso) + 1);
  const nowIso = today();
  const tripStatus = status(trip);
  const journeyPct =
    tripStatus === 'Upcoming'
      ? 0
      : tripStatus === 'Completed'
        ? 100
        : Math.min(100, Math.max(5, Math.round(((diffDays(startIso, nowIso) + 1) / tripDays) * 100)));

  const activities = section === 'itinerary';
  const url = `/trips/${id}/${section}`;

  const fields = activities
    ? [
        ['title', 'Activity name', 'text', { placeholder: 'e.g. Visit Fushimi Inari', maxLength: 100 }],
        ['location', 'Location', 'text', { ...optional, placeholder: 'Optional address or place', maxLength: 100 }],
        ['date', 'Date', 'date', { min: startIso, max: endIso }],
        ['time', 'Time', 'time'],
        ['estimatedCost', 'Estimated cost (₹)', 'number', { ...optional, min: 0, step: '0.01', placeholder: '0' }],
        ['notes', 'Description', 'text', { ...optional, placeholder: 'Optional details or booking tips', maxLength: 500 }],
      ]
    : [
        ['title', 'Expense', 'text', { placeholder: 'e.g. Hotel or train pass', maxLength: 100 }],
        ['amount', 'Amount (₹)', 'number', { min: 0.01, step: '0.01', placeholder: '0.00' }],
        ['category', 'Category', CATEGORIES],
        ['date', 'Date', 'date'],
        ['notes', 'Notes', 'text', { ...optional, placeholder: 'Optional note', maxLength: 500 }],
      ];

  const validateSection = (values) => {
    const errs = {};
    if (activities && values.date && (values.date < startIso || values.date > endIso)) {
      errs.date = `Activity date must be between ${prettyDay(startIso)} and ${prettyDay(endIso)}.`;
    }
    return errs;
  };

  const save = async (values) => {
    const payload = activities
      ? { ...values, estimatedCost: Number(values.estimatedCost || 0) }
      : values;
    const res = editing
      ? await api.put(`${url}/${editing._id}`, payload)
      : await api.post(url, payload);
    setData(res.data);
    showToast(editing ? 'Changes saved' : activities ? 'Activity added' : 'Expense added');
    setEditing(null);
  };

  const quickAddIdea = async (idea) => {
    const [y, m, dt] = startIso.split('-').map(Number);
    const targetIso = new Date(Date.UTC(y, m - 1, dt + (targetDayNum - 1))).toISOString().slice(0, 10);
    setAddingIdea(idea.title);
    try {
      const res = await api.post(`/trips/${id}/itinerary`, {
        title: idea.title.slice(0, 100),
        location: (idea.location || '').slice(0, 100),
        date: targetIso,
        time: idea.time,
        estimatedCost: idea.estimatedCost,
        notes: 'Quick-added from TripMate suggestions',
      });
      setData(res.data);
      showToast(`Added to Day ${targetDayNum}`);
    } catch (err) {
      showToast(message(err), 'error');
    } finally {
      setAddingIdea('');
    }
  };

  const copySummary = async () => {
    const lines = [
      `${trip.title} — ${trip.destination}`,
      `${prettyDay(trip.startDate)} to ${prettyDay(trip.endDate)} (${trip.travelers || 1} travellers)`,
      `Budget: ₹${money(trip.budget)} | Actual spent: ₹${money(actualSpent)}`,
      '',
      ...(trip.itinerary || []).map(
        (x) => `• ${prettyDay(x.date)} ${x.time || ''} — ${x.title}${x.location ? ` (${x.location})` : ''}`,
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Trip summary copied to clipboard');
    } catch {
      showToast('Could not access clipboard', 'error');
    }
  };

  const askRemove = ({ title, body, path, after }) => {
    setConfirmState({
      title,
      body,
      onConfirm: async () => {
        setDeleting(true);
        try {
          const res = await api.delete(path);
          setConfirmState(null);
          after(res.data);
        } catch (e) {
          showToast(message(e), 'error');
          setConfirmState(null);
        } finally {
          setDeleting(false);
        }
      },
    });
  };

  const startEdit = (item) => {
    setEditing(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const routeDisplay =
    trip.destinations?.length > 1 ? trip.destinations.join(' → ') : trip.destination;

  return (
    <>
      <CelebrationBurst active={celebrating} onDone={() => setCelebrating(false)} />

      <Link className="back-link" to="/dashboard">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to My Trips
      </Link>

      <header className="trip-banner">
        <img
          src={getTripPhoto(trip)}
          alt={routeDisplay || trip.title}
          className="trip-banner-photo"
        />
        <div className="trip-banner-scrim" aria-hidden="true" />

        <div>
          <div className="trip-banner-badges">
            <StatusBadge trip={trip} />
            <span className="trip-card-days">
              <Clock size={12} aria-hidden="true" />
              {daysLabel(trip)}
            </span>
          </div>
          <h1>{trip.title}</h1>
          <div className="trip-banner-meta">
            <span>
              <MapPin size={15} aria-hidden="true" />
              {routeDisplay}
            </span>
            {trip.departureLocation && (
              <span>
                <PlaneTakeoff size={15} aria-hidden="true" />
                From {trip.departureLocation}
              </span>
            )}
            <span>
              <Calendar size={15} aria-hidden="true" />
              {prettyDay(trip.startDate)} – {prettyDay(trip.endDate)} ({tripDays} {tripDays === 1 ? 'day' : 'days'})
            </span>
            <span>
              <Users size={15} aria-hidden="true" />
              {trip.travelers || 2} {(trip.travelers || 2) === 1 ? 'traveller' : 'travellers'}
            </span>
          </div>
        </div>

        <div className="trip-banner-actions">
          <Link className="button hero-btn-primary btn-sm" to={`/trips/${id}/edit`}>
            <Pencil size={14} aria-hidden="true" />
            Edit trip
          </Link>
          <button
            type="button"
            className="btn-danger btn-sm"
            onClick={() =>
              askRemove({
                title: `Delete "${trip.title}"?`,
                body: 'This will permanently remove the trip, its itinerary, and all recorded expenses.',
                path: `/trips/${id}`,
                after: () => {
                  showToast('Trip deleted');
                  go('/dashboard');
                },
              })
            }
          >
            <Trash2 size={14} aria-hidden="true" />
            Delete trip
          </button>
        </div>
      </header>

      <nav className="trip-tabs" aria-label="Trip sections">
        <NavLink to={`/trips/${id}`} end className="trip-tab">
          <Compass size={16} aria-hidden="true" />
          <span>Overview</span>
        </NavLink>
        <NavLink to={`/trips/${id}/itinerary`} className="trip-tab">
          <CalendarClock size={16} aria-hidden="true" />
          <span>Itinerary</span>
          <span className="tab-count">{trip.itinerary.length}</span>
        </NavLink>
        <NavLink to={`/trips/${id}/expenses`} className="trip-tab">
          <Receipt size={16} aria-hidden="true" />
          <span>Expenses</span>
          <span className="tab-count">{trip.expenses.length}</span>
        </NavLink>
      </nav>

      {!section && (
        <>
          <div className="stats-grid">
            <Stat label="Total budget" animateNumber={trip.budget} format={(n) => `₹${money(n)}`} icon={Wallet} />
            <Stat label="Estimated itinerary" animateNumber={estimatedItineraryCost} format={(n) => `₹${money(n)}`} icon={ListTodo} />
            <Stat label="Actual expenses" animateNumber={actualSpent} format={(n) => `₹${money(n)}`} icon={Receipt} />
            <Stat
              label="Remaining budget"
              animateNumber={trip.budget - actualSpent}
              format={(n) => `₹${money(n)}`}
              bad={actualSpent > trip.budget}
              icon={Wallet}
            />
          </div>

          <div className="overview-grid">
            <section className="card overview-card">
              <h2>Budget overview</h2>
              <BudgetRing trip={trip} />
              <div className="quick-links">
                <Link className="button btn-secondary btn-sm" to={`/trips/${id}/expenses`}>
                  <Receipt size={14} aria-hidden="true" />
                  Expense Management ({trip.expenses.length})
                </Link>
                <Link className="button btn-secondary btn-sm" to={`/trips/${id}/itinerary`}>
                  <ListTodo size={14} aria-hidden="true" />
                  Day-wise Itinerary ({trip.itinerary.length})
                </Link>
                <button type="button" className="btn-secondary btn-sm" onClick={copySummary}>
                  <Copy size={14} aria-hidden="true" />
                  Copy summary
                </button>
              </div>
            </section>

            <section className="card overview-card">
              <h2>Trip progress &amp; details</h2>
              <div className="progress">
                <div className="progress-meta">
                  <span>Journey timeline ({tripStatus})</span>
                  <strong>{journeyPct}%</strong>
                </div>
                <div className="progress-track" role="progressbar" aria-valuenow={journeyPct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="progress-fill" style={{ width: `${journeyPct}%` }} />
                </div>
              </div>
              {trip.destinations?.length > 1 && (
                <div className="chip-list">
                  {trip.destinations.map((d) => (
                    <span key={d} className="dest-chip">{d}</span>
                  ))}
                </div>
              )}
              {trip.preferences?.length > 0 && (
                <div className="filter-pills">
                  {trip.preferences.map((p) => (
                    <span key={p} className="tag">{p}</span>
                  ))}
                </div>
              )}
              <p className={trip.description ? '' : 'muted'}>
                {trip.description || 'No description added yet. Use "Edit trip" to add notes.'}
              </p>
            </section>
          </div>
        </>
      )}

      {section === 'expenses' && (
        <>
          <section className="boarding-pass" aria-label="Expense management summary">
            <div className="boarding-main">
              <div className="boarding-header">
                <span className="boarding-header-left">
                  <Plane size={15} aria-hidden="true" />
                  TripMate Expense Pass
                </span>
                <span>{routeDisplay}</span>
              </div>
              <div className="boarding-body">
                <div className="boarding-route">
                  <div className="boarding-metric">
                    <span>Total Budget</span>
                    <strong>₹{money(trip.budget)}</strong>
                  </div>
                  <div className="boarding-flight-line" aria-hidden="true">
                    <span className="boarding-dash" />
                    <Plane size={18} />
                    <span className="boarding-dash" />
                  </div>
                  <div className="boarding-metric">
                    <span>Actual Expenses</span>
                    <strong>₹{money(actualSpent)}</strong>
                  </div>
                </div>
                <BudgetProgress trip={trip} />
              </div>
            </div>

            <div className="boarding-stub">
              <div className="boarding-stub-grid">
                <div className="boarding-stub-item">
                  <span>{actualSpent > trip.budget ? 'Over budget' : 'Remaining'}</span>
                  <strong className={actualSpent > trip.budget ? 'error' : ''}>
                    ₹{money(Math.abs(trip.budget - actualSpent))}
                  </strong>
                </div>
                <div className="boarding-stub-item">
                  <span>Estimated Costs</span>
                  <strong>₹{money(estimatedItineraryCost)}</strong>
                </div>
                <div className="boarding-stub-item">
                  <span>Entries</span>
                  <strong>{trip.expenses.length}</strong>
                </div>
                <div className="boarding-stub-item">
                  <span>Status</span>
                  <strong className={actualSpent > trip.budget ? 'error' : ''}>
                    {actualSpent > trip.budget ? 'Over' : 'On track'}
                  </strong>
                </div>
              </div>
              <div className="boarding-barcode" aria-hidden="true" />
            </div>
          </section>

          {(expenseCategories.length > 0 || estimatedItineraryCost > 0) && (
            <div className="analytics-grid" style={{ marginBottom: 20 }}>
              {expenseCategories.length > 0 && (
                <section className="card chart-card">
                  <div className="chart-head">
                    <h2>Expenses by category</h2>
                  </div>
                  <div className="chart-box">
                    <ResponsiveContainer width="100%" height={230}>
                      <PieChart>
                        <Pie
                          data={expenseCategories}
                          dataKey="amount"
                          nameKey="name"
                          innerRadius={45}
                          outerRadius={78}
                          paddingAngle={2}
                        >
                          {expenseCategories.map((c) => (
                            <Cell key={c.name} fill={getCategoryMeta(c.name).color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val) => `₹${money(val)}`} contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              )}

              <section className="card chart-card">
                <div className="chart-head">
                  <h2>Budget vs Estimated vs Actual</h2>
                </div>
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={230}>
                    <BarChart
                      data={[
                        {
                          name: 'Trip totals',
                          Budget: trip.budget,
                          Estimated: estimatedItineraryCost,
                          Actual: actualSpent,
                        },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7DDCD" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#77776F' }} />
                      <YAxis width={60} tick={{ fontSize: 12, fill: '#77776F' }} tickFormatter={money} />
                      <Tooltip formatter={(val) => `₹${money(val)}`} contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                      <Bar dataKey="Budget" fill="#263D30" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Estimated" fill="#B67C51" radius={[6, 6, 0, 0]} />
                      <Bar
                        dataKey="Actual"
                        fill={actualSpent > trip.budget ? '#A63A32' : '#71836B'}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {section && (
        <>
          {editing && (
            <div className="editing-banner">
              <span>Editing {activities ? 'activity' : 'expense'}: {editing.title}</span>
            </div>
          )}

          <Form
            key={`${section}-${editing?._id || items.length}`}
            fields={fields}
            initial={
              editing
                ? { ...editing, date: day(editing.date), estimatedCost: editing.estimatedCost ?? '' }
                : { date: startIso }
            }
            validate={validateSection}
            onSubmit={save}
            button={editing ? 'Save changes' : activities ? 'Add activity' : 'Add expense'}
            secondaryAction={
              editing && (
                <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>
                  Cancel edit
                </button>
              )
            }
          />

          {activities && suggestedIdeas.length > 0 && (
            <section className="quick-ideas-box" aria-label="Quick-add activity suggestions">
              <div className="quick-ideas-head">
                <div>
                  <strong style={{ color: 'var(--ocean-deep)', fontSize: 'var(--text-sm)' }}>
                    <Sparkles size={14} style={{ color: 'var(--teal)', verticalAlign: 'text-bottom', marginRight: 6 }} />
                    Quick-add suggested stops for {trip.destination}
                  </strong>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)' }}>
                  <span>Add to</span>
                  <select
                    className="sort-select"
                    style={{ minWidth: 110 }}
                    value={targetDayNum}
                    onChange={(e) => setTargetDayNum(Number(e.target.value))}
                  >
                    {Array.from({ length: tripDays }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        Day {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="ideas-grid">
                {suggestedIdeas.map((idea) => (
                  <div key={idea.title} className="idea-card">
                    <div>
                      <h4>{idea.title}</h4>
                      <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                        {idea.location} · {idea.time}
                      </span>
                    </div>
                    <div className="idea-card-footer">
                      <span className="est-cost-pill">
                        {idea.estimatedCost > 0 ? `Est. ₹${money(idea.estimatedCost)}` : 'Free'}
                      </span>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={addingIdea === idea.title}
                        onClick={() => quickAddIdea(idea)}
                      >
                        <Plus size={13} />
                        {addingIdea === idea.title ? 'Adding…' : `Day ${targetDayNum}`}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!items.length ? (
            <EmptyState
              icon={activities ? CalendarClock : Receipt}
              title={activities ? 'No itinerary activities yet' : 'No expenses recorded yet'}
              description={
                activities
                  ? 'Add your first activity above or tap any suggested stop to build Day 1 in one click.'
                  : 'Log your first expense above to track spending against your budget.'
              }
            />
          ) : activities ? (
            <>
              {groupedItinerary.length > 1 && (
                <div className="filter-pills" style={{ marginTop: 18 }} role="group" aria-label="Filter by day">
                  <button
                    type="button"
                    className={`pill-btn${dayFilter === 'all' ? ' is-active' : ''}`}
                    onClick={() => setDayFilter('all')}
                  >
                    All days ({groupedItinerary.length})
                  </button>
                  {groupedItinerary.map((g) => (
                    <button
                      key={g.date}
                      type="button"
                      className={`pill-btn${dayFilter === String(g.dayNum) ? ' is-active' : ''}`}
                      onClick={() => setDayFilter(String(g.dayNum))}
                    >
                      Day {g.dayNum}
                    </button>
                  ))}
                </div>
              )}

              <div className="timeline-groups">
                {groupedItinerary
                  .filter((g) => dayFilter === 'all' || String(g.dayNum) === dayFilter)
                  .map((group) => {
                    const dayCost = group.items.reduce((sum, it) => sum + Number(it.estimatedCost || 0), 0);
                    return (
                      <section
                        key={group.date}
                        className="route-day"
                        aria-label={`Day ${group.dayNum}, ${prettyDay(group.date)}`}
                      >
                        <div className="timeline-day-head">
                          <div className="timeline-day-title">
                            <span className="day-pill">
                              <Navigation size={12} aria-hidden="true" />
                              Day {group.dayNum}
                            </span>
                            <h2>{prettyDay(group.date)}</h2>
                          </div>
                          <div className="row" style={{ gap: 8 }}>
                            {dayCost > 0 && (
                              <span className="day-cost-pill">
                                Est. ₹{money(dayCost)}
                              </span>
                            )}
                            <span className="muted">
                              {group.items.length} {group.items.length === 1 ? 'stop' : 'stops'}
                            </span>
                          </div>
                        </div>

                  <div className="timeline-list">
                    {group.items.map((x, idx) => (
                      <article key={x._id} className="timeline-item">
                        <span className="route-waypoint" aria-hidden="true">{idx + 1}</span>
                        <div className="timeline-item-main">
                          <div className="timeline-item-top">
                            <span className="time-pill">
                              <Clock size={12} aria-hidden="true" />
                              {x.time}
                            </span>
                            <h3>{x.title}</h3>
                            {Number(x.estimatedCost) > 0 && (
                              <span className="est-cost-pill">
                                Est. ₹{money(x.estimatedCost)}
                              </span>
                            )}
                          </div>
                          {x.location && (
                            <p className="timeline-loc">
                              <MapPin size={14} aria-hidden="true" />
                              {x.location}
                            </p>
                          )}
                          {x.notes && <p className="timeline-notes">{x.notes}</p>}
                        </div>

                        <div className="item-actions">
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            aria-label={`Edit ${x.title}`}
                            onClick={() => startEdit(x)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn-danger btn-sm"
                            aria-label={`Delete ${x.title}`}
                            onClick={() =>
                              askRemove({
                                title: `Delete "${x.title}"?`,
                                body: 'This activity will be removed from your itinerary.',
                                path: `${url}/${x._id}`,
                                after: (t) => {
                                  setData(t);
                                  setEditing(null);
                                  showToast('Activity deleted');
                                },
                              })
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        </article>
                      ))}
                    </div>
                  </section>
                    );
                  })}
              </div>
            </>
          ) : (
            <>
              <div className="card expense-table-wrap">
                <table className="expense-table">
                  <thead>
                    <tr>
                      <th>Expense</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((x) => (
                      <tr key={x._id}>
                        <td>
                          <div className="expense-title">{x.title}</div>
                          {x.notes && <div className="expense-notes">{x.notes}</div>}
                        </td>
                        <td>
                          <CategoryBadge category={x.category} />
                        </td>
                        <td className="muted">{prettyDay(x.date)}</td>
                        <td className="expense-amount">₹{money(x.amount)}</td>
                        <td>
                          <div className="item-actions">
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              aria-label={`Edit ${x.title}`}
                              onClick={() => startEdit(x)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn-danger btn-sm"
                              aria-label={`Delete ${x.title}`}
                              onClick={() =>
                                askRemove({
                                  title: `Delete "${x.title}"?`,
                                  body: 'This expense will be removed from your trip budget.',
                                  path: `${url}/${x._id}`,
                                  after: (t) => {
                                    setData(t);
                                    setEditing(null);
                                    showToast('Expense deleted');
                                  },
                                })
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="expense-cards">
                {items.map((x) => (
                  <article key={x._id} className="card expense-card">
                    <div className="expense-card-top">
                      <div>
                        <div className="expense-title">{x.title}</div>
                        <p className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                          {prettyDay(x.date)}
                        </p>
                      </div>
                      <span className="expense-amount">₹{money(x.amount)}</span>
                    </div>

                    {x.notes && <p className="timeline-notes">{x.notes}</p>}

                    <div className="expense-card-bottom">
                      <CategoryBadge category={x.category} />
                      <div className="item-actions">
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          aria-label={`Edit ${x.title}`}
                          onClick={() => startEdit(x)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          aria-label={`Delete ${x.title}`}
                          onClick={() =>
                            askRemove({
                              title: `Delete "${x.title}"?`,
                              body: 'This expense will be removed from your trip budget.',
                              path: `${url}/${x._id}`,
                              after: (t) => {
                                setData(t);
                                setEditing(null);
                                showToast('Expense deleted');
                              },
                            })
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title}
        body={confirmState?.body}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => !deleting && setConfirmState(null)}
      />
    </>
  );
}
