import { MinusIcon, PlusIcon } from './icons/Icons';

const QuantityStepper = ({
  value = 1,
  min = 1,
  max = 99,
  disabled = false,
  onChange,
  size = 'md',
}) => {
  const safeMax = Math.max(min, max);
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < safeMax;

  const btnDim = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const countDim = size === 'sm' ? 'h-8 min-w-[2.5rem] text-xs' : 'h-10 min-w-[3rem] text-sm';

  return (
    <div
      className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={() => canDecrement && onChange(value - 1)}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        className={`editorial-transition-colors flex items-center justify-center border-r border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] disabled:cursor-not-allowed disabled:opacity-40 ${btnDim}`}
      >
        <MinusIcon className="h-3.5 w-3.5" />
      </button>
      <span
        className={`tabular-nums flex items-center justify-center px-2 font-bold text-[var(--ink-primary)] ${countDim}`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => canIncrement && onChange(value + 1)}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        className={`editorial-transition-colors flex items-center justify-center border-l border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] disabled:cursor-not-allowed disabled:opacity-40 ${btnDim}`}
      >
        <PlusIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default QuantityStepper;
