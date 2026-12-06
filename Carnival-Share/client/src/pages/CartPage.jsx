import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../services/formatters';
import QuantityStepper from '../components/QuantityStepper';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowRightIcon, TrashIcon } from '../components/icons/Icons';

// Matches server computeOrderTotals rules
const calculateSummary = (subtotal) => {
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;
  return { subtotal, shipping, tax, grandTotal };
};

const CartPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { cart, cartLoading, updateQuantity, removeItem, emptyCart } = useCart();

  const [busyId, setBusyId] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleQtyChange = async (itemId, nextQty) => {
    setBusyId(itemId);
    try {
      await updateQuantity(itemId, nextQty);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleRemove = async (itemId) => {
    setBusyId(itemId);
    try {
      await removeItem(itemId);
      toast.success('Removed item from bag');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleClearCart = async () => {
    setClearing(true);
    try {
      await emptyCart();
      toast.success('Shopping bag cleared');
      setConfirmClearOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setClearing(false);
    }
  };

  const items = cart?.items || [];
  const summary = calculateSummary(cart?.subtotal || 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
            Dispatch Bag
          </p>
          <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
            Shopping bag ({cart?.totalItems || 0})
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="editorial-transition-colors inline-flex w-fit items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-vermilion)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Clear Bag</span>
          </button>
        )}
      </div>

      <div className="mt-8">
        {cartLoading ? (
          <LoadingState label="Syncing shopping bag..." />
        ) : items.length === 0 ? (
          <EmptyState
            title="Your shopping bag is empty"
            description="Browse our small-batch catalogue to add instruments, apparel, or gear to your bag."
            actionLabel="Browse Shop"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Line Items */}
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => {
                const prod = item.productId || {};
                const variantParts = [
                  item.variant?.size,
                  item.variant?.color,
                ].filter(Boolean);
                const itemBusy = busyId === item._id;

                return (
                  <article
                    key={item._id}
                    className="flex flex-col gap-4 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <Link
                        to={`/products/${prod._id}`}
                        className="h-24 w-20 shrink-0 overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
                      >
                        <img
                          src={prod.images?.[0] || FALLBACK_PRODUCT_IMAGE}
                          alt={prod.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0">
                        <Link
                          to={`/products/${prod._id}`}
                          className="editorial-transition-colors font-display block truncate text-lg font-bold text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)]"
                        >
                          {prod.name}
                        </Link>
                        {variantParts.length > 0 && (
                          <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                            {variantParts.join(' · ')}
                          </p>
                        )}
                        <p className="tabular-nums mt-1.5 text-sm font-semibold text-[var(--ink-primary)]">
                          {formatCurrency(prod.price)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                      <QuantityStepper
                        size="sm"
                        value={item.quantity}
                        min={1}
                        max={Math.max(1, prod.stock || 99)}
                        disabled={itemBusy}
                        onChange={(qty) => handleQtyChange(item._id, qty)}
                      />

                      <div className="text-right">
                        <p className="tabular-nums text-base font-bold text-[var(--ink-primary)]">
                          {formatCurrency((prod.price || 0) * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(item._id)}
                        disabled={itemBusy}
                        aria-label={`Remove ${prod.name}`}
                        className="editorial-transition-colors flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)] disabled:opacity-50"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Summary */}
            <aside className="lg:col-span-4">
              <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
                <h2 className="font-display border-b border-[var(--border-strong)] pb-3 text-xl font-bold text-[var(--ink-primary)]">
                  Order ledger
                </h2>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                    <dd className="tabular-nums font-bold text-[var(--ink-primary)]">
                      {formatCurrency(summary.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Shipping</dt>
                    <dd className="tabular-nums font-bold text-[var(--ink-primary)]">
                      {summary.shipping === 0
                        ? 'FREE'
                        : formatCurrency(summary.shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Estimated Tax (5%)</dt>
                    <dd className="tabular-nums font-bold text-[var(--ink-primary)]">
                      {formatCurrency(summary.tax)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[var(--border-strong)] pt-3 text-base font-black text-[var(--ink-primary)]">
                    <dt>Total</dt>
                    <dd className="tabular-nums font-display text-xl">
                      {formatCurrency(summary.grandTotal)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 border border-[var(--border-strong)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]">
                  {summary.subtotal >= 999
                    ? 'Free delivery unlocked on this order.'
                    : `Add ${formatCurrency(Math.max(0, 999 - summary.subtotal))} more for free delivery.`}
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="editorial-transition-colors mt-5 flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear Shopping Bag"
        message="Remove every item from your shopping bag?"
        confirmLabel="Clear Bag"
        loading={clearing}
        onConfirm={handleClearCart}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};

export default CartPage;
