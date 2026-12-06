import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminStats } from '../services/orderService';
import { formatCurrency, formatDate } from '../services/formatters';
import AdminLayout from '../components/AdminLayout';
import SpecStrip from '../components/SpecStrip';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import { EditIcon } from '../components/icons/Icons';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getAdminStats()
      .then((res) => {
        if (active) setStats(res.data);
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

  const kpiItems = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue || 0),
      caption: 'Paid non-cancelled orders',
    },
    {
      label: 'Total Orders',
      value: String(stats?.totalOrders ?? 0).padStart(2, '0'),
      caption: 'All fulfilment statuses',
    },
    {
      label: 'Total Products',
      value: String(stats?.totalProducts ?? 0).padStart(2, '0'),
      caption: 'Active & inactive stock',
    },
    {
      label: 'Low Stock',
      value: String(stats?.lowStockProducts?.length ?? 0).padStart(2, '0'),
      caption: 'Threshold: stock ≤ 5 units',
    },
  ];

  return (
    <AdminLayout
      title="Overview"
      subtitle="Live store metrics, inventory alerts, and recent customer orders"
    >
      {loading ? (
        <LoadingState label="Computing store telemetry..." />
      ) : error ? (
        <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-bold text-[var(--bg-paper)]">
          {error}
        </div>
      ) : (
        <div className="space-y-8">
          <SpecStrip heading="Read the label" items={kpiItems} />

          {/* Status Breakdown */}
          <section className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              Orders by Status
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {Object.entries(stats?.ordersByStatus || {}).map(([status, count]) => (
                <div
                  key={status}
                  className="border border-[var(--border-strong)] bg-[var(--bg-paper)] p-4 text-center"
                >
                  <StatusBadge value={status} />
                  <p className="tabular-nums font-display mt-2.5 text-2xl font-black text-[var(--ink-primary)]">
                    {count}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Low Stock + Recent Orders */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Low stock alerts
                </h2>
                <Link
                  to="/admin/products"
                  className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-vermilion)] hover:underline"
                >
                  Manage Inventory →
                </Link>
              </div>

              {stats?.lowStockProducts?.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--ink-secondary)]">
                  All products are stocked above alert threshold.
                </p>
              ) : (
                <div className="mt-2 divide-y divide-[var(--border-hairline)]">
                  {stats.lowStockProducts.map((prod) => (
                    <div
                      key={prod._id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[var(--ink-primary)]">
                          {prod.name}
                        </p>
                        <p className="tabular-nums text-xs text-[var(--ink-secondary)]">
                          {formatCurrency(prod.price)} ·{' '}
                          <span className="font-bold text-[var(--accent-vermilion)]">
                            {prod.stock} left
                          </span>
                        </p>
                      </div>
                      <Link
                        to={`/admin/products/${prod._id}/edit`}
                        className="editorial-transition-colors inline-flex shrink-0 items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
                      >
                        <EditIcon className="h-3.5 w-3.5" />
                        <span>Restock</span>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                  Recent orders
                </h2>
                <Link
                  to="/admin/orders"
                  className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-vermilion)] hover:underline"
                >
                  All Orders →
                </Link>
              </div>

              {stats?.recentOrders?.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--ink-secondary)]">
                  No customer orders placed yet.
                </p>
              ) : (
                <div className="mt-2 divide-y divide-[var(--border-hairline)]">
                  {stats.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[var(--ink-primary)]">
                          {order.userId?.name || 'Customer'}{' '}
                          <span className="tabular-nums font-mono text-xs text-[var(--ink-secondary)]">
                            #{order._id.slice(-6).toUpperCase()}
                          </span>
                        </p>
                        <p className="tabular-nums text-xs text-[var(--ink-secondary)]">
                          {formatDate(order.createdAt)} ·{' '}
                          <span className="font-bold text-[var(--ink-primary)]">
                            {formatCurrency(order.totals?.grandTotal)}
                          </span>
                        </p>
                      </div>
                      <StatusBadge value={order.orderStatus} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboardPage;
