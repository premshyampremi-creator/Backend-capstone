import { useEffect } from 'react';
import { CloseIcon } from './icons/Icons';

const ConfirmModal = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  const confirmStyle =
    variant === 'danger'
      ? 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)] hover:bg-[var(--ink-primary)]'
      : 'bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink-primary)]/60 p-4"
    >
      <div className="w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-paper)] p-6 shadow-[6px_6px_0_var(--ink-primary)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <h3
            id="confirm-modal-title"
            className="font-display text-xl font-bold text-[var(--ink-primary)]"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close modal"
            className="editorial-transition-colors flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)] disabled:opacity-50"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 max-w-prose text-sm leading-relaxed text-[var(--ink-secondary)]">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`editorial-transition-colors border border-[var(--border-strong)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-50 ${confirmStyle}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
