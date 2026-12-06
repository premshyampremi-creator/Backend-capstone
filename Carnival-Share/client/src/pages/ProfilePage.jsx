import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createAddress,
  deleteAddress,
  updateAddress,
} from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import ConfirmModal from '../components/ConfirmModal';
import { EditIcon, LogOutIcon, PlusIcon, TrashIcon } from '../components/icons/Icons';

const INITIAL_ADDR = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, addresses, logout, refreshUser } = useAuth();

  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(INITIAL_ADDR);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const resetForm = () => {
    setEditingId('');
    setForm(INITIAL_ADDR);
    setFormError('');
  };

  const handleEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      fullName: addr.fullName || '',
      phone: addr.phone || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'India',
      isDefault: Boolean(addr.isDefault),
    });
    setFormError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const required = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode', 'country'];
    for (const key of required) {
      if (!form[key].trim()) {
        setFormError('Every delivery address field is required.');
        return;
      }
    }

    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: form.country.trim(),
      isDefault: Boolean(form.isDefault),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAddress(editingId, payload);
        toast.success('Address updated');
      } else {
        await createAddress(payload);
        toast.success('Address added');
      }
      resetForm();
      await refreshUser();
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
      await deleteAddress(deleteTarget._id);
      toast.success('Address removed');
      setDeleteTarget(null);
      if (editingId === deleteTarget._id) resetForm();
      await refreshUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setLogoutOpen(false);
    toast.success('Signed out cleanly');
    navigate('/');
  };

  const inputClass =
    'h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-secondary)]/70';

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Account Summary Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
            Collector Profile
          </p>
          <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
            {user?.name || 'Member Account'}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {user?.email} ·{' '}
            <span className="font-bold uppercase text-[var(--ink-primary)]">
              {user?.role}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="editorial-transition-colors inline-flex w-fit items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
        >
          <LogOutIcon className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Address Book */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSave}
            className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6"
          >
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[var(--ink-primary)]">
              <PlusIcon className="h-4 w-4 text-[var(--accent-vermilion)]" />
              <span>{editingId ? 'Edit address' : 'Add delivery address'}</span>
            </h2>

            {formError && (
              <div className="mt-4 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-3.5 py-2.5 text-xs font-bold text-[var(--bg-paper)]">
                {formError}
              </div>
            )}

            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Full Name *"
                className={inputClass}
              />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone Number *"
                className={inputClass}
              />
              <input
                type="text"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="Street Address *"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City *"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="State *"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="Postal Code *"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="Country *"
                  className={inputClass}
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-semibold text-[var(--ink-primary)]">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent-vermilion)]"
                />
                <span>Make default delivery address</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="editorial-transition-colors flex-1 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display mb-4 text-xl font-bold text-[var(--ink-primary)]">
            Saved addresses ({addresses.length})
          </h2>

          {addresses.length === 0 ? (
            <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--ink-secondary)]">
              No saved addresses yet. Add one on the left for faster checkout.
            </div>
          ) : (
            <div className="space-y-4">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="flex flex-col justify-between gap-4 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--ink-primary)]">
                        {addr.fullName}
                      </span>
                      {addr.isDefault && (
                        <span className="border border-[var(--border-strong)] bg-[var(--accent-gold)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {addr.street}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {addr.city}, {addr.state} — {addr.postalCode}, {addr.country}
                    </p>
                    <p className="tabular-nums mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                      {addr.phone}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(addr)}
                      className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(addr)}
                      className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-vermilion)] hover:bg-[var(--accent-vermilion)] hover:text-[var(--bg-paper)]"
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
        title="Delete Address"
        message={`Remove delivery address for "${deleteTarget?.fullName}"?`}
        confirmLabel="Delete Address"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        isOpen={logoutOpen}
        title="Sign Out"
        message="End your current session and return to the storefront?"
        confirmLabel="Sign Out"
        variant="primary"
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
};

export default ProfilePage;
