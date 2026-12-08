import { Zap, MapPin, Calendar, XCircle } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
  createdAt,
  isCancelling = false
}) {
  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : null;

  return (
    <article className="sp-parcel-card" data-testid={`parcel-card-${trackingId}`}>
      <div className="sp-parcel-head">
        <div>
          <span className="sp-tracking-id">{trackingId}</span>
          {isExpress && (
            <span className="sp-express-tag">
              <Zap size={11} aria-hidden="true" />
              EXPRESS
            </span>
          )}
          {originHub && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                marginTop: '4px',
                fontSize: '0.82rem',
                color: 'var(--sp-text-secondary)'
              }}
            >
              <MapPin size={13} aria-hidden="true" />
              <span>
                From {originHub.name} ({originHub.city})
              </span>
            </div>
          )}
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="sp-parcel-meta">
        <div>
          <div className="sp-meta-item-label">Destination</div>
          <div className="sp-meta-item-value">{destinationCity}</div>
        </div>
        <div>
          <div className="sp-meta-item-label">Weight</div>
          <div className="sp-meta-item-value">{weightKg} kg</div>
        </div>
        <div>
          <div className="sp-meta-item-label">Service / Charge</div>
          <div className="sp-meta-item-value">
            {isExpress ? 'Express' : 'Standard'} · ₹{charge}
          </div>
        </div>
      </div>

      <div className="sp-parcel-foot">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8rem',
            color: 'var(--sp-text-secondary)'
          }}
        >
          {formattedDate && (
            <>
              <Calendar size={13} aria-hidden="true" />
              <span>Booked {formattedDate}</span>
            </>
          )}
        </div>

        {canCancel && (
          <button
            type="button"
            className="sp-btn sp-btn-danger-outline"
            onClick={() => onCancel(trackingId)}
            disabled={isCancelling}
          >
            <XCircle size={14} aria-hidden="true" />
            {isCancelling ? 'Cancelling...' : 'Cancel'}
          </button>
        )}
      </div>
    </article>
  );
}
