import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getOrderById } from '../services/orderService';
import { formatCurrency, formatDateTime } from '../services/formatters';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowRightIcon } from '../components/icons/Icons';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order && order._id === id) return;
    let active = true;
    setLoading(true);
    getOrderById(id)
      .then((res) => {
        if (active) setOrder(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, order]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <LoadingState label="Retrieving order receipt..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Receipt unavailable"
          description={error || 'Unable to load order receipt.'}
          actionLabel="View Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  const failed = order.paymentStatus === 'failed';

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <div
        className={`border border-[var(--border-strong)] p-6 sm:p-8 ${
          failed
            ? 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
            : 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
        }`}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.18em]">
          {failed ? 'Simulated Payment Declined' : 'Dispatch Confirmed'}
        </p>
        <h1 className="font-display mt-2 text-3xl font-black sm:text-4xl">
          {failed
            ? 'Payment simulation failed — no stock deducted'
            : 'Order recorded in archive'}
        </h1>
        <p className="tabular-nums mt-2 text-xs font-semibold uppercase tracking-[0.14em] opacity-85">
          Receipt #{order._id} · {formatDateTime(order.createdAt)}
        </p>
      </div>

      <div className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
              Order:
            </span>
            <StatusBadge value={order.orderStatus} />
            <span className="ml-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
              Payment:
            </span>
            <StatusBadge value={order.paymentStatus} />
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
            {order.paymentMethod} (Test Mode)
          </span>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              Address Snapshot
            </p>
            <p className="mt-2 text-sm font-bold text-[var(--ink-primary)]">
              {order.addressSnapshot?.fullName}
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">
              {order.addressSnapshot?.street}
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">
              {order.addressSnapshot?.city}, {order.addressSnapshot?.state} —{' '}
              {order.addressSnapshot?.postalCode}
            </p>
            <p className="tabular-nums mt-1 text-xs text-[var(--ink-secondary)]">
              {order.addressSnapshot?.phone}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              Totals Snapshot
            </p>
            <dl className="mt-2 space-y-1 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                <dd className="tabular-nums font-semibold">
                  {formatCurrency(order.totals?.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">Shipping</dt>
                <dd className="tabular-nums font-semibold">
                  {formatCurrency(order.totals?.shipping)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ink-secondary)]">Tax</dt>
                <dd className="tabular-nums font-semibold">
                  {formatCurrency(order.totals?.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--border-strong)] pt-1.5 text-sm font-black">
                <dt>Grand Total</dt>
                <dd className="tabular-nums">
                  {formatCurrency(order.totals?.grandTotal)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 border-t border-[var(--border-strong)] pt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Items Snapshot
          </p>
          <ul className="divide-y divide-[var(--border-hairline)]">
            {order.itemsSnapshot?.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between py-2 text-xs"
              >
                <span className="font-semibold text-[var(--ink-primary)]">
                  {item.name} × {item.quantity}
                </span>
                <span className="tabular-nums font-bold">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-5">
          <Link
            to={`/orders/${order._id}`}
            className="editorial-transition-colors inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
          >
            <span>Track Order</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
          <Link
            to={failed ? '/cart' : '/shop'}
            className="editorial-transition-colors inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]"
          >
            {failed ? 'Return to Bag' : 'Continue Shopping'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
