import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  Info,
  MapPin,
  Pencil,
  RefreshCw,
  Trash2,
  TriangleAlert,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/Auth';
import { message } from '../services/api';
import { budgetStats, day, daysLabel, money, prettyDay, status } from '../services/format';
import { getTripPhoto } from '../services/media';

/* ---------------- Toasts ---------------- */
const ToastContext = createContext({ showToast: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, text, type }]);
    if (duration > 0) {
      setTimeout(() => dismiss(id), duration);
    }
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toasts.length > 0 && (
        <div className="toast-stack" aria-live="polite" aria-atomic="false">
          {toasts.map((t) => {
            const Icon = t.type === 'error' ? AlertCircle : t.type === 'info' ? Info : CheckCircle2;
            return (
              <div key={t.id} className={`toast toast--${t.type}`} role="status">
                <Icon size={18} aria-hidden="true" />
                <span>{t.text}</span>
                <button
                  type="button"
                  className="toast-close"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(t.id)}
                >
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}

/* ---------------- Confirm Dialog ---------------- */
export function ConfirmDialog({
  open,
  title = 'Are you sure?',
  body = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel?.();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-body"
      >
        <div className="modal-header">
          <div className="modal-icon" aria-hidden="true">
            <TriangleAlert size={20} />
          </div>
          <div>
            <h2 id="confirm-dialog-title">{title}</h2>
            <p id="confirm-dialog-body" className="modal-body">{body}</p>
          </div>
        </div>
        <div className="modal-actions">
          <button
            ref={cancelRef}
            type="button"
            className="btn-secondary"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? 'btn-danger' : 'btn-primary'}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Skeleton, Wait & Empty States ---------------- */
export function SkeletonGrid({ count = 4 }) {
  return (
    <div aria-busy="true" aria-label="Loading content">
      <div className="skeleton skeleton-title" />
      <div className="grid">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="card skeleton-card">
            <div className="skeleton skeleton-line" style={{ width: '40%' }} />
            <div className="skeleton skeleton-line" style={{ width: '75%', height: 22 }} />
            <div className="skeleton skeleton-line" style={{ width: '60%', marginBottom: 0 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Wait({ error, onRetry, count = 4 }) {
  if (error) {
    return (
      <div className="state-card state-card--error" role="alert">
        <div className="state-icon" aria-hidden="true">
          <AlertCircle size={22} />
        </div>
        <h3>Something went wrong</h3>
        <p>{error}</p>
        {onRetry && (
          <button type="button" className="btn-secondary" onClick={onRetry}>
            <RefreshCw size={16} />
            Retry
          </button>
        )}
      </div>
    );
  }
  return <SkeletonGrid count={count} />;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="state-card">
      {Icon && (
        <div className="state-icon" aria-hidden="true">
          <Icon size={22} />
        </div>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

/* ---------------- Animated Counters, Countdown, Ring & Celebration ---------------- */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function AnimatedNumber({ value, format = (n) => Math.round(n).toString(), duration = 600 }) {
  const target = Number(value || 0);
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(target);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return <>{format(display)}</>;
}

function getTimeParts(isoDate, endOfDay = false) {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = endOfDay
    ? new Date(y, m - 1, d, 23, 59, 59).getTime()
    : new Date(y, m - 1, d, 0, 0, 0).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    diff,
    days: Math.floor(diff / 864e5),
    hours: Math.floor((diff / 36e5) % 24),
    minutes: Math.floor((diff / 6e4) % 60),
    seconds: Math.floor((diff / 1e3) % 60),
  };
}

export function LiveCountdown({ trip }) {
  const tripStatus = status(trip);
  const isOngoing = tripStatus === 'Ongoing';
  const targetIso = isOngoing ? day(trip.endDate) : day(trip.startDate);

  const [parts, setParts] = useState(() => getTimeParts(targetIso, isOngoing));

  useEffect(() => {
    setParts(getTimeParts(targetIso, isOngoing));
    const id = setInterval(() => setParts(getTimeParts(targetIso, isOngoing)), 1000);
    return () => clearInterval(id);
  }, [targetIso, isOngoing]);

  if (!parts || tripStatus === 'Completed') {
    return <span className="countdown-ended">Trip completed</span>;
  }

  const units = [
    ['Days', parts.days],
    ['Hrs', parts.hours],
    ['Min', parts.minutes],
    ['Sec', parts.seconds],
  ];

  return (
    <div className="countdown-grid" aria-label={isOngoing ? 'Time left in trip' : 'Countdown to departure'}>
      {units.map(([label, num]) => (
        <div key={label} className="countdown-box">
          <strong>{String(num).padStart(2, '0')}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

export function BudgetRing({ trip, size = 156, stroke = 13 }) {
  const { budget, spent, remaining, pct, barPct, over, near } = budgetStats(trip);
  const [animatedPct, setAnimatedPct] = useState(() => (prefersReducedMotion() ? barPct : 0));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setAnimatedPct(barPct);
      return;
    }
    const id = requestAnimationFrame(() => setAnimatedPct(barPct));
    return () => cancelAnimationFrame(id);
  }, [barPct]);

  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (animatedPct / 100) * circ;
  const ringColor = over ? '#C13515' : near ? '#E07912' : '#FF385C';

  return (
    <div className="budget-ring-wrap">
      <div
        className="budget-ring"
        style={{ width: size, height: size }}
        role="progressbar"
        aria-valuenow={barPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Trip budget used"
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle
            className="budget-ring-track"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
          />
          <circle
            className="budget-ring-fill"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            stroke={ringColor}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="budget-ring-center">
          <strong>{budget > 0 ? `${pct}%` : '—'}</strong>
          <span>{over ? 'Over' : 'Used'}</span>
        </div>
      </div>

      <div className="budget-ring-stats">
        <div>
          <span className="muted">Planned budget</span>
          <strong>{money(budget)}</strong>
        </div>
        <div>
          <span className="muted">Total spent</span>
          <strong>{money(spent)}</strong>
        </div>
        <div>
          <span className="muted">{over ? 'Over budget' : 'Remaining'}</span>
          <strong className={over ? 'error' : ''}>{money(Math.abs(remaining))}</strong>
        </div>
      </div>
    </div>
  );
}

const CONFETTI_COLORS = ['#0077b6', '#00b4d8', '#f97316', '#fbbf24', '#0d8a6a'];

export function CelebrationBurst({ active, onDone }) {
  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      onDone?.();
      return;
    }
    const timer = setTimeout(() => onDone?.(), 2400);
    return () => clearTimeout(timer);
  }, [active, onDone]);

  if (!active || prefersReducedMotion()) return null;

  return (
    <div className="celebration-layer" aria-hidden="true">
      {Array.from({ length: 24 }).map((_, i) => {
        const left = `${4 + ((i * 37) % 92)}%`;
        const delay = `${(i % 6) * 0.08}s`;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const rotate = `${(i * 43) % 360}deg`;
        return (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left,
              backgroundColor: color,
              animationDelay: delay,
              transform: `rotate(${rotate})`,
            }}
          />
        );
      })}
    </div>
  );
}

/* ---------------- Core Cards & Forms ---------------- */
export function StatusBadge({ trip }) {
  const s = status(trip);
  return <span className={`status-badge status-badge--${s.toLowerCase()}`}>{s}</span>;
}

export function BudgetProgress({ trip }) {
  const { budget, spent, pct, barPct, over, near } = budgetStats(trip);
  const [fillPct, setFillPct] = useState(() => (prefersReducedMotion() ? barPct : 0));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setFillPct(barPct);
      return;
    }
    const id = requestAnimationFrame(() => setFillPct(barPct));
    return () => cancelAnimationFrame(id);
  }, [barPct]);

  const fillClass = over
    ? 'progress-fill progress-fill--danger'
    : near
      ? 'progress-fill progress-fill--warn'
      : 'progress-fill';

  return (
    <div className="progress">
      <div className="progress-meta">
        <span>
          Spent <strong>{money(spent)}</strong> of {money(budget)}
        </span>
        <strong>{budget > 0 ? `${pct}%` : 'No budget'}</strong>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={barPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Budget used"
      >
        <div className={fillClass} style={{ width: `${fillPct}%` }} />
      </div>
    </div>
  );
}

export function Stat({ label, value, bad, icon: Icon, animateNumber, format }) {
  return (
    <div className="card stat-card">
      <div className="stat-head">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon ${bad ? 'stat-icon--bad' : ''}`} aria-hidden="true">
            <Icon size={16} />
          </span>
        )}
      </div>
      <strong className={`stat-value ${bad ? 'error' : ''}`}>
        {typeof animateNumber === 'number' ? (
          <AnimatedNumber value={animateNumber} format={format} />
        ) : (
          value
        )}
      </strong>
    </div>
  );
}

export function TripCard({ trip, onDelete }) {
  const photo = getTripPhoto(trip);
  const routeLabel =
    trip.destinations?.length > 1 ? trip.destinations.join(' → ') : trip.destination;
  return (
    <article className="card trip-card">
      <Link className="trip-card-media" to={`/trips/${trip._id}`}>
        <img
          src={photo}
          alt={routeLabel || trip.title}
          className="trip-card-photo"
          loading="lazy"
        />
        <div className="trip-card-scrim" aria-hidden="true" />
        <div className="trip-card-top">
          <StatusBadge trip={trip} />
          <span className="trip-card-days">
            <Clock size={12} aria-hidden="true" />
            {daysLabel(trip)}
          </span>
        </div>
        <div className="trip-card-caption">
          <h3 className="trip-card-title">{trip.title}</h3>
          <p className="trip-card-dest">
            <MapPin size={14} aria-hidden="true" />
            {routeLabel}
          </p>
        </div>
      </Link>

      <div className="trip-card-body">
        <div className="trip-card-meta-list">
          <div className="trip-card-dates">
            <Calendar size={14} aria-hidden="true" />
            <span>{prettyDay(trip.startDate)} – {prettyDay(trip.endDate)}</span>
          </div>
          <div className="trip-card-submeta">
            <span>
              <Users size={13} aria-hidden="true" />
              {trip.travelers || 2} {(trip.travelers || 2) === 1 ? 'traveller' : 'travellers'}
            </span>
            <strong>Budget: ₹{money(trip.budget)}</strong>
          </div>
        </div>

        <BudgetProgress trip={trip} />

        <div className="trip-card-actions">
          <Link className="button btn-sunset btn-sm" style={{ flex: 1 }} to={`/trips/${trip._id}`}>
            View Trip
          </Link>
          <Link
            className="button btn-secondary btn-sm"
            aria-label={`Edit ${trip.title}`}
            to={`/trips/${trip._id}/edit`}
          >
            <Pencil size={14} />
          </Link>
          {onDelete && (
            <button
              type="button"
              className="btn-danger btn-sm"
              aria-label={`Delete ${trip.title}`}
              onClick={() => onDelete(trip)}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

// fields: [name, label, type, extra props (object or function(values))].
export function Form({ fields, initial = {}, button, onSubmit, validate, secondaryAction }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  const runValidation = (nextValues) => {
    const nextErrors = {};
    for (const [name, label, type = 'text', extra] of fields) {
      const cfg = typeof extra === 'function' ? extra(nextValues) : extra;
      const props = { required: true, ...cfg };
      const raw = nextValues[name] ?? '';
      const str = String(raw).trim();

      if (props.required && !str) {
        nextErrors[name] = `${label} is required.`;
        continue;
      }
      if (!str) continue;

      if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
        nextErrors[name] = 'Enter a valid email address.';
      } else if (props.minLength && str.length < props.minLength) {
        nextErrors[name] = `${label} must be at least ${props.minLength} characters.`;
      } else if (type === 'number') {
        const num = Number(raw);
        if (Number.isNaN(num)) {
          nextErrors[name] = `${label} must be a valid number.`;
        } else if (props.min !== undefined && num < Number(props.min)) {
          nextErrors[name] = `${label} must be at least ${props.min}.`;
        }
      }
    }
    if (validate) {
      Object.assign(nextErrors, validate(nextValues));
    }
    return nextErrors;
  };

  const handleChange = (name, val) => {
    const next = { ...values, [name]: val };
    setValues(next);
    if (Object.keys(touched).length > 0) {
      setErrors(runValidation(next));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(runValidation(values));
  };

  const submit = async (e) => {
    e.preventDefault();
    const allTouched = Object.fromEntries(fields.map(([name]) => [name, true]));
    setTouched(allTouched);
    const nextErrors = runValidation(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    setSlow(false);
    setNote('');
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    try {
      await onSubmit(values);
    } catch (err) {
      setNote(message(err));
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      {fields.map(([name, label, type = 'text', extra]) => {
        const cfg = typeof extra === 'function' ? extra(values) : extra;
        const fieldError = touched[name] ? errors[name] : '';
        const errId = `${name}-error`;
        const props = {
          required: true,
          ...cfg,
          id: name,
          value: values[name] ?? '',
          'aria-invalid': fieldError ? 'true' : undefined,
          'aria-describedby': fieldError ? errId : undefined,
          className: fieldError ? 'input-invalid' : undefined,
          onChange: (e) => handleChange(name, e.target.value),
          onBlur: () => handleBlur(name),
        };
        return (
          <label key={name} htmlFor={name}>
            <span>{label}</span>
            {Array.isArray(type) ? (
              <select {...props}>
                <option value="">Choose {label.toLowerCase()}</option>
                {type.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input type={type} {...props} />
            )}
            {fieldError && (
              <span id={errId} className="field-error" role="alert">
                {fieldError}
              </span>
            )}
          </label>
        );
      })}
      {note && <p className="form-alert" role="alert">{note}</p>}
      {busy && slow && (
        <p className="form-slow-hint" role="status">
          <Clock size={14} aria-hidden="true" />
          Waking up server… the first request after idle can take ~30 seconds.
        </p>
      )}
      <div className="form-actions">
        <button type="submit" disabled={busy}>{busy ? 'Saving…' : button}</button>
        {secondaryAction}
      </div>
    </form>
  );
}

export function SaveDestinationButton({ slug, name, variant = 'icon' }) {
  const { user, savedDestinations, toggleSavedDestination } = useAuth();
  const { showToast } = useToast();
  const go = useNavigate();
  const [busy, setBusy] = useState(false);

  const isSaved = savedDestinations.includes(slug);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Log in to save destinations to your wishlist', 'info');
      go('/login', { state: { from: `/destinations/${slug}` } });
      return;
    }
    setBusy(true);
    try {
      const saved = await toggleSavedDestination(slug);
      showToast(saved ? `Saved ${name} to your wishlist` : `Removed ${name} from saved`);
    } catch (err) {
      showToast(message(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        className={`btn-secondary ${isSaved ? 'is-saved-btn' : ''}`}
        disabled={busy}
        aria-pressed={isSaved}
        onClick={handleClick}
      >
        <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        <span>{isSaved ? 'Saved' : 'Save destination'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`save-heart-btn ${isSaved ? 'is-saved' : ''}`}
      aria-label={isSaved ? `Remove ${name} from saved destinations` : `Save ${name}`}
      aria-pressed={isSaved}
      disabled={busy}
      onClick={handleClick}
    >
      <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
    </button>
  );
}

export function DestinationCard({ dest }) {
  return (
    <article className="dest-card">
      <div className="dest-photo-wrap">
        <Link
          to={`/destinations/${dest.slug}`}
          className="dest-photo-link"
          aria-label={`Explore ${dest.name}, ${dest.country}`}
        >
          <img
            src={dest.image}
            alt={dest.alt || `${dest.name}, ${dest.country}`}
            className="dest-photo"
            loading="lazy"
          />
        </Link>
        <div className="dest-badge-row">
          <span className="dest-region">{dest.popularity || dest.region}</span>
          <SaveDestinationButton slug={dest.slug} name={dest.name} />
        </div>
      </div>

      <Link to={`/destinations/${dest.slug}`} className="dest-body">
        <div className="dest-title-row">
          <h3>
            {dest.name}, {dest.country}
          </h3>
          {dest.recommendedDuration && (
            <span className="dest-rating-inline">
              <Clock size={12} aria-hidden="true" />
              <span>{dest.recommendedDuration}</span>
            </span>
          )}
        </div>
        <p>{dest.shortDescription}</p>
        <div className="dest-footer-row">
          <span className="dest-budget">
            <strong>{dest.estimatedBudget ? `₹${money(dest.estimatedBudget)}` : dest.budgetLabel}</strong>
            {dest.estimatedBudget ? ' est. total' : ''}
          </span>
          <span className="dest-cta">Explore →</span>
        </div>
      </Link>
    </article>
  );
}
