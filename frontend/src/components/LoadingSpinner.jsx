import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="sp-spinner-wrap" role="status" aria-live="polite">
      <Loader2 size={26} className="sp-spin" color="var(--sp-action-blue)" />
      <span>{label}</span>
    </div>
  );
}
