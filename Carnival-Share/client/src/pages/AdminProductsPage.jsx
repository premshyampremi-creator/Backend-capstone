import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteProduct, getProducts } from '../services/productService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../services/formatters';
import AdminLayout from '../components/AdminLayout';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../components/icons/Icons';

const AdminProductsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 350);
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProducts({
        status: 'all',
        search: debouncedSearch.trim(),
        page,
        limit: 10,
      });
      setProducts(res.data || []);
      setPagination(
        res.pagination || { page: 1, limit: 10, total: 0, pages: 0 }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget._id);
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await fetchProducts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Products"
      subtitle={`${pagination.total} total products in catalogue`}
      actions={
        <button
          type="button"
          onClick={() => navigate('/admin/products/new')}
          className="editorial-transition-colors inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)]"
        >
          <PlusIcon className="h-4 w-4" />
          <span>New Product</span>
        </button>
      }
    >
      <div className="mb-5 max-w-sm">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            placeholder="Search inventory..."
            aria-label="Search inventory"
            className="h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] pl-9 pr-3 text-sm text-[var(--ink-primary)]"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading inventory table..." />
      ) : error ? (
        <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-bold text-[var(--bg-paper)]">
          {error}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products matched"
          description="Clear search or add a new catalogue product."
          actionLabel="Create Product"
          actionTo="/admin/products/new"
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-[var(--border-strong)] bg-[var(--bg-surface)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-strong)] bg-[var(--bg-paper)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-[var(--bg-elevated)]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.images?.[0] || FALLBACK_PRODUCT_IMAGE}
                          alt={prod.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                          }}
                          className="h-11 w-10 shrink-0 border border-[var(--border-strong)] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-bold text-[var(--ink-primary)]">
                            {prod.name}
                          </p>
                          <p className="tabular-nums text-xs text-[var(--ink-secondary)]">
                            {prod.variants?.length || 0} variants
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[var(--ink-secondary)]">
                      {prod.categoryId?.name || '—'}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 font-bold text-[var(--ink-primary)]">
                      {formatCurrency(prod.price)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`tabular-nums inline-block border border-[var(--border-strong)] px-2.5 py-0.5 text-xs font-bold ${
                          prod.stock <= 5
                            ? 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
                            : 'bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                        }`}
                      >
                        {prod.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={prod.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/products/${prod._id}/edit`}
                          className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(prod)}
                          className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--accent-vermilion)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-40"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <span className="tabular-nums text-xs font-bold text-[var(--ink-primary)]">
                Page {pagination.page} / {pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-40"
              >
                <span>Next</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Permanently delete "${deleteTarget?.name}" from the catalogue?`}
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminProductsPage;
