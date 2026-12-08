import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { PackagePlus, PackageCheck, ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function BrandLogo({ inverted = false }) {
  return (
    <span className="sp-brand" style={inverted ? { color: '#ffffff' } : undefined}>
      <span
        className="sp-brand-mark"
        style={
          inverted
            ? { backgroundColor: 'var(--sp-accent-orange)', color: 'var(--sp-navy-primary)' }
            : undefined
        }
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      </span>
      <span>SwiftParcel</span>
    </span>
  );
}

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!customer) return null;

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  const navItems =
    role === 'agent' || role === 'admin'
      ? [{ to: '/agent', label: 'Agent Panel', icon: ShieldCheck }]
      : [
          { to: '/book', label: 'Book Parcel', icon: PackagePlus },
          { to: '/my-parcels', label: 'My Parcels', icon: PackageCheck }
        ];

  return (
    <header className="sp-navbar">
      <div className="sp-navbar-inner">
        <NavLink to={role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels'} className="sp-brand">
          <BrandLogo />
        </NavLink>

        <nav className="sp-nav-links" aria-label="Primary Navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sp-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sp-nav-actions">
          <div className="sp-user-chip">
            <span className="sp-user-name">{customer.name}</span>
            <span className="sp-role-tag">{role}</span>
          </div>

          <button
            type="button"
            className="sp-btn sp-btn-secondary sp-btn-sm sp-desktop-logout"
            onClick={handleLogout}
          >
            <LogOut size={15} aria-hidden="true" />
            Logout
          </button>

          <button
            type="button"
            className="sp-mobile-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`sp-mobile-drawer${menuOpen ? ' open' : ''}`}>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => `sp-nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '8px',
            borderTop: '1px solid var(--sp-border)'
          }}
        >
          <span style={{ fontSize: '0.84rem', color: 'var(--sp-text-secondary)' }}>
            Signed in as <strong>{customer.name}</strong> ({role})
          </span>
          <button
            type="button"
            className="sp-btn sp-btn-secondary sp-btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={14} aria-hidden="true" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
