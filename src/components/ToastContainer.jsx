import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
};

export function ToastContainer() {
  const { toasts, dismissToast } = usePortal();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map(({ id, message, tone = 'success' }) => {
        const Icon = ICONS[tone] || CheckCircle2;
        return (
          <div key={id} className={`toast ${tone}`} role="status">
            <Icon size={17} style={{ flexShrink: 0 }} />
            <span>{message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissToast(id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
