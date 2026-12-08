export const STATUS_COLOUR_MAP = {
  booked: {
    label: 'Booked',
    color: 'var(--status-booked-fg)',
    backgroundColor: 'var(--status-booked-bg)',
    borderColor: 'var(--status-booked-border)'
  },
  'in-transit': {
    label: 'In Transit',
    color: 'var(--status-transit-fg)',
    backgroundColor: 'var(--status-transit-bg)',
    borderColor: 'var(--status-transit-border)'
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    color: 'var(--status-ofd-fg)',
    backgroundColor: 'var(--status-ofd-bg)',
    borderColor: 'var(--status-ofd-border)'
  },
  delivered: {
    label: 'Delivered',
    color: 'var(--status-delivered-fg)',
    backgroundColor: 'var(--status-delivered-bg)',
    borderColor: 'var(--status-delivered-border)'
  },
  cancelled: {
    label: 'Cancelled',
    color: 'var(--status-cancelled-fg)',
    backgroundColor: 'var(--status-cancelled-bg)',
    borderColor: 'var(--status-cancelled-border)'
  }
};

export default function StatusBadge({ status }) {
  const style = STATUS_COLOUR_MAP[status] || STATUS_COLOUR_MAP.booked;

  return (
    <span
      className="sp-status-badge"
      style={{
        color: style.color,
        backgroundColor: style.backgroundColor,
        borderColor: style.borderColor
      }}
    >
      <span className="sp-status-dot" aria-hidden="true" />
      {style.label}
    </span>
  );
}
