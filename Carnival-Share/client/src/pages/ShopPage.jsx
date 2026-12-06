import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getCategories } from '../services/categoryService';
import { getProducts } from '../services/productService';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/ProductCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowLeftIcon, ArrowRightIcon, SearchIcon } from '../components/icons/Icons';

const SORT_CHOICES = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get('search') || ''
  );
  const debouncedSearch = useDebounce(searchInput, 350);

  const [category, setCategory] = useState(
    () => searchParams.get('category') || ''
  );
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category') || '';
    setCategory(paramCat);
    setPage(1);
  }, [searchParams]);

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

  const fetchCatalogue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProducts({
        search: debouncedSearch.trim(),
        category,
        minPrice: minPrice !== '' ? minPrice : undefined,
        maxPrice: maxPrice !== '' ? maxPrice : undefined,
        inStock: inStock ? 'true' : undefined,
        sort,
        page,
        limit: 9,
      });
      setProducts(res.data || []);
      setPagination(
        res.pagination || { page: 1, limit: 9, total: 0, pages: 0 }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, minPrice, maxPrice, inStock, sort, page]);

  useEffect(() => {
    fetchCatalogue();
  }, [fetchCatalogue]);

  const handleCategoryTab = (slug) => {
    setCategory(slug);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setSort('newest');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const inputClass =
    'h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-secondary)]/70';

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[var(--border-strong)] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
          Full Catalogue
        </p>
        <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h1 className="font-display text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
            Browse archive goods
          </h1>
          <p className="tabular-nums text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
            {pagination.total} Active Listings
          </p>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter by category"
      >
        <button
          type="button"
          onClick={() => handleCategoryTab('')}
          className={`editorial-transition-colors border border-[var(--border-strong)] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] ${
            category === ''
              ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
              : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => handleCategoryTab(cat.slug)}
            className={`editorial-transition-colors border border-[var(--border-strong)] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] ${
              category === cat.slug
                ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="mt-5 grid grid-cols-1 gap-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            aria-label="Search products"
            placeholder="Search by keyword..."
            className={`${inputClass} pl-9`}
          />
        </div>

        <div className="flex items-center gap-2 lg:col-span-3">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            aria-label="Minimum price"
            placeholder="Min ₹"
            className={`${inputClass} tabular-nums`}
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            aria-label="Maximum price"
            placeholder="Max ₹"
            className={`${inputClass} tabular-nums`}
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort products"
            className={inputClass}
          >
            {SORT_CHOICES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 lg:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => {
                setInStock(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 accent-[var(--accent-vermilion)]"
            />
            <span>In Stock</span>
          </label>

          <button
            type="button"
            onClick={resetAllFilters}
            className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <LoadingState label="Filtering catalogue..." />
        ) : error ? (
          <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-semibold text-[var(--bg-paper)]">
            {error}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching items found"
            description="No products matched your current keyword, price bounds, or category filter."
            actionLabel="Clear All Filters"
            onAction={resetAllFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="mt-10 flex items-center justify-between border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeftIcon className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>

                <span className="tabular-nums text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                  Page {pagination.page} of {pagination.pages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ShopPage;
