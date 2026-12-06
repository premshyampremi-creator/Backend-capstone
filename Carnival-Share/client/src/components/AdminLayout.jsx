import { NavLink } from 'react-router-dom';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
];

const AdminLayout = ({ title, subtitle, actions, children }) => (
  <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <div className="border-b border-[var(--border-strong)] pb-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
            Admin Dispatch Desk
          </p>
          <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 max-w-prose text-sm text-[var(--ink-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      <nav
        aria-label="Admin sections"
        className="mt-6 flex flex-wrap gap-2"
      >
        {ADMIN_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `editorial-transition-colors border border-[var(--border-strong)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] ${
                isActive
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                  : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="pt-8">{children}</div>
  </div>
);

export default AdminLayout;
