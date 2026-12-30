import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastSeq = 0;

const VARIANT_STYLES = {
  success: {
    container: 'bg-white text-[#0A0A0A]',
    iconWrap: 'bg-[#0D9B5E] text-white',
    icon: CheckCircle2,
  },
  error: {
    container: 'bg-white text-[#0A0A0A]',
    iconWrap: 'bg-[#E61E32] text-white',
    icon: AlertCircle,
  },
  warning: {
    container: 'bg-[#FAFF38] text-[#0A0A0A]',
    iconWrap: 'bg-[#0A0A0A] text-[#FAFF38]',
    icon: AlertTriangle,
  },
  info: {
    container: 'bg-[#0A0A0A] text-white',
    iconWrap: 'bg-[#FAFF38] text-[#0A0A0A]',
    icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, { type = 'info', title = '', duration = 3600 } = {}) => {
      const id = `toast-${Date.now()}-${++toastSeq}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex animate-slide-in-right items-start gap-3 border-[2px] border-[#0A0A0A] p-3.5 shadow-brutal ${style.container}`}
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center ${style.iconWrap}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                {toast.title && (
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider">
                    {toast.title}
                  </p>
                )}
                <p className="mt-0.5 text-xs leading-relaxed opacity-85">
                  {toast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="p-1 opacity-70 transition-opacity hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
