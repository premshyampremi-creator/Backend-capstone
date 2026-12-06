const LoadingState = ({ label = 'Loading catalogue...' }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex flex-col items-start gap-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
  >
    <div className="flex items-center gap-3">
      <span className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--bg-paper)]">
        Fetching
      </span>
      <span className="text-sm font-semibold text-[var(--ink-primary)]">
        {label}
      </span>
    </div>
    <div className="h-1.5 w-48 max-w-full overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-paper)]">
      <div className="editorial-pulse-bar h-full w-full bg-[var(--ink-primary)]" />
    </div>
  </div>
);

export default LoadingState;
