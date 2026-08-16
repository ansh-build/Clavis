import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useUiStore } from '../store/uiStore';

export default function Toast() {
  const { toast, hideToast } = useUiStore();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle className="text-green-400" size={20} />,
    error: <AlertCircle className="text-red-400" size={20} />,
    info: <Info className="text-cyan" size={20} />
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 bg-[#0a0a0c] border border-white/10 rounded-lg p-4 shadow-2xl animate-in slide-in-from-bottom-5">
      {icons[toast.type]}
      <span className="text-sm text-white font-medium">{toast.message}</span>
      <button onClick={hideToast} className="ml-2 text-white/40 hover:text-white transition-colors" aria-label="Dismiss">
        <X size={16} />
      </button>
    </div>
  );
}
