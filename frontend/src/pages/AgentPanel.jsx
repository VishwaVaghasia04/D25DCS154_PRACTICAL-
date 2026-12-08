import { ShieldCheck, ArrowRightLeft } from 'lucide-react';

export default function AgentPanel() {
  return (
    <div>
      <div className="sp-page-header">
        <div>
          <h1 className="sp-page-title">Agent Panel</h1>
          <p className="sp-page-subtitle">
            Authorized hub operations workspace for parcel status transitions.
          </p>
        </div>
      </div>

      <div className="sp-card sp-card-pad" style={{ maxWidth: '680px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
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
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Parcel Status Update Console</h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--sp-text-secondary)' }}>
              Lazy-loaded agent operations placeholder for sequential status progression.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            padding: '16px',
            borderRadius: 'var(--sp-radius-sm)',
            backgroundColor: 'var(--sp-surface-muted)',
            border: '1px solid var(--sp-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.88rem',
            color: 'var(--sp-text-secondary)'
          }}
        >
          <ArrowRightLeft size={17} color="var(--sp-navy-secondary)" style={{ flexShrink: 0 }} />
          <span>
            Sequential transition flow: <strong>booked</strong> → <strong>in-transit</strong> →{' '}
            <strong>out-for-delivery</strong> → <strong>delivered</strong> via{' '}
            <code>PATCH /api/v1/parcels/:id/status</code>.
          </span>
        </div>
      </div>
    </div>
  );
}
