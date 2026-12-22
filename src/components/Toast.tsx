import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useUiStore } from '../store/uiStore';

export default function Toast() {
  const { toast, hideToast } = useUiStore();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle size={18} className="toast-icon toast-icon--success" />,
    error: <AlertCircle size={18} className="toast-icon toast-icon--error" />,
    info: <Info size={18} className="toast-icon toast-icon--info" />,
  };

  return (
    <div className="clavis-toast" role="status" aria-live="polite">
      {icons[toast.type]}
      <span className="clavis-toast__msg">{toast.message}</span>
      <button
        type="button"
        onClick={hideToast}
        className="clavis-toast__close"
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>
    </div>
  );
}
