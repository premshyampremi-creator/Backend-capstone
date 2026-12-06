import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createAddress } from '../services/authService';
import { createOrder } from '../services/orderService';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { formatCurrency } from '../services/formatters';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon } from '../components/icons/Icons';

const INITIAL_ADDRESS = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

const PAYMENT_OPTIONS = [
  {
    id: 'MOCK_CARD',
    title: 'Mock Card',
    caption: 'Simulated card authorization (no card numbers entered)',
  },
  {
    id: 'MOCK_UPI',
    title: 'Mock UPI',
    caption: 'Simulated instant UPI confirmation',
  },
  {
    id: 'COD',
    title: 'Cash on Delivery',
    caption: 'Pay at doorstep when package arrives',
  },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { addresses, refreshUser } = useAuth();
  const { cart, cartLoading, refreshCart } = useCart();

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [addrForm, setAddrForm] = useState(INITIAL_ADDRESS);
  const [savingAddr, setSavingAddr] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('MOCK_CARD');
  const [simulateSuccess, setSimulateSuccess] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def._id);
    }
    if (addresses.length === 0) {
      setShowNewAddress(true);
    }
  }, [addresses, selectedAddressId]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError('');
    const required = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode', 'country'];
    for (const field of required) {
      if (!addrForm[field].trim()) {
        setError('Please complete every delivery address field.');
        return;
      }
    }

    setSavingAddr(true);
    try {
      const res = await createAddress({
        fullName: addrForm.fullName.trim(),
        phone: addrForm.phone.trim(),
        street: addrForm.street.trim(),
        city: addrForm.city.trim(),
        state: addrForm.state.trim(),
        postalCode: addrForm.postalCode.trim(),
        country: addrForm.country.trim(),
        isDefault: Boolean(addrForm.isDefault),
      });
      await refreshUser();
      if (res.data?._id) {
        setSelectedAddressId(res.data._id);
      }
      setAddrForm(INITIAL_ADDRESS);
      setShowNewAddress(false);
      toast.success('Delivery address saved');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSavingAddr(false);
    }
  };

  const handlePlaceOrder = async () => {
    setError('');
    if (!selectedAddressId) {
      setError('Select or create a delivery address before placing your order.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createOrder({
        addressId: selectedAddressId,
        paymentMethod,
        simulateSuccess,
      });
      await refreshCart();
      const order = res.data;
      if (simulateSuccess) {
        toast.success('Order placed cleanly');
      } else {
        toast.error('Simulated payment declined — order recorded as Cancelled');
      }
      navigate(`/orders/${order._id}/confirmation`, { state: { order } });
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;

  const inputClass =
    'h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink-primary)] placeholder-[var(--ink-secondary)]/70';

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="editorial-transition-colors inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:text-[var(--accent-vermilion)]"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        <span>Return to Bag</span>
      </Link>

      <div className="mt-4 border-b border-[var(--border-strong)] pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-vermilion)]">
          Dispatch &amp; Simulated Settlement
        </p>
        <h1 className="font-display mt-1 text-3xl font-black text-[var(--ink-primary)] sm:text-4xl">
          Checkout ledger
        </h1>
      </div>

      <div className="mt-8">
        {cartLoading ? (
          <LoadingState label="Preparing checkout items..." />
        ) : items.length === 0 ? (
          <EmptyState
            title="Cannot check out an empty bag"
            description="Add at least one active item from the catalogue first."
            actionLabel="Explore Shop"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              {error && (
                <div className="border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-4 py-3 text-xs font-bold text-[var(--bg-paper)]">
                  {error}
                </div>
              )}

              {/* Step 1: Delivery Address */}
              <section className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                      Step 01
                    </p>
                    <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                      Delivery destination
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewAddress((prev) => !prev)}
                    className="editorial-transition-colors inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)]"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    <span>{showNewAddress ? 'Close Form' : 'Add New Address'}</span>
                  </button>
                </div>

                {addresses.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => {
                      const active = selectedAddressId === addr._id;
                      return (
                        <button
                          key={addr._id}
                          type="button"
                          onClick={() => setSelectedAddressId(addr._id)}
                          className={`editorial-transition-colors border border-[var(--border-strong)] p-4 text-left ${
                            active
                              ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                              : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold">{addr.fullName}</span>
                            {addr.isDefault && (
                              <span
                                className={`border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                                  active
                                    ? 'border-[var(--bg-paper)] bg-[var(--accent-gold)] text-[var(--ink-primary)]'
                                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                                }`}
                              >
                                Default
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-xs opacity-85">{addr.street}</p>
                          <p className="text-xs opacity-85">
                            {addr.city}, {addr.state} — {addr.postalCode}
                          </p>
                          <p className="tabular-nums mt-1 text-xs opacity-85">
                            {addr.phone}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {showNewAddress && (
                  <form
                    onSubmit={handleSaveAddress}
                    className="mt-5 space-y-4 border-t border-[var(--border-strong)] pt-5"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                      New Address Entry
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={addrForm.fullName}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, fullName: e.target.value })
                        }
                        placeholder="Full Name *"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={addrForm.phone}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, phone: e.target.value })
                        }
                        placeholder="Phone Number *"
                        className={inputClass}
                      />
                    </div>
                    <input
                      type="text"
                      value={addrForm.street}
                      onChange={(e) =>
                        setAddrForm({ ...addrForm, street: e.target.value })
                      }
                      placeholder="Street Address *"
                      className={inputClass}
                    />
                    <div className="grid gap-3 sm:grid-cols-4">
                      <input
                        type="text"
                        value={addrForm.city}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, city: e.target.value })
                        }
                        placeholder="City *"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={addrForm.state}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, state: e.target.value })
                        }
                        placeholder="State *"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={addrForm.postalCode}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, postalCode: e.target.value })
                        }
                        placeholder="Postal Code *"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={addrForm.country}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, country: e.target.value })
                        }
                        placeholder="Country *"
                        className={inputClass}
                      />
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                      <input
                        type="checkbox"
                        checked={addrForm.isDefault}
                        onChange={(e) =>
                          setAddrForm({ ...addrForm, isDefault: e.target.checked })
                        }
                        className="h-4 w-4 accent-[var(--accent-vermilion)]"
                      />
                      <span>Set as default delivery address</span>
                    </label>

                    <div>
                      <button
                        type="submit"
                        disabled={savingAddr}
                        className="editorial-transition-colors border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bg-paper)] hover:bg-[var(--accent-vermilion)] disabled:opacity-50"
                      >
                        {savingAddr ? 'Saving...' : 'Save Address'}
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* Step 2: Simulated Payment */}
              <section className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
                <div className="border border-[var(--border-strong)] bg-[var(--accent-gold)] px-4 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                  Test / Simulated Payment Mode — Do Not Enter Real Card Details
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                    Step 02
                  </p>
                  <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                    Payment channel
                  </h2>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`editorial-transition-colors border border-[var(--border-strong)] p-4 text-left ${
                            active
                              ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                              : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:bg-[var(--bg-paper)]'
                          }`}
                        >
                          <p className="text-xs font-bold uppercase tracking-[0.14em]">
                            {opt.title}
                          </p>
                          <p className="mt-1.5 text-xs leading-snug opacity-80">
                            {opt.caption}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Simulate Outcome Toggle */}
                <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                    Simulate Payment Outcome
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setSimulateSuccess(true)}
                      className={`editorial-transition-colors border border-[var(--border-strong)] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                        simulateSuccess
                          ? 'bg-[var(--ink-primary)] text-[var(--bg-paper)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      }`}
                    >
                      Success (Approved)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulateSuccess(false)}
                      className={`editorial-transition-colors border border-[var(--border-strong)] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                        !simulateSuccess
                          ? 'bg-[var(--accent-vermilion)] text-[var(--bg-paper)]'
                          : 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                      }`}
                    >
                      Declined (Simulate Failure)
                    </button>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Order Review */}
            <aside className="lg:col-span-4">
              <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
                <h2 className="font-display border-b border-[var(--border-strong)] pb-3 text-xl font-bold text-[var(--ink-primary)]">
                  Items ({cart?.totalItems || 0})
                </h2>

                <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
                  {items.map((item) => (
                    <li
                      key={item._id}
                      className="flex items-start justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[var(--ink-primary)]">
                          {item.productId?.name}
                        </p>
                        <p className="tabular-nums text-[var(--ink-secondary)]">
                          Qty {item.quantity} × {formatCurrency(item.productId?.price)}
                        </p>
                      </div>
                      <span className="tabular-nums shrink-0 font-bold text-[var(--ink-primary)]">
                        {formatCurrency((item.productId?.price || 0) * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-[var(--border-strong)] pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Subtotal</dt>
                    <dd className="tabular-nums font-bold">
                      {formatCurrency(subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Shipping</dt>
                    <dd className="tabular-nums font-bold">
                      {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-secondary)]">Tax (5%)</dt>
                    <dd className="tabular-nums font-bold">{formatCurrency(tax)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[var(--border-strong)] pt-3 text-base font-black">
                    <dt>Grand Total</dt>
                    <dd className="tabular-nums font-display text-xl">
                      {formatCurrency(grandTotal)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={submitting || !selectedAddressId}
                  className="editorial-transition-colors mt-5 flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--accent-vermilion)] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--bg-paper)] hover:bg-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>
                    {submitting
                      ? 'Authorizing Order...'
                      : simulateSuccess
                        ? 'Place Order'
                        : 'Submit Declined Simulation'}
                  </span>
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
