import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-auto border-t border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]">
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 border-b border-[var(--border-strong)] pb-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0 sm:col-span-2">
          <Link
            to="/"
            className="font-display text-2xl font-black uppercase tracking-[0.14em] text-[var(--ink-primary)]"
          >
            CARNIVAL
          </Link>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-[var(--ink-secondary)]">
            Small-batch goods and everyday instruments curated with direct stock tracking, transparent pricing, and straightforward checkout.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Storefront
          </p>
          <ul className="mt-3 space-y-2 text-sm font-medium">
            <li>
              <Link
                to="/shop"
                className="editorial-transition-colors hover:text-[var(--accent-vermilion)]"
              >
                Full Catalogue
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="editorial-transition-colors hover:text-[var(--accent-vermilion)]"
              >
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link
                to="/wishlist"
                className="editorial-transition-colors hover:text-[var(--accent-vermilion)]"
              >
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link
                to="/orders"
                className="editorial-transition-colors hover:text-[var(--accent-vermilion)]"
              >
                Order Tracker
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            Dispatch &amp; Support
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
            <li>Free delivery on orders above ₹999</li>
            <li>Standard shipping ₹99 under ₹999</li>
            <li>Real-time batch stock tracking</li>
            <li>Flexible instant order cancellation</li>
          </ul>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 pt-6 text-xs font-medium text-[var(--ink-secondary)] sm:flex-row sm:items-center">
        <span>CARNIVAL EDITORIAL STOREFRONT</span>
        <span className="tabular-nums">ALL PRICES IN INR · SMALL-BATCH ARCHIVE</span>
      </div>
    </div>
  </footer>
);

export default Footer;
