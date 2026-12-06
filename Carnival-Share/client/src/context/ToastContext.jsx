import { createContext, useCallback, useMemo, useState } from 'react';

export const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 3600) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, duration);
      }
      return id;
    },
    []
  );

  const value = useMemo(
    () => ({
      showToast,
      dismissToast,
      success: (msg) => showToast(msg, 'success'),
      error: (msg) => showToast(msg, 'error'),
      info: (msg) => showToast(msg, 'info'),
    }),
    [showToast, dismissToast]
  );

  const accentBarByType = {
    success: 'bg-[var(--ink-primary)] text-[var(--bg-paper)]',
    error: 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]',
    info: 'bg-[var(--accent-gold)] text-[var(--ink-primary)]',
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-80 max-w-[calc(100%-2.5rem)] flex-col gap-2.5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-stretch border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-[4px_4px_0_var(--ink-primary)]"
          >
            <div
              className={`flex w-2 shrink-0 ${accentBarByType[toast.type] || accentBarByType.info}`}
            />
            <div className="flex flex-1 items-center justify-between gap-3 px-3.5 py-2.5">
              <p className="text-xs font-semibold leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="editorial-transition-colors shrink-0 border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
              >
                Close
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
