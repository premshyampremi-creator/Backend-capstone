const DEFAULT_SEGMENTS = [
  'FREE DELIVERY ABOVE ₹999',
  'CURATED SMALL-BATCH STOCK',
  'NEW ARRIVALS NOW LIVE',
  'DIRECT STUDIO DISPATCH',
];

const MarqueeTicker = ({ items = DEFAULT_SEGMENTS }) => {
  const renderGroup = (suffix) =>
    items.map((text, idx) => (
      <span
        key={`${suffix}-${idx}`}
        className="inline-flex items-center gap-6 px-6 text-xs font-bold uppercase tracking-[0.2em] sm:text-sm"
      >
        <span>{text}</span>
        <span aria-hidden="true" className="text-[var(--ink-primary)]">
          ■
        </span>
      </span>
    ));

  return (
    <section
      aria-label="Store announcements ribbon"
      className="w-full overflow-hidden border-y border-[var(--border-strong)] bg-[var(--accent-vermilion)] py-3 text-[var(--bg-paper)]"
    >
      <div className="marquee-track">
        <div className="flex shrink-0 items-center">{renderGroup('a')}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {renderGroup('b')}
        </div>
      </div>
    </section>
  );
};

export default MarqueeTicker;
