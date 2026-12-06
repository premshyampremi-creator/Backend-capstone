import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getCategories } from '../services/categoryService';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import {
  BagIcon,
  ChevronDownIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  UserIcon,
} from './icons/Icons';

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { totalItems, wishlistCount } = useCart();

  const [categories, setCategories] = useState([]);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const catRef = useRef(null);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((res) => {
        if (active) setCategories(res.data || []);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setCatOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `editorial-transition-colors text-xs font-bold uppercase tracking-[0.14em] ${
      isActive
        ? 'text-[var(--accent-vermilion)] underline decoration-2 underline-offset-4'
        : 'text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-strong)] bg-[var(--bg-paper)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>

          <div ref={catRef} className="relative">
            <button
              type="button"
              onClick={() => setCatOpen((prev) => !prev)}
              aria-expanded={catOpen}
              aria-haspopup="true"
              className="editorial-transition-colors inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)]"
            >
              <span>Categories</span>
              <ChevronDownIcon className="h-3.5 w-3.5" />
            </button>

            {catOpen && (
              <div className="absolute left-0 top-full z-50 mt-3 w-56 border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[4px_4px_0_var(--ink-primary)]">
                <Link
                  to="/shop"
                  onClick={() => setCatOpen(false)}
                  className="editorial-transition-colors block border-b border-[var(--border-hairline)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
                >
                  All Categories
                </Link>
                {categories.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-[var(--ink-secondary)]">
                    No categories loaded.
                  </p>
                ) : (
                  categories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        setCatOpen(false);
                        navigate(`/shop?category=${encodeURIComponent(cat.slug)}`);
                      }}
                      className="editorial-transition-colors block w-full border-b border-[var(--border-hairline)] px-4 py-2.5 text-left text-xs font-semibold text-[var(--ink-primary)] last:border-b-0 hover:bg-[var(--bg-surface)] hover:text-[var(--accent-vermilion)]"
                    >
                      {cat.name}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="editorial-transition-colors flex h-10 w-10 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] lg:hidden"
        >
          {mobileOpen ? (
            <CloseIcon className="h-4 w-4" />
          ) : (
            <MenuIcon className="h-4 w-4" />
          )}
        </button>

        {/* Center Wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-black uppercase tracking-[0.14em] text-[var(--ink-primary)] sm:text-2xl"
        >
          CARNIVAL
        </Link>

        {/* Right Utility Triggers */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount})`}
            className="editorial-transition-colors inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)]"
          >
            <HeartIcon className="h-4 w-4" filled={wishlistCount > 0} />
            <span className="hidden sm:inline">Wishlist</span>
            <span className="tabular-nums font-bold">({wishlistCount})</span>
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart (${totalItems})`}
            className="editorial-transition-colors inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)]"
          >
            <BagIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums font-bold">({totalItems})</span>
          </Link>

          {isAuthenticated ? (
            <Link
              to="/profile"
              className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {user?.name?.split(' ')[0] || 'Account'}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            <Link
              to="/shop"
              onClick={() => setMobileOpen(false)}
              className="border-b border-[var(--border-hairline)] pb-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]"
            >
              Shop Full Catalogue
            </Link>
            {categories.length > 0 && (
              <div className="border-b border-[var(--border-hairline)] pb-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate(`/shop?category=${encodeURIComponent(cat.slug)}`);
                      }}
                      className="border border-[var(--border-strong)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-primary)]"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {isAuthenticated && (
              <Link
                to="/orders"
                onClick={() => setMobileOpen(false)}
                className="border-b border-[var(--border-hairline)] pb-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]"
              >
                My Orders
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="border-b border-[var(--border-hairline)] pb-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-vermilion)]"
              >
                Admin Portal
              </Link>
            )}
            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]"
            >
              {isAuthenticated ? 'Account & Addresses' : 'Sign In / Register'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
