import { AlertCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import './StatusBanner.css';

export function StatusBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const Icon =
    type === 'error' ? AlertCircle : type === 'success' ? CheckCircle2 : Info;

  return (
    <div className={`status-banner status-${type}`} role="status">
      <div className="status-banner-content">
        <Icon size={18} />
        <span>{message}</span>
      </div>
      {onClose && (
        <button type="button" className="status-banner-close" onClick={onClose}>
          Dismiss
        </button>
      )}
    </div>
  );
}

export function LoadingState({ label = 'Loading your nutrition data...' }) {
  return (
    <div className="loading-state card">
      <Loader2 size={28} className="spin-icon" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state card">
      {Icon && (
        <div className="empty-state-icon">
          <Icon size={26} />
        </div>
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
