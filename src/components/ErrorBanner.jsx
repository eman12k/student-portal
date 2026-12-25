import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorBanner({ title = 'Unable to load academic data', message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-text">
        <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>{title}</strong>
          <div style={{ marginTop: 2, opacity: 0.92 }}>{message}</div>
        </div>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
}
