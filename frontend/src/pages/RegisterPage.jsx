import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi } from '../services/api.js';
import { BrandLogo } from '../components/NavBar.jsx';

export default function RegisterPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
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

    if (!name.trim() || !email.trim() || !password) {
      setError('Name, email address, and password are required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password
      });

      if (data.token && data.customer) {
        login(data.customer, data.token);
        navigate('/my-parcels', { replace: true });
      } else {
        setSuccess('Account created! Redirecting to sign in...');
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-auth-shell">
      <aside className="sp-auth-aside">
        <div>
          <BrandLogo inverted />
          <h2>Create your SwiftParcel customer account.</h2>
          <p>
            Start booking parcels from verified operational hubs and monitor delivery milestones
            under one unified dashboard.
          </p>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
          SwiftParcel Logistics Platform · ITUE301 Set A
        </div>
      </aside>

      <main className="sp-auth-main">
        <div className="sp-card sp-auth-card">
          <div style={{ marginBottom: '22px' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Create account</h1>
            <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--sp-text-secondary)' }}>
              Register as a SwiftParcel customer to start shipping.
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

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '14px' }}>
            <div className="sp-field">
              <label htmlFor="reg-name" className="sp-label">
                Full name
              </label>
              <div className="sp-input-wrap">
                <User size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="reg-name"
                  type="text"
                  className="sp-input sp-input-has-icon"
                  placeholder="Vishwa Vaghasiya"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="sp-field">
              <label htmlFor="reg-email" className="sp-label">
                Email address
              </label>
              <div className="sp-input-wrap">
                <Mail size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="reg-email"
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
              <label htmlFor="reg-phone" className="sp-label">
                Phone number
              </label>
              <div className="sp-input-wrap">
                <Phone size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="reg-phone"
                  type="tel"
                  className="sp-input sp-input-has-icon"
                  placeholder="9876543210"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="sp-field">
              <label htmlFor="reg-password" className="sp-label">
                Password
              </label>
              <div className="sp-input-wrap">
                <Lock size={16} className="sp-input-icon" aria-hidden="true" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="sp-input sp-input-has-icon sp-input-has-action"
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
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
              style={{ marginTop: '6px' }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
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
            Already have an account?{' '}
            <Link to="/" style={{ fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
