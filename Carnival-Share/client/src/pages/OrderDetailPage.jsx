import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cancelOrder, getOrderById } from '../services/orderService';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDateTime } from '../services/formatters';
import OrderStatusStepper from '../components/OrderStatusStepper';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowLeftIcon } from '../components/icons/Icons';

const OrderDetailPage = () => {
  const { id } = useParams();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getOrderById(id);
      setOrder(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await cancelOrder(id);
      setOrder(res.data);
      setCancelOpen(false);
      toast.success('Order cancelled and stock restored');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <LoadingState label="Loading order dossier..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <EmptyState
          title="Order not accessible"
          description={error || 'Unable to load this order.'}
          actionLabel="My Orders"
          actionTo="/orders"
        />
      </div>
    );
  }

  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/orders"
        className="editorial-transition-colors inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:text-[var(--accent-vermilion)]"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        <span>All Orders</span>
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge value={order.orderStatus} />
            <StatusBadge value={order.paymentStatus} />
          </div>
          <h1 className="font-display tabular-nums mt-2 text-2xl font-black text-[var(--ink-primary)] sm:text-3xl">
            Order #{order._id}
          </h1>
          <p className="tabular-nums mt-1 text-xs font-medium text-[var(--ink-secondary)]">
            Placed {formatDateTime(order.createdAt)} · Payment via {order.paymentMethod}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            className="editorial-transition-colors w-fit border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--ink-primary)]"
          >
            Cancel Order
          </button>
        )}
      </div>

      <div className="mt-6">
        <OrderStatusStepper status={order.orderStatus} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Delivery Snapshot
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
          <p className="text-xs text-[var(--ink-secondary)]">
            {order.addressSnapshot?.country}
          </p>
          <p className="tabular-nums mt-1.5 text-xs font-semibold text-[var(--ink-primary)]">
            {order.addressSnapshot?.phone}
          </p>
        </div>

        <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Financial Snapshot
          </p>
          <dl className="mt-3 space-y-1.5 text-sm">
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
            <div className="flex justify-between border-t border-[var(--border-strong)] pt-2 text-base font-black">
              <dt>Grand Total</dt>
              <dd className="tabular-nums font-display text-xl">
                {formatCurrency(order.totals?.grandTotal)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
          Items Snapshot
        </p>
        <div className="divide-y divide-[var(--border-hairline)]">
          {order.itemsSnapshot?.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-bold text-[var(--ink-primary)]">{item.name}</p>
                {(item.variant?.size || item.variant?.color) && (
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-secondary)]">
                    {[item.variant?.size, item.variant?.color]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                <p className="tabular-nums text-xs text-[var(--ink-secondary)]">
                  {formatCurrency(item.price)} × {item.quantity}
                </p>
              </div>
              <span className="tabular-nums font-bold text-[var(--ink-primary)]">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={cancelOpen}
        title="Cancel Order"
        message={`Cancel order #${order._id.slice(-8).toUpperCase()}? Inventory will be restored to stock immediately.`}
        confirmLabel="Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
};

export default OrderDetailPage;
