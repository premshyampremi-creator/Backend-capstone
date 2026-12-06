import { CheckIcon } from './icons/Icons';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

const OrderStatusStepper = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)]">
        Order Cancelled — Any paid balance is marked refunded and inventory restored.
      </div>
    );
  }

  const activeIdx = Math.max(0, STEPS.indexOf(status));

  return (
    <div
      className="grid grid-cols-2 border-t border-l border-[var(--border-strong)] bg-[var(--bg-surface)] sm:grid-cols-4"
      aria-label="Order progress"
    >
      {STEPS.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <div
            key={step}
            className={`flex items-center gap-2.5 border-r border-b border-[var(--border-strong)] px-4 py-3 ${
              done ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]' : 'text-[var(--ink-secondary)]'
            }`}
          >
            <span
              className={`tabular-nums flex h-6 w-6 shrink-0 items-center justify-center border text-xs font-bold ${
                done
                  ? 'border-[var(--bg-paper)] bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
              }`}
            >
              {idx < activeIdx ? <CheckIcon className="h-3.5 w-3.5" /> : idx + 1}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.12em]">
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default OrderStatusStepper;
