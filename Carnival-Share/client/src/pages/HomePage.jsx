import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../services/categoryService';
import { getProducts } from '../services/productService';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../services/formatters';
import SpecStrip from '../components/SpecStrip';
import MarqueeTicker from '../components/MarqueeTicker';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowRightIcon } from '../components/icons/Icons';

const COLLECTOR_QA = [
  {
    q: 'How does shipping pricing calculate at checkout?',
    a: 'Every basket of ₹999 or more ships free from our dispatch desk. Orders under ₹999 carry a flat ₹99 standard courier charge.',
  },
  {
    q: 'Are product stock counts updated live?',
    a: 'Yes. Stock quantities update immediately when orders are placed, and sold-out pieces automatically pause ordering.',
  },
  {
    q: 'Can an order be cancelled after placement?',
    a: 'Orders in Placed or Confirmed status can be cancelled directly from your Order Detail page, restoring item inventory immediately.',
  },
  {
    q: 'What payment options are available at checkout?',
    a: 'Checkout supports Card, UPI, and Cash on Delivery in demo mode with instant confirmation and real-time order status updates.',
  },
];

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [totalCatalogueCount, setTotalCatalogueCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [gridLoading, setGridLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    Promise.all([getCategories(), getProducts({ limit: 6, sort: 'newest' })])
      .then(([catRes, prodRes]) => {
        if (!active) return;
        setCategories(catRes.data || []);
        setProducts(prodRes.data || []);
        setTotalCatalogueCount(prodRes.pagination?.total ?? (prodRes.data?.length || 0));
      })
      .catch((err) => {
        if (!active) return;
        setCategories([]);
        setProducts([]);
        setError(err.message || 'Unable to load catalogue from API.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCategoryPick = async (slug) => {
    setSelectedCategory(slug);
    setGridLoading(true);
    setError('');
    try {
      const res = await getProducts({
        category: slug || undefined,
        limit: 6,
        sort: 'newest',
      });
      setProducts(res.data || []);
    } catch (err) {
      setProducts([]);
      setError(err.message || 'Unable to load products.');
    } finally {
      setGridLoading(false);
    }
  };

  const heroProduct = useMemo(() => products[0] || null, [products]);

  const labelSpecs = useMemo(
    () => [
      {
        label: 'Categories',
        value: String(categories.length).padStart(2, '0'),
        caption: 'Active editorial departments',
      },
      {
        label: 'Curated Items',
        value: String(totalCatalogueCount).padStart(2, '0'),
        caption: 'Verified studio inventory',
      },
      {
        label: 'Free Delivery',
        value: '₹999+',
        caption: 'Orders under ₹999 ship for ₹99',
      },
      {
        label: 'Batch Dispatch',
        value: '24H',
        caption: 'Atomic stock allocation',
      },
    ],
    [categories.length, totalCatalogueCount]
  );

  return (
    <div className="flex flex-col">
      {/* 1. Asymmetric Editorial Hero */}
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid items-stretch gap-8 border border-[var(--border-strong)] bg-[var(--bg-surface)] lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between p-6 sm:p-10 lg:col-span-7 lg:border-r lg:border-[var(--border-strong)]">
            <div>
              <span className="inline-block border border-[var(--border-strong)] bg-[var(--accent-gold)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink-primary)]">
                Issue 01 · Small-Batch Studio Archive
              </span>

              <h1 className="font-display mt-6 text-4xl font-black leading-[1.02] tracking-tight text-[var(--ink-primary)] sm:text-5xl lg:text-6xl">
                Crafted goods.
                <br />
                Built to keep.
              </h1>

              <p className="mt-5 max-w-prose text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
                Everyday audio instruments, heavyweight textiles, footwear, and daily carry objects—catalogued cleanly with honest pricing and live stock tracking.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-4">
              <Link
                to="/shop"
                className="editorial-transition-colors inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
              >
                <span>Explore the Catalogue</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <a
                href="#featured-goods"
                className="editorial-transition-colors inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--bg-paper)] hover:bg-[var(--ink-primary)]"
              >
                <span>Shop Featured</span>
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between bg-[var(--bg-paper)] p-5 sm:p-6 lg:col-span-5">
            {heroProduct ? (
              <Link
                to={`/products/${heroProduct._id}`}
                className="editorial-card group relative flex flex-1 flex-col border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
              >
                <div className="editorial-card-media relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--border-strong)]">
                  <img
                    src={heroProduct.images?.[0] || FALLBACK_PRODUCT_IMAGE}
                    alt={heroProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)]">
                    Featured Plate
                  </div>
                  <div className="tabular-nums absolute bottom-3 right-3 border border-[var(--border-strong)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm font-black text-[var(--ink-primary)] shadow-[3px_3px_0_var(--ink-primary)]">
                    {formatCurrency(heroProduct.price)}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                      {heroProduct.categoryId?.name || 'Featured Release'}
                    </p>
                    <p className="font-display truncate text-lg font-bold text-[var(--ink-primary)]">
                      {heroProduct.name}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)]">
                    {heroProduct.stock > 0 ? `${heroProduct.stock} in batch` : 'Sold Out'}
                  </span>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center">
                <p className="font-display text-lg font-bold text-[var(--ink-secondary)]">
                  Catalogue loading...
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Read the label — 4-Column Spec Strip */}
      <div className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <SpecStrip heading="Read the label" items={labelSpecs} />
      </div>

      {/* 3. Category & Craft Showcase + Featured Products Grid */}
      <section
        id="featured-goods"
        className="mx-auto w-full max-w-7xl px-4 pb-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-5 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-orange)]">
              Departments &amp; Curated Releases
            </p>
            <h2 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
              Featured catalogue
            </h2>
          </div>

          <Link
            to="/shop"
            className="editorial-transition-colors inline-flex w-fit items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
          >
            <span>View Full Shop</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 2-Column Category Craft Cards */}
        {categories.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {categories.slice(0, 4).map((cat, idx) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryPick(cat.slug)}
                className={`editorial-transition-colors flex items-start justify-between gap-4 border border-[var(--border-strong)] p-5 text-left ${
                  selectedCategory === cat.slug
                    ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="min-w-0">
                  <span
                    className={`tabular-nums text-[11px] font-bold uppercase tracking-[0.16em] ${
                      selectedCategory === cat.slug
                        ? 'text-[var(--accent-gold)]'
                        : 'text-[var(--accent-vermilion)]'
                    }`}
                  >
                    Department 0{idx + 1}
                  </span>
                  <h3 className="font-display mt-1 text-xl font-bold">{cat.name}</h3>
                  {cat.description && (
                    <p
                      className={`mt-1.5 max-w-prose text-xs leading-relaxed ${
                        selectedCategory === cat.slug
                          ? 'text-[var(--bg-paper)]/80'
                          : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      {cat.description}
                    </p>
                  )}
                </div>
                <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0" />
              </button>
            ))}
          </div>
        )}

        {/* Filter Pills */}
        <div
          className="mt-6 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter featured products by category"
        >
          <button
            type="button"
            onClick={() => handleCategoryPick('')}
            className={`editorial-transition-colors border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
              selectedCategory === ''
                ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                : 'bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]'
            }`}
          >
            All Featured
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryPick(cat.slug)}
              className={`editorial-transition-colors border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] ${
                selectedCategory === cat.slug
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                  : 'bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="mt-8">
          {loading || gridLoading ? (
            <LoadingState label="Loading curated collection..." />
          ) : error ? (
            <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-bold text-[var(--bg-paper)]">
              {error}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No objects in this department"
              description="Reset the department filter or open the full shop archive."
              actionLabel="Browse All Goods"
              onAction={() => handleCategoryPick('')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Scrolling Announcement Ribbon */}
      <MarqueeTicker
        items={[
          'CARNIVAL SMALL-BATCH EDITION',
          'FREE DELIVERY ABOVE ₹999',
          'NEW ARRIVALS NOW LIVE',
          'DIRECT STUDIO DISPATCH',
          'CLEAN TRANSPARENT PRICING',
        ]}
      />

      {/* 5. Collectors Ask — Editorial Q&A */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 border-b border-[var(--border-strong)] pb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
            Studio Notes
          </p>
          <h2 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)]">
            Collectors ask
          </h2>
        </div>

        <div className="grid grid-cols-1 border-t border-l border-[var(--border-strong)] bg-[var(--bg-surface)] md:grid-cols-2">
          {COLLECTOR_QA.map((item, idx) => (
            <div
              key={item.q}
              className="border-r border-b border-[var(--border-strong)] p-6 sm:p-8"
            >
              <p className="tabular-nums text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-orange)]">
                Question 0{idx + 1}
              </p>
              <h3 className="font-display mt-2 text-xl font-bold text-[var(--ink-primary)]">
                {item.q}
              </h3>
              <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-[var(--ink-secondary)]">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
