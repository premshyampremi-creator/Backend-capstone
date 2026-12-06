import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createProductReview,
  getProductById,
} from '../services/productService';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  formatDate,
} from '../services/formatters';
import SpecStrip from '../components/SpecStrip';
import QuantityStepper from '../components/QuantityStepper';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import {
  ArrowLeftIcon,
  BagIcon,
  HeartIcon,
  StarIcon,
} from '../components/icons/Icons';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const { addItemToCart, toggleWishlist, isWishlisted } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProductById(id);
      setProduct(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Always reset local selection state when switching product IDs
  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedVariantIdx(0);
    setQuantity(1);
    setReviewError('');
    loadProduct();
  }, [id, loadProduct]);

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your bag.');
      navigate('/login');
      return;
    }

    const chosenVariant =
      product.variants && product.variants.length > 0
        ? product.variants[selectedVariantIdx]
        : null;

    setAdding(true);
    try {
      await addItemToCart({
        productId: product._id,
        variant: chosenVariant
          ? {
              ...(chosenVariant.size && { size: chosenVariant.size }),
              ...(chosenVariant.color && { color: chosenVariant.color }),
            }
          : undefined,
        quantity,
      });
      toast.success(`Added ${quantity} × "${product.name}" to bag`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const res = await toggleWishlist(product._id);
      toast.success(res.added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!comment.trim()) {
      setReviewError('Please write a short review before submitting.');
      return;
    }

    setReviewSubmitting(true);
    try {
      await createProductReview(product._id, {
        rating: Number(rating),
        comment: comment.trim(),
      });
      toast.success('Review posted');
      setComment('');
      setRating(5);
      await loadProduct();
    } catch (err) {
      setReviewError(err.message);
      toast.error(err.message);
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingState label="Opening specification sheet..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          title="Product unavailable"
          description={error || 'The requested catalogue item could not be found.'}
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [FALLBACK_PRODUCT_IMAGE];
  const currentImage = gallery[activeImageIdx] || gallery[0];
  const inStock = product.stock > 0;
  const wishlisted = isWishlisted(product._id);
  const variants = product.variants || [];
  const lineTotal = product.price * quantity;

  const specItems = [
    {
      label: 'Unit Price',
      value: formatCurrency(product.price),
      caption: 'Inclusive of craft finish',
    },
    {
      label: 'Availability',
      value: inStock ? `${product.stock} Units` : 'Sold Out',
      caption: inStock ? 'Ready for dispatch' : 'Out of stock',
    },
    {
      label: 'Department',
      value: product.categoryId?.name || 'Archive',
      caption: product.categoryId?.slug ? `/${product.categoryId.slug}` : 'Catalogued',
    },
    {
      label: 'Variants',
      value: String(variants.length || 1).padStart(2, '0'),
      caption: variants.length > 0 ? 'Selectable editions' : 'Standard issue',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="editorial-transition-colors inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:text-[var(--accent-vermilion)]"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        <span>Back to Catalogue</span>
      </Link>

      {/* Main Split Showcase */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Framed Gallery */}
        <div className="min-w-0 lg:col-span-6">
          <div className="aspect-[4/5] w-full overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
            <img
              src={currentImage}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`aspect-square overflow-hidden border ${
                    idx === activeImageIdx
                      ? 'border-2 border-[var(--accent-vermilion)]'
                      : 'border-[var(--border-strong)] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} plate ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Editorial Copy & Controls */}
        <div className="flex min-w-0 flex-col justify-between border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
                {product.categoryId?.name || 'Archive Release'}
              </span>
              <span
                className={`border border-[var(--border-strong)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] ${
                  inStock
                    ? 'bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                    : 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
                }`}
              >
                {inStock ? 'In Stock' : 'Sold Out'}
              </span>
            </div>

            <h1 className="font-display mt-5 text-3xl font-black leading-tight text-[var(--ink-primary)] sm:text-4xl">
              {product.name}
            </h1>

            <p className="tabular-nums mt-3 text-2xl font-bold text-[var(--ink-primary)]">
              {formatCurrency(product.price)}
            </p>

            <p className="mt-4 max-w-prose text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {product.description}
            </p>

            {/* Variant Selector Tiles */}
            {variants.length > 0 && (
              <div className="mt-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                  Pick your edition
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {variants.map((variant, idx) => {
                    const selected = idx === selectedVariantIdx;
                    const labelParts = [variant.size, variant.color].filter(Boolean);
                    const variantLabel =
                      labelParts.length > 0 ? labelParts.join(' · ') : `Option ${idx + 1}`;
                    return (
                      <button
                        key={`${variantLabel}-${idx}`}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`editorial-transition-colors flex items-center justify-between border border-[var(--border-strong)] px-3.5 py-2.5 text-left ${
                          selected
                            ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]'
                        }`}
                      >
                        <span className="text-xs font-bold uppercase tracking-[0.1em]">
                          {variantLabel}
                        </span>
                        <span className="tabular-nums text-[11px] font-semibold opacity-80">
                          {variant.stock ?? product.stock} qty
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quantity Stepper + Live Total + Actions */}
          <div className="mt-8 border-t border-[var(--border-strong)] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                  Quantity
                </p>
                <QuantityStepper
                  value={quantity}
                  min={1}
                  max={Math.max(1, product.stock)}
                  disabled={!inStock}
                  onChange={setQuantity}
                />
              </div>

              <div className="text-right">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                  Live Readout
                </p>
                <p className="tabular-nums font-display mt-1 text-2xl font-black text-[var(--ink-primary)]">
                  Total {formatCurrency(lineTotal)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock || adding}
                className={`editorial-transition-colors flex flex-1 items-center justify-center gap-2 border border-[var(--border-strong)] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] ${
                  inStock
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]'
                    : 'cursor-not-allowed bg-[var(--bg-paper)] text-[var(--ink-secondary)] opacity-60'
                }`}
              >
                <BagIcon className="h-4 w-4" />
                <span>
                  {!inStock
                    ? 'Out of Stock'
                    : adding
                      ? 'Adding to Bag...'
                      : 'Add to Cart'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`editorial-transition-colors inline-flex items-center justify-center gap-2 border border-[var(--border-strong)] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] ${
                  wishlisted
                    ? 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]'
                }`}
              >
                <HeartIcon className="h-4 w-4" filled={wishlisted} />
                <span>{wishlisted ? 'Saved' : 'Save to Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Read the label — 4-Cell Product Spec Strip */}
      <SpecStrip heading="Read the label" items={specItems} className="mt-10" />

      {/* Customer Reviews */}
      <section className="mt-12 grid grid-cols-1 gap-8 border-t border-[var(--border-strong)] pt-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-orange)]">
            Owner Dispatches
          </p>
          <h2 className="font-display mt-1 text-2xl font-black text-[var(--ink-primary)]">
            Verified reviews ({product.reviews?.length || 0})
          </h2>

          {!product.reviews || product.reviews.length === 0 ? (
            <p className="mt-4 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 text-sm text-[var(--ink-secondary)]">
              No reviews filed yet for this item.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {product.reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[var(--accent-vermilion)]">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <StarIcon
                          key={idx}
                          className="h-4 w-4"
                          filled={idx < rev.rating}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                      {rev.userId?.name || 'Verified Buyer'} · {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-[var(--ink-primary)]">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
            <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              File a review
            </h3>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Share notes on build quality, finish, and daily usability.
            </p>

            {reviewError && (
              <div className="mt-4 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-3.5 py-2.5 text-xs font-semibold text-[var(--bg-paper)]">
                {reviewError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="review-rating"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
                >
                  Rating
                </label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]"
                >
                  Review Notes
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How does this object hold up in everyday use?"
                  className="w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-secondary)]/70"
                />
              </div>

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="editorial-transition-colors w-full border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:opacity-50"
              >
                {reviewSubmitting
                  ? 'Posting Review...'
                  : isAuthenticated
                    ? 'Submit Review'
                    : 'Sign In to Review'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
