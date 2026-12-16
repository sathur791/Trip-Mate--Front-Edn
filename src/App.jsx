import { Suspense, lazy, useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Compass, LogOut } from 'lucide-react';
import { useAuth } from './context/Auth';
import { EmptyState, SkeletonGrid, ToastProvider, useToast } from './components/ui';
import { Footer, MobileBottomNav, Navbar, initials } from './components/SiteChrome';
import Landing from './pages/Landing';

const Login = lazy(() => import('./pages/Login'));
const Destinations = lazy(() => import('./pages/Destinations'));
const DestinationDetails = lazy(() => import('./pages/DestinationDetails'));
const Packages = lazy(() => import('./pages/Packages'));
const TripPlanner = lazy(() => import('./pages/TripPlanner'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Trips = lazy(() => import('./pages/Trips').then((m) => ({ default: m.Trips })));
const TripForm = lazy(() => import('./pages/Trips').then((m) => ({ default: m.TripForm })));
const Trip = lazy(() => import('./pages/Trip'));
const Analytics = lazy(() => import('./pages/Analytics'));

function RouteLoader() {
  return (
    <div className="main-content">
      <SkeletonGrid count={4} />
    </div>
  );
}

function PublicShell() {
  const location = useLocation();
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar />
      <div className="main-wrap">
        <main id="main-content" className="page-enter" key={location.pathname} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

function PublicContainerShell() {
  const location = useLocation();
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar />
      <div className="main-wrap">
        <main id="main-content" className="main-content page-enter" key={location.pathname} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

function ProtectedLayout() {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <SkeletonGrid count={2} />
        </div>
      </div>
    );
  }
  if (!user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to="/login" state={{ from: next }} replace />;
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar />
      <div className="main-wrap">
        <main id="main-content" className="main-content page-enter" key={location.pathname} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

function Profile() {
  const { user, savedDestinations, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user.name);
  const [busy, setBusy] = useState(false);

  const saveName = async (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return showToast('Name cannot be empty', 'error');
    setBusy(true);
    try {
      await updateProfile(clean);
      showToast('Profile updated');
    } catch {
      showToast('Could not update profile', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p className="page-head-sub">Your TripMate account and saved wishlist</p>
        </div>
      </div>
      <div className="card profile-card" style={{ marginBottom: 16 }}>
        <div className="profile-identity">
          <span className="avatar avatar-lg" aria-hidden="true">{initials(user.name)}</span>
          <div>
            <h2>{user.name}</h2>
            <p className="muted">{user.email}</p>
            <p className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
              {savedDestinations.length} saved {savedDestinations.length === 1 ? 'destination' : 'destinations'}
            </p>
          </div>
        </div>
        <button type="button" className="btn-secondary" onClick={logout}>
          <LogOut size={16} aria-hidden="true" />
          Log out
        </button>
      </div>

      <form className="card form" style={{ maxWidth: 560 }} onSubmit={saveName}>
        <label htmlFor="profile-name">
          <span>Display name</span>
          <input
            id="profile-name"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div className="form-actions">
          <button type="submit" className="btn-sunset" disabled={busy}>
            {busy ? 'Saving…' : 'Update profile'}
          </button>
        </div>
      </form>
    </>
  );
}

function NotFound() {
  const { user } = useAuth();
  return (
    <div className="auth-shell">
      <div className="not-found">
        <EmptyState
          icon={Compass}
          title="Page not found (404)"
          description="Looks like this route drifted off the map."
          action={
            <Link className="button btn-sunset" to={user ? '/dashboard' : '/'}>
              {user ? 'Back to Dashboard' : 'Back to Homepage'}
            </Link>
          }
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login register />} />

          <Route element={<PublicShell />}>
            <Route path="/" element={<Landing />} />
            <Route path="/destinations/:slug" element={<DestinationDetails />} />
          </Route>

          <Route element={<PublicContainerShell />}>
            <Route path="/destinations" element={<Destinations />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/plan" element={<TripPlanner />} />
          </Route>

          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="/trips/new" element={<TripForm key="new" />} />
            <Route path="/trips/:id" element={<Trip />} />
            <Route path="/trips/:id/edit" element={<TripForm />} />
            <Route path="/trips/:id/itinerary" element={<Trip section="itinerary" />} />
            <Route path="/trips/:id/expenses" element={<Trip section="expenses" />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ToastProvider>
  );
}
