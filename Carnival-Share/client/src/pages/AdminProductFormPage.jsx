import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCategories } from '../services/categoryService';
import {
  createProduct,
  getProductById,
  updateProduct,
} from '../services/productService';
import { useToast } from '../hooks/useToast';
import AdminLayout from '../components/AdminLayout';
import LoadingState from '../components/LoadingState';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/icons/Icons';

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('active');
  const [images, setImages] = useState(['']);
  const [variants, setVariants] = useState([]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const catRes = await getCategories();
        if (!active) return;
        const loadedCats = catRes.data || [];
        setCategories(loadedCats);

        if (isEditing) {
          const prodRes = await getProductById(id);
          if (!active) return;
          const p = prodRes.data;
          setName(p.name || '');
          setDescription(p.description || '');
          setPrice(String(p.price ?? ''));
          setStock(String(p.stock ?? 0));
          setCategoryId(p.categoryId?._id || p.categoryId || '');
          setStatus(p.status || 'active');
          setImages(p.images && p.images.length > 0 ? p.images : ['']);
          setVariants(
            (p.variants || []).map((v) => ({
              size: v.size || '',
              color: v.color || '',
              stock: String(v.stock ?? 0),
            }))
          );
        } else if (loadedCats.length > 0) {
          setCategoryId(loadedCats[0]._id);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleImageChange = (index, value) => {
    setImages((prev) => prev.map((img, i) => (i === index ? value : img)));
  };

  const handleAddImage = () => {
    setImages((prev) => [...prev, '']);
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => (prev.length === 1 ? [''] : prev.filter((_, i) => i !== index)));
  };

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, { size: '', color: '', stock: '0' }]);
  };

  const handleVariantChange = (index, field, value) => {
    setVariants((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveVariant = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!description.trim()) {
      setError('Product description is required.');
      return;
    }
    const parsedPrice = Number(price);
    if (price === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Price must be a non-negative number.');
      return;
    }
    const parsedStock = Number(stock);
    if (stock === '' || !Number.isFinite(parsedStock) || parsedStock < 0) {
      setError('Stock must be a non-negative number.');
      return;
    }
    if (!categoryId) {
      setError('Please select a category.');
      return;
    }

    const cleanedImages = images.map((img) => img.trim()).filter(Boolean);
    const cleanedVariants = variants.map((v) => ({
      ...(v.size.trim() && { size: v.size.trim() }),
      ...(v.color.trim() && { color: v.color.trim() }),
      stock: Math.max(0, Number(v.stock) || 0),
    }));

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      stock: parsedStock,
      categoryId,
      status,
      images: cleanedImages,
      variants: cleanedVariants,
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateProduct(id, payload);
        toast.success('Product updated');
      } else {
        await createProduct(payload);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-secondary)]/70';

  return (
    <AdminLayout
      title={isEditing ? 'Edit Product' : 'New Product'}
      subtitle={
        isEditing
          ? 'Update pricing, stock, imagery, or variant inventory'
          : 'Publish a new item to the store catalogue'
      }
      actions={
        <Link
          to="/admin/products"
          className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Products</span>
        </Link>
      }
    >
      {loading ? (
        <LoadingState label="Loading product form..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
        >
          {error && (
            <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-4 py-3 text-xs font-bold text-[var(--bg-paper)]">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Product Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="AeroSound Wireless ANC Headphones"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              Description *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe materials, craft details, and everyday specs..."
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="199.99"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Stock *
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Image URLs
              </label>
              <button
                type="button"
                onClick={handleAddImage}
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-vermilion)] hover:underline"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Add URL</span>
              </button>
            </div>
            <div className="space-y-2">
              {images.map((img, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="url"
                    value={img}
                    onChange={(e) => handleImageChange(idx, e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label="Remove image"
                    className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-paper)] px-3 text-[var(--ink-primary)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Variants (Size / Color / Stock)
              </label>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-vermilion)] hover:underline"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Add Variant</span>
              </button>
            </div>
            {variants.length === 0 ? (
              <p className="text-xs text-[var(--ink-secondary)]">
                No variants defined. Standard issue applies.
              </p>
            ) : (
              <div className="space-y-2">
                {variants.map((variant, idx) => (
                  <div key={idx} className="grid grid-cols-7 gap-2">
                    <input
                      type="text"
                      value={variant.size}
                      onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                      placeholder="Size"
                      className={`col-span-2 ${inputClass}`}
                    />
                    <input
                      type="text"
                      value={variant.color}
                      onChange={(e) => handleVariantChange(idx, 'color', e.target.value)}
                      placeholder="Color"
                      className={`col-span-2 ${inputClass}`}
                    />
                    <input
                      type="number"
                      min="0"
                      value={variant.stock}
                      onChange={(e) => handleVariantChange(idx, 'stock', e.target.value)}
                      placeholder="Stock"
                      className={`col-span-2 tabular-nums ${inputClass}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      aria-label="Remove variant"
                      className="editorial-transition-colors flex items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-[var(--border-strong)] pt-5">
            <Link
              to="/admin/products"
              className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--ink-primary)] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Update Product'
                  : 'Create Product'}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
};

export default AdminProductFormPage;
