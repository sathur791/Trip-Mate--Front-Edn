import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Globe,
  Instagram,
  LayoutDashboard,
  LogOut,
  Mail,
  Map,
  MapPin,
  Menu,
  PieChart,
  Plus,
  Share2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/Auth';

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'TM';

export function BrandLogo({ to = '/', dark = false }) {
  return (
    <Link className="brand" to={to}>
      <span className="brand-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 12L21 4L14 21L11 13L3 12Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="brand-text">
        <strong style={dark ? { color: '#ffffff' } : undefined}>TripMate</strong>
        <span style={dark ? { color: '#cbd5e1' } : undefined}>Discover &amp; Plan</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const go = useNavigate();

  const overlay = pathname === '/' && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const goAbout = (e) => {
    setOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      document.getElementById('about-us')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`topnav${overlay ? ' topnav--overlay' : ''}`}>
      <div className="topnav-inner">
        <BrandLogo to="/" dark={overlay} />

        <nav className="topnav-links" aria-label="Main navigation">
          <NavLink to="/" end className="topnav-link">
            Home
          </NavLink>
          <NavLink to="/destinations" className="topnav-link">
            Explore
          </NavLink>
          <NavLink to={user ? '/dashboard' : '/trips'} className="topnav-link">
            My Trips
          </NavLink>
          <NavLink to="/trips/new" className="topnav-link">
            Create Trip
          </NavLink>
          <Link to="/#about-us" className="topnav-link" onClick={goAbout}>
            About
          </Link>
        </nav>

        <div className="topnav-right">
          {user ? (
            <>
              <NavLink to="/analytics" className="topnav-link topnav-dash-link">
                Analytics
              </NavLink>
              <Link to="/profile" className="airbnb-user-pill" aria-label={`Profile: ${user.name}`}>
                <Menu size={15} aria-hidden="true" />
                <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
                <span className="topnav-user-name">{user.name}</span>
              </Link>
              <button
                type="button"
                className="btn-secondary btn-sm topnav-logout-btn"
                onClick={() => {
                  logout();
                  go('/');
                }}
              >
                <LogOut size={14} aria-hidden="true" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link className="topnav-link topnav-auth-link" to="/login">
                Login
              </Link>
              <Link className="button btn-sunset btn-sm topnav-auth-link" to="/register">
                Sign Up
              </Link>
            </>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-drawer" role="dialog" aria-label="Navigation menu">
          <nav className="mobile-drawer-nav">
            <Link to="/" onClick={() => setOpen(false)}>Home</Link>
            <Link to="/destinations" onClick={() => setOpen(false)}>Explore Destinations</Link>
            <Link to="/packages" onClick={() => setOpen(false)}>Holiday Packages</Link>
            <Link to={user ? '/dashboard' : '/trips'} onClick={() => setOpen(false)}>My Trips</Link>
            <Link to="/trips/new" onClick={() => setOpen(false)}>Create Trip</Link>
            <Link to="/#about-us" onClick={goAbout}>About Us</Link>
            {user ? (
              <>
                <Link to="/analytics" onClick={() => setOpen(false)}>Analytics</Link>
                <Link to="/profile" onClick={() => setOpen(false)}>Profile ({user.name})</Link>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setOpen(false);
                    logout();
                    go('/');
                  }}
                >
                  <LogOut size={15} /> Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
                <Link className="button btn-sunset" to="/register" onClick={() => setOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function MobileBottomNav() {
  const { user } = useAuth();
  if (!user) return null;

  const items = [
    { to: '/dashboard', label: 'My Trips', icon: LayoutDashboard },
    { to: '/destinations', label: 'Explore', icon: Compass },
    { to: '/trips/new', label: 'Create', icon: Plus },
    { to: '/analytics', label: 'Analytics', icon: PieChart },
  ];

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className="bottom-nav-link">
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

const INFO_CONTENT = {
  about: {
    title: 'About TripMate',
    body: 'TripMate combines travel discovery with practical trip management. Explore curated destinations, organize day-wise itineraries with estimated activity costs, and monitor actual spending against your budget.',
  },
  contact: {
    title: 'Contact TripMate',
    body: 'Have feedback or need help with your trip workspace? Reach out to hello@tripmate.demo (demo support email).',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'Your account profile, saved destinations, itineraries, and trip expenses are stored privately per user in MongoDB and protected with JWT authentication.',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'Destination guides, sample package pricing, and demo testimonials on public discovery pages are illustrative planning estimates.',
  },
};

export function Footer() {
  const [modalKey, setModalKey] = useState(null);
  const info = modalKey ? INFO_CONTENT[modalKey] : null;

  return (
    <>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-brand-col">
            <BrandLogo to="/" dark />
            <p className="footer-tagline">
              Your Journey. Your Story. Your TripMate. Plan destinations, day-wise itineraries, and budgets in one calm workspace.
            </p>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/destinations">Explore Destinations</Link>
            <Link to="/packages">Holiday Packages</Link>
            <Link to="/trips/new">Create Trip</Link>
          </div>

          <div className="footer-col">
            <h3>Company</h3>
            <button type="button" className="footer-link-btn" onClick={() => setModalKey('about')}>
              About Us
            </button>
            <button type="button" className="footer-link-btn" onClick={() => setModalKey('contact')}>
              Contact
            </button>
            <button type="button" className="footer-link-btn" onClick={() => setModalKey('privacy')}>
              Privacy Policy
            </button>
            <button type="button" className="footer-link-btn" onClick={() => setModalKey('terms')}>
              Terms &amp; Conditions
            </button>
          </div>

          <div className="footer-col">
            <h3>Contact &amp; Social</h3>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', color: 'var(--beige)' }}>
              <Mail size={14} aria-hidden="true" /> hello@tripmate.demo
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', color: 'var(--beige)' }}>
              <MapPin size={14} aria-hidden="true" /> Bengaluru, India
            </span>
            <div className="footer-socials" style={{ marginTop: 6 }}>
              <a href="#top" aria-label="TripMate Instagram" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <Instagram size={18} />
              </a>
              <a href="#top" aria-label="TripMate Website" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <Globe size={18} />
              </a>
              <a href="#top" aria-label="Share TripMate" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <Share2 size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} TripMate. Built with React, Express &amp; MongoDB.</span>
          <span>Destination imagery credited in client/CREDITS.md.</span>
        </div>
      </footer>

      {info && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && setModalKey(null)}
        >
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="footer-info-title">
            <div className="modal-header" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 id="footer-info-title">{info.title}</h2>
              <button type="button" className="btn-ghost btn-sm" aria-label="Close" onClick={() => setModalKey(null)}>
                <X size={18} />
              </button>
            </div>
            <p className="modal-body">{info.body}</p>
            <div className="modal-actions">
              <button type="button" className="btn-sunset" onClick={() => setModalKey(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
