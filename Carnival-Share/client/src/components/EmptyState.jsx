import { Link } from 'react-router-dom';
import { ArrowRightIcon, PackageIcon } from './icons/Icons';

const EmptyState = ({
  title,
  description,
  actionLabel,
  actionTo = '/shop',
  onAction,
}) => (
  <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 sm:p-12">
    <div className="flex max-w-lg flex-col items-start gap-4">
      <div className="flex h-12 w-12 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-paper)] text-[var(--ink-primary)]">
        <PackageIcon className="h-5 w-5" />
      </div>
      <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
        {title}
      </h2>
      {description && (
        <p className="max-w-prose text-sm leading-relaxed text-[var(--ink-secondary)]">
          {description}
        </p>
      )}
      {actionLabel &&
        (onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="editorial-transition-colors inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
          >
            <span>{actionLabel}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        ) : (
          <Link
            to={actionTo}
            className="editorial-transition-colors inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
          >
            <span>{actionLabel}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        ))}
    </div>
  </div>
);

export default EmptyState;
