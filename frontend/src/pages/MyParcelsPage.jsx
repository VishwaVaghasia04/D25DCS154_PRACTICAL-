import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, PackagePlus, PackageOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { parcelsApi } from '../services/api.js';
import ParcelCard from '../components/ParcelCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const FILTER_OPTIONS = [
  { key: 'All', label: 'All' },
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' }
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const data = await parcelsApi.getMyParcels(token);
        if (!active) return;
        const list = Array.isArray(data) ? data : data.parcels || [];
        setParcels(list);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    setError('');
    setFeedback('');
    setCancellingId(trackingId);

    try {
      const response = await parcelsApi.cancel(target._id, token);
      const updated = response.parcel || response;

      setParcels((prev) =>
        prev.map((item) =>
          item._id === target._id || item.trackingId === trackingId
            ? { ...item, status: updated.status || 'cancelled' }
            : item
        )
      );
      setFeedback(`Parcel ${trackingId} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel parcel.');
    } finally {
      setCancellingId('');
    }
  };

  // Local filtering without refetching
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'All' || parcel.status === statusFilter;
    const matchesSearch =
      !normalizedQuery ||
      parcel.trackingId.toLowerCase().includes(normalizedQuery) ||
      parcel.destinationCity.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesSearch;
  });

  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const activeCount = parcels.filter(
    (p) => p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div>
      <div className="sp-page-header">
        <div>
          <h1 className="sp-page-title">My Parcels</h1>
          <p className="sp-page-subtitle">
            {parcels.length} {parcels.length === 1 ? 'shipment' : 'shipments'} booked under your
            account.
          </p>
        </div>

        <Link to="/book" className="sp-btn sp-btn-primary">
          <PackagePlus size={16} aria-hidden="true" />
          Book New Parcel
        </Link>
      </div>

      <div className="sp-summary-strip">
        <div className="sp-stat-tile">
          <div className="sp-stat-label">Total Parcels</div>
          <div className="sp-stat-value">{parcels.length}</div>
        </div>
        <div className="sp-stat-tile">
          <div className="sp-stat-label">Booked</div>
          <div className="sp-stat-value">{bookedCount}</div>
        </div>
        <div className="sp-stat-tile">
          <div className="sp-stat-label">In Progress</div>
          <div className="sp-stat-value">{activeCount}</div>
        </div>
        <div className="sp-stat-tile">
          <div className="sp-stat-label">Delivered</div>
          <div className="sp-stat-value">{deliveredCount}</div>
        </div>
      </div>

      {feedback && (
        <div className="sp-alert sp-alert-success" role="status" style={{ marginBottom: '16px' }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="sp-alert sp-alert-error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="sp-toolbar">
        <div className="sp-filter-pills" role="group" aria-label="Filter parcels by status">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className={`sp-pill${statusFilter === option.key ? ' active' : ''}`}
              onClick={() => setStatusFilter(option.key)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="sp-input-wrap sp-search-box">
          <Search size={15} className="sp-input-icon" aria-hidden="true" />
          <input
            type="search"
            className="sp-input sp-input-has-icon"
            placeholder="Search tracking ID or city..."
            aria-label="Search by tracking ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="sp-card">
          <LoadingSpinner label="Loading your parcels..." />
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="sp-empty-state">
          <div className="sp-empty-icon">
            <PackageOpen size={22} />
          </div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {parcels.length === 0 ? 'No parcels booked yet' : 'No matching parcels'}
          </h2>
          <p style={{ margin: '6px 0 18px', fontSize: '0.9rem', color: 'var(--sp-text-secondary)' }}>
            {parcels.length === 0
              ? 'Book your first courier dispatch to receive a live tracking ID.'
              : 'Try adjusting your status filter or tracking ID search.'}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="sp-btn sp-btn-primary">
              <PackagePlus size={16} aria-hidden="true" />
              Book First Parcel
            </Link>
          )}
        </div>
      ) : (
        <div className="sp-parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              createdAt={parcel.createdAt}
              isCancelling={cancellingId === parcel.trackingId}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
