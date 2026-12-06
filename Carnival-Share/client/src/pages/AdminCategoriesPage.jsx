import { useCallback, useEffect, useState } from 'react';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../services/categoryService';
import { useToast } from '../hooks/useToast';
import AdminLayout from '../components/AdminLayout';
import ConfirmModal from '../components/ConfirmModal';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { EditIcon, PlusIcon, TrashIcon } from '../components/icons/Icons';

const AdminCategoriesPage = () => {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState('');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getCategories();
      setCategories(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setEditingId('');
    setName('');
    setSlug('');
    setDescription('');
    setFormError('');
  };

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name || '');
    setSlug(cat.slug || '');
    setDescription(cat.description || '');
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Category name is required.');
      return;
    }

    const payload = {
      name: name.trim(),
      ...(slug.trim() && { slug: slug.trim() }),
      description: description.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, payload);
        toast.success('Category updated');
      } else {
        await createCategory(payload);
        toast.success('Category created');
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setFormError(err.message);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget._id);
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      toast.error(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const inputClass =
    'w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-secondary)]/70';

  return (
    <AdminLayout
      title="Categories"
      subtitle="Manage editorial departments and clean URL slugs"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
          >
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[var(--ink-primary)]">
              <PlusIcon className="h-4 w-4 text-[var(--accent-vermilion)]" />
              <span>{editingId ? 'Edit Category' : 'Add Category'}</span>
            </h2>

            {formError && (
              <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-3.5 py-2.5 text-xs font-bold text-[var(--bg-paper)]">
                {formError}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Smart Home"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Slug (auto-generated if omitted)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="smart-home"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short editorial department summary..."
                className={inputClass}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="editorial-transition-colors flex-1 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:opacity-50"
              >
                {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          {loading ? (
            <LoadingState label="Loading departments..." />
          ) : error ? (
            <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] p-5 text-sm font-bold text-[var(--bg-paper)]">
              {error}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              title="No categories found"
              description="Create your first category on the left."
            />
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="flex flex-col justify-between gap-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                        {cat.name}
                      </h3>
                      <span className="border border-[var(--border-strong)] bg-[var(--bg-paper)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent-vermilion)]">
                        /{cat.slug}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="editorial-transition-colors inline-flex items-center gap-1 border border-[var(--border-strong)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--accent-vermilion)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories referenced by products cannot be deleted.`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminCategoriesPage;
