const SpecStrip = ({ heading = 'Read the label', items = [], className = '' }) => {
  if (!items.length) return null;

  return (
    <section className={className} aria-label={heading}>
      {heading && (
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink-secondary)]">
            {heading}
          </p>
        </div>
      )}
      <div className="grid grid-cols-2 border-t border-l border-[var(--border-strong)] bg-[var(--bg-surface)] lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex min-w-0 flex-col justify-between border-r border-b border-[var(--border-strong)] px-4 py-4 sm:px-5 sm:py-5"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              {item.label}
            </span>
            <span className="font-display tabular-nums mt-2 text-xl font-bold leading-tight text-[var(--ink-primary)] sm:text-2xl">
              {item.value}
            </span>
            {item.caption && (
              <span className="mt-1 text-xs text-[var(--ink-secondary)]">
                {item.caption}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default SpecStrip;
