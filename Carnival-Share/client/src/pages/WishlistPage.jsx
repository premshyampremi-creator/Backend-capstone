import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../services/formatters';
import EmptyState from '../components/EmptyState';
import { BagIcon, TrashIcon } from '../components/icons/Icons';

const WishlistPage = () => {
  const toast = useToast();
  const { wishlist, addItemToCart, removeWishlist } = useCart();
  const [busyId, setBusyId] = useState('');

  const handleMoveToCart = async (product) => {
    if (product.stock <= 0) return;
    setBusyId(product._id);
    try {
      await addItemToCart({ productId: product._id, quantity: 1 });
      toast.success(`Added "${product.name}" to bag`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleRemove = async (product) => {
    setBusyId(product._id);
    try {
      await removeWishlist(product._id);
      toast.success(`Removed "${product.name}" from wishlist`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--border-strong)] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
          Saved Archive
        </p>
        <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
          Wishlist ({wishlist.length})
        </h1>
      </div>

      <div className="mt-8">
        {wishlist.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any catalogue object to keep track of it here."
            actionLabel="Explore Shop"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((prod) => {
              const inStock = prod.stock > 0;
              const isBusy = busyId === prod._id;

              return (
                <article
                  key={prod._id}
                  className="editorial-card flex min-w-0 flex-col border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                >
                  <Link
                    to={`/products/${prod._id}`}
                    className="editorial-card-media relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--border-strong)] bg-[var(--bg-elevated)]"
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

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <Link
                        to={`/products/${prod._id}`}
                        className="editorial-transition-colors font-display line-clamp-2 text-lg font-bold text-[var(--ink-primary)] hover:text-[var(--accent-vermilion)]"
                      >
                        {prod.name}
                      </Link>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="tabular-nums text-base font-bold text-[var(--ink-primary)]">
                          {formatCurrency(prod.price)}
                        </span>
                        <span className="tabular-nums text-xs font-semibold text-[var(--ink-secondary)]">
                          {inStock ? `${prod.stock} in stock` : 'Sold Out'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 border-t border-[var(--border-hairline)] pt-4">
                      <button
                        type="button"
                        disabled={!inStock || isBusy}
                        onClick={() => handleMoveToCart(prod)}
                        className="editorial-transition-colors flex flex-1 items-center justify-center gap-1.5 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-3 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <BagIcon className="h-3.5 w-3.5" />
                        <span>{inStock ? 'Add to Cart' : 'Sold Out'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemove(prod)}
                        aria-label={`Remove ${prod.name}`}
                        className="editorial-transition-colors flex items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-paper)] px-3 py-2.5 text-[var(--ink-primary)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)] disabled:opacity-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
