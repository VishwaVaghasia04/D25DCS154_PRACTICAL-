import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRightLeft, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { hubsApi, parcelsApi } from '../services/api.js';

const NEXT_STATUS_OPTIONS = [
  { value: 'in-transit', label: 'In Transit (from booked)' },
  { value: 'out-for-delivery', label: 'Out for Delivery (from in-transit)' },
  { value: 'delivered', label: 'Delivered (from out-for-delivery)' }
];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState('');
  const [statusError, setStatusError] = useState('');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [togglingHubId, setTogglingHubId] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const data = await hubsApi.getAll();
        if (!active) return;
        setHubs(Array.isArray(data) ? data : data.hubs || []);
      } catch {
        // Non-blocking in agent view
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusError('');
    setStatusFeedback('');

    if (!parcelId.trim()) {
      setStatusError('Enter a Parcel ID or Tracking ID to update.');
      return;
    }

    setUpdatingStatus(true);
    try {
      const response = await parcelsApi.updateStatus(parcelId.trim(), nextStatus, token);
      const updated = response.parcel || response;
      setStatusFeedback(
        `Parcel ${updated.trackingId || parcelId.trim()} updated to "${updated.status}".`
      );
      setParcelId('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setStatusError(err.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleToggleHub = async (hub) => {
    setStatusError('');
    setStatusFeedback('');
    setTogglingHubId(hub._id);
    try {
      const response = await hubsApi.updateOperational(hub._id, !hub.isOperational, token);
      const updated = response.hub || response;
      setHubs((prev) => prev.map((h) => (h._id === hub._id ? updated : h)));
      setStatusFeedback(
        `${updated.name} is now ${updated.isOperational ? 'Operational' : 'Non-operational'} (hub cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setStatusError(err.message || 'Unable to update hub status.');
    } finally {
      setTogglingHubId('');
    }
  };

  return (
    <div>
      <div className="sp-page-header">
        <div>
          <h1 className="sp-page-title">Agent Panel</h1>
          <p className="sp-page-subtitle">
            Authorized hub operations console for sequential parcel status progression and hub controls.
          </p>
        </div>
      </div>

      {statusFeedback && (
        <div className="sp-alert sp-alert-success" role="status" style={{ marginBottom: '16px' }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{statusFeedback}</span>
        </div>
      )}

      {statusError && (
        <div className="sp-alert sp-alert-error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{statusError}</span>
        </div>
      )}

      <div className="sp-booking-grid">
        <section className="sp-card sp-card-pad">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: '8px',
                backgroundColor: '#eff6ff',
                color: 'var(--sp-action-blue)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShieldCheck size={20} />
            </span>
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Parcel Status Update</h2>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--sp-text-secondary)' }}>
                Advance a parcel to its immediate next milestone.
              </p>
            </div>
          </div>

          <form onSubmit={handleStatusUpdate} noValidate style={{ display: 'grid', gap: '14px' }}>
            <div className="sp-field">
              <label htmlFor="agent-parcel-id" className="sp-label">
                Parcel ID or Tracking ID
              </label>
              <input
                id="agent-parcel-id"
                type="text"
                className="sp-input"
                placeholder="e.g., SP173... or Mongo ObjectId"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                required
              />
            </div>

            <div className="sp-field">
              <label htmlFor="agent-next-status" className="sp-label">
                Target Next Status
              </label>
              <select
                id="agent-next-status"
                className="sp-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {NEXT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="sp-btn sp-btn-primary"
              disabled={updatingStatus}
            >
              <ArrowRightLeft size={16} aria-hidden="true" />
              {updatingStatus ? 'Updating Status...' : 'Update Parcel Status'}
            </button>
          </form>

          <div
            style={{
              marginTop: '16px',
              padding: '12px 14px',
              borderRadius: 'var(--sp-radius-sm)',
              backgroundColor: 'var(--sp-surface-muted)',
              border: '1px solid var(--sp-border)',
              fontSize: '0.82rem',
              color: 'var(--sp-text-secondary)'
            }}
          >
            Allowed flow: <strong>booked</strong> → <strong>in-transit</strong> →{' '}
            <strong>out-for-delivery</strong> → <strong>delivered</strong>. Skipped, backward, or
            cancelled transitions are rejected.
          </div>
        </section>

        <section className="sp-card sp-card-pad">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <Building2 size={18} color="var(--sp-navy-primary)" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Dispatch Hubs</h2>
          </div>

          {hubsLoading ? (
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--sp-text-secondary)' }}>
              Loading hubs...
            </p>
          ) : hubs.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--sp-text-secondary)' }}>
              No hubs returned from API yet.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: 'var(--sp-radius-sm)',
                    border: '1px solid var(--sp-border)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{hub.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--sp-text-secondary)' }}>
                      {hub.city} · {hub.pincode}
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`sp-btn sp-btn-sm ${
                      hub.isOperational ? 'sp-btn-secondary' : 'sp-btn-primary'
                    }`}
                    disabled={togglingHubId === hub._id}
                    onClick={() => handleToggleHub(hub)}
                  >
                    {togglingHubId === hub._id
                      ? 'Saving...'
                      : hub.isOperational
                      ? 'Operational'
                      : 'Inactive'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
