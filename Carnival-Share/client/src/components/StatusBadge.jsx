const STATUS_TONES = {
  Placed: 'bg-[var(--bg-surface)] text-[var(--ink-primary)]',
  Confirmed: 'bg-[var(--accent-gold)] text-[var(--ink-primary)]',
  Shipped: 'bg-[var(--accent-orange)] text-[var(--bg-paper)]',
  Delivered: 'bg-[var(--ink-primary)] text-[var(--bg-paper)]',
  Cancelled: 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]',
  paid: 'bg-[var(--ink-primary)] text-[var(--bg-paper)]',
  pending: 'bg-[var(--accent-gold)] text-[var(--ink-primary)]',
  failed: 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]',
  refunded: 'bg-[var(--accent-orange)] text-[var(--bg-paper)]',
  active: 'bg-[var(--ink-primary)] text-[var(--bg-paper)]',
  inactive: 'bg-[var(--bg-surface)] text-[var(--ink-secondary)]',
};

const StatusBadge = ({ value, className = '' }) => {
  const tone =
    STATUS_TONES[value] || 'bg-[var(--bg-surface)] text-[var(--ink-primary)]';

  return (
    <span
      className={`inline-block border border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] ${tone} ${className}`}
    >
      {value || '—'}
    </span>
  );
};

export default StatusBadge;
