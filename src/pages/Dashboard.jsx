import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  MapPin,
  Plane,
  Plus,
  User,
  Wallet,
} from 'lucide-react';
import api, { message } from '../services/api';
import useLoad from '../hooks/useLoad';
import { useAuth } from '../context/Auth';
import { DESTINATIONS } from '../data/catalog';
import { initials } from '../components/SiteChrome';
import {
  BudgetProgress,
  ConfirmDialog,
  EmptyState,
  LiveCountdown,
  SaveDestinationButton,
  Stat,
  TripCard,
  Wait,
  useToast,
} from '../components/ui';
import { day, money, prettyDay, status, today } from '../services/format';
import { getTripPhoto } from '../services/media';

export default function Dashboard() {
  const { user, savedDestinations } = useAuth();
  const { showToast } = useToast();
  const stats = useLoad(`/dashboard/stats?today=${today()}`);
  const trips = useLoad('/trips');

  const [confirmTrip, setConfirmTrip] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const error = stats.error || trips.error;
  const retry = () => {
    if (stats.error) stats.reload();
    if (trips.error) trips.reload();
  };

  if (!stats.data || !trips.data) {
    return <Wait error={error} onRetry={retry} count={6} />;
  }

  const s = stats.data;
  const allTrips = trips.data;
  const firstName = user?.name?.split(' ')[0] || 'Traveller';

  const upcomingTrips = allTrips
    .filter((t) => status(t) === 'Upcoming')
    .sort((a, b) => day(a.startDate).localeCompare(day(b.startDate)));
  const ongoingTrip = allTrips.find((t) => status(t) === 'Ongoing');
  const featured = upcomingTrips[0] || ongoingTrip;
  const isOngoing = featured && status(featured) === 'Ongoing';

  const savedList = DESTINATIONS.filter((d) => savedDestinations.includes(d.slug));

  const handleDeleteTrip = async () => {
    if (!confirmTrip) return;
    setDeleting(true);
    try {
      await api.delete(`/trips/${confirmTrip._id}`);
      showToast(`Deleted "${confirmTrip.title}"`);
      setConfirmTrip(null);
      stats.reload();
      trips.reload();
    } catch (err) {
      showToast(message(err), 'error');
      setConfirmTrip(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section className="dash-welcome" aria-label="Welcome and user profile">
        <div className="dash-welcome-user">
          <span className="avatar avatar-lg" aria-hidden="true">{initials(user?.name)}</span>
          <div>
            <h1>Welcome back, {firstName}</h1>
            <p className="page-head-sub">
              {user?.email} · Manage your trips, itineraries, and budgets
            </p>
          </div>
        </div>

        <div className="dash-welcome-actions">
          <Link className="button btn-secondary" to="/profile">
            <User size={15} aria-hidden="true" />
            Profile
          </Link>
          <Link className="button btn-sunset" to="/trips/new">
            <Plus size={16} aria-hidden="true" />
            Create New Trip
          </Link>
        </div>
      </section>

      {!s.total ? (
        <EmptyState
          icon={Compass}
          title="No trips planned yet"
          description="Create your first trip to organize day-by-day activities and track your travel budget."
          action={
            <Link className="button btn-sunset" to="/trips/new">
              <Plus size={16} aria-hidden="true" />
              Create New Trip
            </Link>
          }
        />
      ) : (
        <>
          <div className="stats-grid">
            <Stat label="Total trips" animateNumber={s.total} icon={Compass} />
            <Stat label="Upcoming trips" animateNumber={s.upcoming} icon={Clock} />
            <Stat label="Completed trips" animateNumber={s.completed} icon={CheckCircle2} />
            <Stat
              label="Total planned expenditure"
              animateNumber={s.budget}
              format={(n) => `₹${money(n)}`}
              icon={Wallet}
            />
            <Stat
              label="Remaining budget"
              animateNumber={s.remaining}
              format={(n) => `₹${money(n)}`}
              bad={s.remaining < 0}
              icon={Wallet}
            />
          </div>

          {featured && (
            <section className="hero-trip" aria-label={isOngoing ? 'Ongoing trip' : 'Next upcoming trip'}>
              <img
                src={getTripPhoto(featured)}
                alt={featured.destination || featured.title}
                className="hero-trip-photo"
              />
              <div className="hero-trip-scrim" aria-hidden="true" />

              <div>
                <span className="hero-trip-eyebrow">
                  <Plane size={14} aria-hidden="true" />
                  {isOngoing ? 'Happening now' : 'Next upcoming trip'}
                </span>
                <h2>{featured.title}</h2>
                <div className="hero-trip-meta">
                  <span>
                    <MapPin size={15} aria-hidden="true" />
                    {featured.destinations?.length > 1
                      ? featured.destinations.join(' → ')
                      : featured.destination}
                  </span>
                  <span>
                    <Calendar size={15} aria-hidden="true" />
                    {prettyDay(featured.startDate)} – {prettyDay(featured.endDate)}
                  </span>
                </div>
                <div className="hero-trip-actions">
                  <Link className="button hero-btn-primary" to={`/trips/${featured._id}`}>
                    View Trip
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link className="button hero-btn-ghost" to={`/trips/${featured._id}/itinerary`}>
                    Itinerary
                  </Link>
                  <Link className="button hero-btn-ghost" to={`/trips/${featured._id}/expenses`}>
                    Expenses
                  </Link>
                </div>
              </div>

              <div className="hero-trip-panel">
                <div>
                  <span className="hero-panel-label">
                    {isOngoing ? 'Time remaining on trip' : 'Departure countdown'}
                  </span>
                  <LiveCountdown trip={featured} />
                </div>
                <BudgetProgress trip={featured} />
              </div>
            </section>
          )}

          <div className="section-head">
            <h2>Recent trip activity</h2>
            <Link className="section-link" to="/trips">
              View all trips <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="trips-grid">
            {s.recent.map((t) => (
              <TripCard key={t._id} trip={t} onDelete={setConfirmTrip} />
            ))}
          </div>
        </>
      )}

      <div className="section-head" style={{ marginTop: 36 }}>
        <div>
          <h2>Saved destinations</h2>
          <p className="muted" style={{ fontSize: 'var(--text-sm)', marginTop: 2 }}>
            Places you saved while exploring
          </p>
        </div>
        <Link className="section-link" to="/destinations">
          Explore more <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {!savedList.length ? (
        <EmptyState
          icon={Heart}
          title="No saved destinations yet"
          description="Tap the heart icon on any destination while exploring to save ideas for future trips."
          action={
            <Link className="button btn-secondary" to="/destinations">
              Explore Destinations
            </Link>
          }
        />
      ) : (
        <div className="dest-grid">
          {savedList.map((dest) => (
            <Link key={dest.slug} className="dest-card" to={`/destinations/${dest.slug}`}>
              <div className="dest-photo-wrap">
                <img src={dest.image} alt={dest.alt} className="dest-photo" loading="lazy" />
                <div className="dest-badge-row">
                  <span className="dest-region">{dest.region}</span>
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
