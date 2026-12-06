import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../services/orderService';
import { formatCurrency, formatDateTime } from '../services/formatters';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowRightIcon } from '../components/icons/Icons';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getMyOrders()
      .then((res) => {
        if (active) setOrders(res.data || []);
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
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--border-strong)] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
          Order Ledger
        </p>
        <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
          My orders ({orders.length})
        </h1>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState label="Retrieving your order history..." />
        ) : error ? (
          <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-semibold text-[var(--bg-paper)]">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders placed yet"
            description="Complete a simulated checkout from your shopping bag to track deliveries here."
            actionLabel="Browse Catalogue"
            actionTo="/shop"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order._id}
                className="flex flex-col justify-between gap-4 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="tabular-nums font-mono text-sm font-bold text-[var(--ink-primary)]">
                      #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <StatusBadge value={order.orderStatus} />
                    <StatusBadge value={order.paymentStatus} />
                  </div>
                  <p className="tabular-nums text-xs text-[var(--ink-secondary)]">
                    Placed {formatDateTime(order.createdAt)} ·{' '}
                    {order.itemsSnapshot?.length || 0} item(s) ·{' '}
                    {order.paymentMethod}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-right">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                      Total
                    </p>
                    <p className="tabular-nums font-display text-xl font-black text-[var(--ink-primary)]">
                      {formatCurrency(order.totals?.grandTotal)}
                    </p>
                  </div>

                  <Link
                    to={`/orders/${order._id}`}
                    className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
                  >
                    <span>Details</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;
