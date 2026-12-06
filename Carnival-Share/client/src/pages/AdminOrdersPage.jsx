import { useCallback, useEffect, useState } from 'react';
import { getAllOrders, updateOrderStatus } from '../services/orderService';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDateTime } from '../services/formatters';
import AdminLayout from '../components/AdminLayout';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { CloseIcon, EyeIcon } from '../components/icons/Icons';

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const FILTER_OPTIONS = ['', ...ORDER_STATUSES];

const AdminOrdersPage = () => {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAllOrders(statusFilter ? { status: statusFilter } : {});
      setOrders(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!selectedOrder) return undefined;
    const onEsc = (e) => {
      if (e.key === 'Escape') setSelectedOrder(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selectedOrder]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? res.data : o))
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(res.data);
      }
      toast.success(`Order updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <AdminLayout
      title="Orders"
      subtitle="Filter store orders and advance fulfilment status cleanly"
    >
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
        {FILTER_OPTIONS.map((st) => (
          <button
            key={st || 'all'}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`editorial-transition-colors border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
              statusFilter === st
                ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {st || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading orders ledger..." />
      ) : error ? (
        <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-bold text-[var(--bg-paper)]">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders match this status"
          description="Select All or wait for new customer checkouts."
          actionLabel="Show All Orders"
          onAction={() => setStatusFilter('')}
        />
      ) : (
        <div className="overflow-x-auto border border-[var(--border-strong)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-strong)] bg-[var(--bg-paper)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              <tr>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-[var(--bg-elevated)]">
                  <td className="tabular-nums px-4 py-3.5 font-mono text-xs font-bold text-[var(--ink-primary)]">
                    #{order._id.slice(-8).toUpperCase()}
                    <div className="mt-0.5 font-sans text-[11px] font-normal text-[var(--ink-secondary)]">
                      {formatDateTime(order.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[var(--ink-primary)]">
                      {order.userId?.name || 'Customer'}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {order.userId?.email || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                        {order.paymentMethod || 'MOCK'}
                      </span>
                      <StatusBadge value={order.paymentStatus} className="w-fit" />
                    </div>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 font-bold text-[var(--ink-primary)]">
                    {formatCurrency(order.totals?.grandTotal)}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Update status for ${order._id}`}
                      value={order.orderStatus}
                      disabled={updatingId === order._id}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="h-9 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 text-xs font-bold text-[var(--ink-primary)] disabled:opacity-50"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
                    >
                      <EyeIcon className="h-3.5 w-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOrder(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink-primary)]/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[var(--border-strong)] bg-[var(--bg-paper)] p-6 shadow-[6px_6px_0_var(--ink-primary)]">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-strong)] pb-4">
              <div>
                <h3 className="font-display tabular-nums text-xl font-black text-[var(--ink-primary)]">
                  Order #{selectedOrder._id}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
                  {selectedOrder.userId?.name} ({selectedOrder.userId?.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order snapshot"
                className="editorial-transition-colors flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  Address Snapshot
                </p>
                <p className="mt-2 text-sm font-bold text-[var(--ink-primary)]">
                  {selectedOrder.addressSnapshot?.fullName}
                </p>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {selectedOrder.addressSnapshot?.street}
                </p>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {selectedOrder.addressSnapshot?.city},{' '}
                  {selectedOrder.addressSnapshot?.state} —{' '}
                  {selectedOrder.addressSnapshot?.postalCode}
                </p>
                <p className="tabular-nums mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                  {selectedOrder.addressSnapshot?.phone}
                </p>
              </div>

              <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  Totals ({selectedOrder.paymentMethod})
                </p>
                <dl className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                    <dd className="tabular-nums font-semibold">
                      {formatCurrency(selectedOrder.totals?.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Shipping</dt>
                    <dd className="tabular-nums font-semibold">
                      {formatCurrency(selectedOrder.totals?.shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Tax</dt>
                    <dd className="tabular-nums font-semibold">
                      {formatCurrency(selectedOrder.totals?.tax)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[var(--border-strong)] pt-1.5 text-sm font-black">
                    <dt>Grand Total</dt>
                    <dd className="tabular-nums">
                      {formatCurrency(selectedOrder.totals?.grandTotal)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-5 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Items Snapshot
              </p>
              <div className="divide-y divide-[var(--border-hairline)]">
                {selectedOrder.itemsSnapshot?.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[var(--ink-primary)]">
                        {item.name}
                      </p>
                      <p className="tabular-nums text-[var(--ink-secondary)]">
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
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrdersPage;
