import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { useAuth } from '../context/Auth';
import { Form } from '../components/ui';
import { BrandLogo } from '../components/SiteChrome';
import { AUTH_PHOTO } from '../services/media';

export default function Login({ register }) {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const destination = searchParams.get('destination') || '';
  const redirectParam = searchParams.get('redirect') || '';
  const nextTarget = redirectParam
    ? redirectParam
    : destination
      ? `/plan?destination=${encodeURIComponent(destination)}`
      : location.state?.from || '/dashboard';

  if (user) return <Navigate to={nextTarget} replace state={location.state} />;

  const fields = [
    ...(register ? [['name', 'Full name', 'text', { placeholder: 'Alex Rivera', autoComplete: 'name' }]] : []),
    ['email', 'Email', 'email', { placeholder: 'you@example.com', autoComplete: 'email' }],
    [
      'password',
      'Password',
      'password',
      {
        minLength: register ? 8 : undefined,
        placeholder: register ? 'At least 8 characters' : 'Your password',
        autoComplete: register ? 'new-password' : 'current-password',
      },
    ],
  ];

  const switchSearch = location.search || '';

  return (
    <div className="auth-split page-enter">
      <aside className="auth-visual" aria-label="Travel inspiration">
        <img
          src={AUTH_PHOTO}
          alt="Warm golden sunset over ocean waves"
          className="auth-visual-img"
        />
        <div className="auth-visual-scrim" aria-hidden="true" />

        <div className="auth-visual-top">
          <BrandLogo to="/" dark />
        </div>

        <div className="auth-visual-bottom">
          <h2>Plan every day of your next getaway in one calm place.</h2>
          <p>
            Save favourite destinations, organize day-wise itineraries, and keep your travel budget on track.
          </p>
        </div>
      </aside>

      <main className="auth-pane">
        <div className="auth-card">
          <Link className="back-link" to="/">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to homepage
          </Link>

          <div className="auth-header">
            <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
            <p>{register ? 'Start planning personalized trips with TripMate.' : 'Log in to access your trips and saved destinations.'}</p>
          </div>

          {destination && (
            <div className="auth-dest-note" role="status">
              <MapPin size={15} aria-hidden="true" />
              <span>Ready to plan: {destination}</span>
            </div>
          )}

          <Form
            key={String(register)}
            fields={fields}
            button={register ? 'Sign Up' : 'Log In'}
            onSubmit={(v) => signIn(register ? 'register' : 'login', v)}
          />

          <p className="auth-switch">
            {register ? 'Already have an account? ' : 'New to TripMate? '}
            <Link
              to={(register ? '/login' : '/register') + switchSearch}
              state={location.state}
            >
              {register ? 'Log In' : 'Sign Up'}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
