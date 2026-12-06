import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../services/formatters';
import { BagIcon, HeartIcon } from './icons/Icons';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const { addItemToCart, toggleWishlist, isWishlisted } = useCart();

  const [adding, setAdding] = useState(false);
  const [toggling, setToggling] = useState(false);

  const wishlisted = isWishlisted(product._id);
  const inStock = product.stock > 0;
  const imageSrc = product.images?.[0] || FALLBACK_PRODUCT_IMAGE;
  const categoryLabel = product.categoryId?.name || 'Archive';

  const handleAddToCart = async () => {
    if (!inStock) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your bag.');
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      const defaultVariant =
        product.variants && product.variants.length > 0
          ? {
              ...(product.variants[0].size && { size: product.variants[0].size }),
              ...(product.variants[0].color && { color: product.variants[0].color }),
            }
          : undefined;
      await addItemToCart({
        productId: product._id,
        variant: defaultVariant,
        quantity: 1,
      });
      toast.success(`Added "${product.name}" to bag`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }

    setToggling(true);
    try {
      const res = await toggleWishlist(product._id);
      toast.success(res.added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(false);
    }
  };

  return (
    <article className="editorial-card flex min-w-0 flex-col border border-[var(--border-strong)] bg-[var(--bg-surface)]">
      <div className="editorial-card-media relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--border-strong)] bg-[var(--bg-elevated)]">
        <Link to={`/products/${product._id}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
        </Link>

        <span
          className={`absolute left-3 top-3 border border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${
            inStock
              ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)]'
              : 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
          }`}
        >
          {inStock ? 'In Stock' : 'Sold Out'}
        </span>

        <button
          type="button"
          onClick={handleWishlist}
          disabled={toggling}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={wishlisted}
          className={`editorial-transition-colors absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-[var(--border-strong)] ${
            wishlisted
              ? 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
              : 'bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          <HeartIcon className="h-4 w-4" filled={wishlisted} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--ink-secondary)]">
            {categoryLabel}
          </p>
          <Link
            to={`/products/${product._id}`}
            className="editorial-transition-colors mt-1.5 block hover:text-[var(--accent-vermilion)]"
          >
            <h3 className="font-display line-clamp-2 text-lg font-bold leading-snug text-[var(--ink-primary)]">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4 space-y-3 border-t border-[var(--border-hairline)] pt-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="tabular-nums text-lg font-bold text-[var(--ink-primary)]">
              {formatCurrency(product.price)}
            </span>
            <span className="tabular-nums text-xs font-semibold text-[var(--ink-secondary)]">
              {inStock ? `${product.stock} left` : 'Out of stock'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock || adding}
            className={`editorial-transition-colors flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] ${
              inStock
                ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]'
                : 'cursor-not-allowed bg-[var(--bg-paper)] text-[var(--ink-secondary)] opacity-60'
            }`}
          >
            <BagIcon className="h-3.5 w-3.5" />
            <span>
              {!inStock ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
