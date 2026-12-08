import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PackagePlus, Zap, Truck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { hubsApi, parcelsApi } from '../services/api.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const data = await hubsApi.getAll();
        const list = Array.isArray(data) ? data : data.hubs || [];
        if (!active) return;
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (list.length > 0) {
          setOriginHubId(list[0]._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load dispatch hubs.');
        }
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Calculate estimated charge during render (not stored as independent state)
  const parsedWeight = parseFloat(weightKg);
  const isWeightValid =
    weightKg !== '' && Number.isFinite(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  const baseCharge = isWeightValid ? 50 + 20 * parsedWeight : null;
  const estimatedCharge = baseCharge !== null ? Math.round(baseCharge * multiplier) : null;

  const selectedHub = hubs.find((h) => h._id === originHubId) || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an origin dispatch hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }
    if (!isWeightValid) {
      setError('Parcel weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await parcelsApi.create(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType
        },
        token
      );
      const created = response.parcel || response;
      setBookedParcel(created);
      setDestinationCity('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to book parcel. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="sp-page-header">
        <div>
          <h1 className="sp-page-title">Book a Parcel</h1>
          <p className="sp-page-subtitle">
            Select an operational origin hub, enter parcel weight, and confirm instant dispatch pricing.
          </p>
        </div>
        <Link to="/my-parcels" className="sp-btn sp-btn-secondary">
          View My Parcels
        </Link>
      </div>

      {hubsLoading ? (
        <div className="sp-card">
          <LoadingSpinner label="Loading dispatch hubs..." />
        </div>
      ) : (
        <div className="sp-booking-grid">
          <form className="sp-card sp-card-pad" onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gap: '18px' }}>
              {error && (
                <div className="sp-alert sp-alert-error" role="alert">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}

              {bookedParcel && (
                <div className="sp-alert sp-alert-success" role="status">
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      Parcel booked! Tracking ID: {bookedParcel.trackingId}
                    </div>
                    <div style={{ fontSize: '0.84rem', marginTop: 2 }}>
                      Confirmed charge: ₹{bookedParcel.charge} · Status: {bookedParcel.status}
                    </div>
                  </div>
                </div>
              )}

              <div className="sp-field">
                <label htmlFor="originHubId" className="sp-label">
                  Origin Dispatch Hub
                </label>
                <select
                  id="originHubId"
                  className="sp-select"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  required
                >
                  <option value="">Select an origin hub</option>
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city} ({hub.pincode}){hub.isOperational ? '' : ' [Inactive]'}
                    </option>
                  ))}
                </select>
                {selectedHub && !selectedHub.isOperational && (
                  <span className="sp-hint" style={{ color: 'var(--sp-warning)' }}>
                    Note: This hub is currently marked non-operational and cannot accept new bookings.
                  </span>
                )}
              </div>

              <div className="sp-field">
                <label htmlFor="destinationCity" className="sp-label">
                  Destination City
                </label>
                <input
                  id="destinationCity"
                  type="text"
                  className="sp-input"
                  placeholder="e.g., Mumbai, Rajkot, Bengaluru"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  required
                />
              </div>

              <div className="sp-field">
                <label htmlFor="weightKg" className="sp-label">
                  Parcel Weight (kg)
                </label>
                <input
                  id="weightKg"
                  type="number"
                  min="0.1"
                  max="30"
                  step="0.1"
                  className="sp-input"
                  placeholder="e.g., 2.0"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
                <span className="sp-hint">Supported parcel weight range: 0.1 kg to 30 kg.</span>
              </div>

              <div className="sp-field">
                <span className="sp-label">Service Tier</span>
                <div className="sp-service-grid">
                  <button
                    type="button"
                    className={`sp-service-option${serviceType === 'standard' ? ' selected' : ''}`}
                    onClick={() => setServiceType('standard')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                      <Truck size={16} color="var(--sp-action-blue)" />
                      Standard
                    </div>
                    <span className="sp-hint">1.0× base tariff · 3–5 business days</span>
                  </button>

                  <button
                    type="button"
                    className={`sp-service-option${serviceType === 'express' ? ' selected' : ''}`}
                    onClick={() => setServiceType('express')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                      <Zap size={16} color="var(--sp-accent-orange)" />
                      Express
                    </div>
                    <span className="sp-hint">1.5× priority tariff · Next-day dispatch</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="sp-btn sp-btn-primary sp-btn-full"
                disabled={submitting}
              >
                <PackagePlus size={17} aria-hidden="true" />
                {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
              </button>
            </div>
          </form>

          <aside className="sp-card sp-card-pad" aria-label="Booking Summary">
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '12px' }}>
              Booking Summary
            </h2>

            <div className="sp-summary-row">
              <span style={{ color: 'var(--sp-text-secondary)' }}>Origin Hub</span>
              <span style={{ fontWeight: 600 }}>
                {selectedHub ? `${selectedHub.name}` : '—'}
              </span>
            </div>

            <div className="sp-summary-row">
              <span style={{ color: 'var(--sp-text-secondary)' }}>Destination</span>
              <span style={{ fontWeight: 600 }}>{destinationCity.trim() || '—'}</span>
            </div>

            <div className="sp-summary-row">
              <span style={{ color: 'var(--sp-text-secondary)' }}>Weight</span>
              <span style={{ fontWeight: 600 }}>
                {isWeightValid ? `${parsedWeight} kg` : 'Enter 0.1–30 kg'}
              </span>
            </div>

            <div className="sp-summary-row">
              <span style={{ color: 'var(--sp-text-secondary)' }}>Service Multiplier</span>
              <span style={{ fontWeight: 600 }}>
                {serviceType === 'express' ? 'Express (1.5×)' : 'Standard (1.0×)'}
              </span>
            </div>

            <div className="sp-summary-row">
              <span style={{ color: 'var(--sp-text-secondary)' }}>Tariff Formula</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--sp-text-secondary)' }}>
                (50 + 20 × kg) × {multiplier}
              </span>
            </div>

            <div className="sp-summary-total">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Estimated Charge</div>
                <div className="sp-hint">Rounded to nearest rupee</div>
              </div>
              <div className="sp-price-figure" data-testid="estimated-charge">
                {estimatedCharge !== null ? `₹${estimatedCharge}` : '—'}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
