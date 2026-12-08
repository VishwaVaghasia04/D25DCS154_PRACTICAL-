import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi } from '../services/api.js';
import { BrandLogo } from '../components/NavBar.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.login({
        email: email.trim().toLowerCase(),
        password
      });
      setSuccess('Signed in successfully. Redirecting...');
      login(data.customer, data.token);
      const userRole = data.customer?.role;
      navigate(userRole === 'agent' || userRole === 'admin' ? '/agent' : '/my-parcels', {
        replace: true
      });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-auth-shell">
      <aside className="sp-auth-aside">
        <div>
          <BrandLogo inverted />
          <h2>Reliable hub-to-door courier operations across Gujarat.</h2>
          <p>
            Book Standard or Express dispatches in seconds, track live parcel milestones, and
            manage shipments from one clean workspace.
          </p>

          <div className="sp-auth-highlights">
            <div className="sp-auth-highlight-item">
              <Clock size={18} color="var(--sp-accent-orange)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Instant fare estimates with transparent Standard &amp; Express pricing.</span>
            </div>
            <div className="sp-auth-highlight-item">
              <MapPin size={18} color="var(--sp-accent-orange)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Verified hub dispatch from Ahmedabad Central and Surat Hub.</span>
            </div>
            <div className="sp-auth-highlight-item">
              <ShieldCheck size={18} color="var(--sp-accent-orange)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Role-secured tracking IDs and real-time dispatch notifications.</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
          SwiftParcel Logistics Platform · ITUE301 Set A
        </div>
      </aside>

      <main className="sp-auth-main">
        <div className="sp-card sp-auth-card">
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Sign in to SwiftParcel</h1>
            <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--sp-text-secondary)' }}>
              Enter your credentials to book or track your parcels.
            </p>
          </div>

          {error && (
            <div className="sp-alert sp-alert-error" role="alert" style={{ marginBottom: '16px' }}>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="sp-alert sp-alert-success" role="status" style={{ marginBottom: '16px' }}>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
            <div className="sp-field">
              <label htmlFor="login-email" className="sp-label">
                Email address
              </label>
              <div className="sp-input-wrap">
                <Mail size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  className="sp-input sp-input-has-icon"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="sp-field">
              <label htmlFor="login-password" className="sp-label">
                Password
              </label>
              <div className="sp-input-wrap">
                <Lock size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="sp-input sp-input-has-icon sp-input-has-action"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="sp-input-action"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="sp-btn sp-btn-primary sp-btn-full"
              disabled={loading}
              style={{ marginTop: '4px' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight size={16} aria-hidden="true" />}
            </button>
          </form>

          <p
            style={{
              margin: '20px 0 0',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--sp-text-secondary)'
            }}
          >
            New to SwiftParcel?{' '}
            <Link to="/register" style={{ fontWeight: 600 }}>
              Create a customer account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
