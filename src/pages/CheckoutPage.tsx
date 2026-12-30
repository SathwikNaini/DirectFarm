import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';
import { isDemoCartProduct, useCart } from '../context/CartContext';
import { addressApi, extractApiError, orderApi } from '../services/api';
import type { ApiAddressDTO, CreateOrderResponse } from '../types';

export function CheckoutPage() {
  const { user } = useAuth();
  const {
    items,
    totalQuantityKg,
    subtotal,
    hasDemoItems,
    removeDemoItems,
    clearCart,
  } = useCart();

  const [addresses, setAddresses] = useState<ApiAddressDTO[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [addressError, setAddressError] = useState<string | null>(null);

  // Inline new address form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrFullName, setAddrFullName] = useState(user?.fullName || '');
  const [addrPhone, setAddrPhone] = useState(user?.mobileNumber || '');
  const [addrLine, setAddrLine] = useState('');
  const [addrVillage, setAddrVillage] = useState('');
  const [addrDistrict, setAddrDistrict] = useState('');
  const [addrState, setAddrState] = useState('Telangana');
  const [addrPostalCode, setAddrPostalCode] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrFieldErrors, setAddrFieldErrors] = useState<Record<string, string>>({});
  const [savingAddress, setSavingAddress] = useState(false);

  const [customerNote, setCustomerNote] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<CreateOrderResponse | null>(null);

  const loadAddresses = useCallback(async (selectNewestId?: string) => {
    setLoadingAddresses(true);
    try {
      const list = await addressApi.list();
      setAddresses(list);
      setAddressError(null);
      if (selectNewestId) {
        setSelectedAddressId(selectNewestId);
      } else if (list.length > 0) {
        setSelectedAddressId((prev) =>
          prev && list.some((a) => a.id === prev) ? prev : list[0].id
        );
      } else {
        setSelectedAddressId('');
        setShowAddAddress(true);
      }
    } catch (err) {
      setAddressError(extractApiError(err).message);
    } finally {
      setLoadingAddresses(false);
    }
  }, []);

  useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  useEffect(() => {
    if (user) {
      setAddrFullName((prev) => prev || user.fullName);
      setAddrPhone((prev) => prev || user.mobileNumber);
    }
  }, [user]);

  const distinctFarmerCount = useMemo(() => {
    const ids = new Set(items.map((entry) => entry.product.farmerId));
    return ids.size;
  }, [items]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const cleanedPhone = addrPhone.replace(/[\s-]/g, '').replace(/^\+91/, '');

    if (addrFullName.trim().length < 2) {
      errs.fullName = 'Full name must be at least 2 characters.';
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (addrLine.trim().length < 5) {
      errs.addressLine = 'Address line must be at least 5 characters.';
    }
    if (addrVillage.trim().length < 2) {
      errs.village = 'Village/Town/City is required.';
    }
    if (addrDistrict.trim().length < 2) {
      errs.district = 'District is required.';
    }
    if (addrState.trim().length < 2) {
      errs.state = 'State is required.';
    }
    if (!/^[1-9]\d{5}$/.test(addrPostalCode.trim())) {
      errs.postalCode = 'Enter a valid 6-digit Indian PIN code.';
    }

    setAddrFieldErrors(errs);
    setAddressError(null);
    if (Object.keys(errs).length > 0) return;

    setSavingAddress(true);
    try {
      const created = await addressApi.create({
        fullName: addrFullName.trim(),
        phone: cleanedPhone,
        addressLine: addrLine.trim(),
        village: addrVillage.trim(),
        district: addrDistrict.trim(),
        state: addrState.trim(),
        postalCode: addrPostalCode.trim(),
        landmark: addrLandmark.trim() || undefined,
      });
      setAddrLine('');
      setAddrVillage('');
      setAddrDistrict('');
      setAddrPostalCode('');
      setAddrLandmark('');
      setShowAddAddress(false);
      await loadAddresses(created.id);
    } catch (err) {
      const parsed = extractApiError(err);
      setAddressError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setAddrFieldErrors(parsed.fieldErrors);
      }
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (placingOrder) return;
    setOrderError(null);

    if (items.length === 0) {
      setOrderError('Your cart is empty.');
      return;
    }

    if (hasDemoItems) {
      setOrderError(
        'Remove demo sample products before placing a live order.'
      );
      return;
    }

    if (!selectedAddressId) {
      setOrderError('Please select or add a delivery address.');
      return;
    }

    setPlacingOrder(true);
    try {
      const result = await orderApi.create({
        items: items.map((entry) => ({
          productId: entry.product.id,
          quantityKg: entry.quantity,
        })),
        addressId: selectedAddressId,
        paymentMethod: 'COD',
        customerNote: customerNote.trim() || undefined,
      });
      clearCart();
      setOrderResult(result);
    } catch (err) {
      setOrderError(extractApiError(err).message);
    } finally {
      setPlacingOrder(false);
    }
  };

  // Success confirmation view
  if (orderResult) {
    const grandTotal = orderResult.orders.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );

    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-[#B7E4C7] bg-white p-7 shadow-sm dark:border-[#2D6A4F]/60 dark:bg-[#181E1A] sm:p-9">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3F8F5] text-[#1B4332] dark:bg-[#162920] dark:text-[#74C69D]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {orderResult.orders.length === 1
              ? 'Order placed successfully'
              : `${orderResult.orders.length} farmer orders placed`}
          </h1>
          <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
            Your order has been saved in DirectFarm and sent to the farmer(s) for confirmation.
            Payment method: <strong>Cash on Delivery (COD)</strong>.
          </p>

          <div className="mt-6 space-y-3">
            {orderResult.orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] px-4 py-3.5 dark:border-[#28322B] dark:bg-[#141915]"
              >
                <div>
                  <p className="font-mono text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {order.orderNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                    {order.farmer.farmName || order.farmer.fullName || 'DirectFarm Farmer'} ·{' '}
                    {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · Status:{' '}
                    {order.status}
                  </p>
                </div>
                <p className="font-mono text-base font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                  ₹{Number(order.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-baseline justify-between border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
            <span className="text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              Total Payable on Delivery
            </span>
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
              ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to={getDashboardPathForRole(user?.role || 'CUSTOMER')}
              className="inline-flex h-11 items-center rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
            >
              {user?.role === 'BUSINESS'
                ? 'Go to Business Dashboard'
                : 'Go to Customer Dashboard'}
            </Link>
            <Link
              to="/marketplace"
              className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] bg-white px-5 text-sm font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart view
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6E2D8] bg-white text-[#1B4332] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#74C69D]">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          Nothing to check out yet
        </h1>
        <p className="mt-2.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Add available farm products from the marketplace to place a direct order.
        </p>
        <Link
          to="/marketplace"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-[#1B4332] px-6 text-sm font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Browse Marketplace
        </Link>
      </div>
    );
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]';
  const labelClass = 'block text-xs font-semibold text-[#3C423C] dark:text-[#C4CCC4]';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E6E2D8] pb-6 dark:border-[#28322B]">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#545B54] hover:text-[#1B4332] dark:text-[#A8B0A8] dark:hover:text-[#74C69D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Cart
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Select your delivery address and confirm your direct farm order.
        </p>
      </div>

      {hasDemoItems && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#E9C46A] bg-[#FDF8EA] p-4 text-xs text-[#7A4F01] dark:border-[#8A6D29] dark:bg-[#2B2415] dark:text-[#F3D27A] sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Demo sample products detected in your cart</p>
              <p className="mt-0.5">
                Fallback sample items cannot be submitted to the live order API. Remove them to
                continue with checkout.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={removeDemoItems}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#D4A03C] bg-white px-3.5 text-xs font-semibold text-[#7A4F01] hover:bg-[#FAF0D7] dark:bg-[#1E1A10] dark:text-[#F3D27A]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove Demo Items
          </button>
        </div>
      )}

      {orderError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
        >
          {orderError}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left column: Address & Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Delivery Address Section */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  Delivery Address
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAddress((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 text-xs font-semibold text-[#1B4332] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#74C69D]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {showAddAddress ? 'Hide Form' : 'Add New Address'}
              </button>
            </div>

            {addressError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                {addressError}
              </div>
            )}

            {loadingAddresses ? (
              <div className="mt-4 space-y-3" aria-busy="true">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="h-20 animate-pulse rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] dark:border-[#28322B] dark:bg-[#141915]"
                  />
                ))}
              </div>
            ) : addresses.length > 0 ? (
              <div className="mt-4 space-y-3">
                {addresses.map((addr) => {
                  const isSelected = addr.id === selectedAddressId;
                  return (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? 'border-[#1B4332] bg-[#F3F8F5] dark:border-[#52B788] dark:bg-[#162920]/60'
                          : 'border-[#E6E2D8] bg-[#FAF9F6] hover:border-[#C7C1B2] dark:border-[#28322B] dark:bg-[#141915]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryAddress"
                        value={addr.id}
                        checked={isSelected}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 h-4 w-4 accent-[#1B4332]"
                      />
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                          {addr.fullName || user?.fullName}{' '}
                          {(addr.phone || user?.mobileNumber) && (
                            <span className="font-mono font-normal text-[#545B54] dark:text-[#A8B0A8]">
                              · {addr.phone || user?.mobileNumber}
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-[#3A403A] dark:text-[#CBD3CB]">
                          {addr.addressLine}
                        </p>
                        <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                          {addr.village}, {addr.district}, {addr.state} —{' '}
                          <span className="font-mono">{addr.postalCode}</span>
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            ) : (
              !showAddAddress && (
                <p className="mt-4 text-xs text-[#6B726B] dark:text-[#8E988E]">
                  No saved addresses found. Add a delivery address to place your order.
                </p>
              )
            )}

            {/* Inline Add Address Form */}
            {showAddAddress && (
              <form
                onSubmit={(e) => void handleSaveAddress(e)}
                noValidate
                className="mt-5 space-y-4 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 dark:border-[#28322B] dark:bg-[#141915]"
              >
                <p className="text-xs font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  New Delivery Address
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="addr-name" className={labelClass}>
                      Full Name *
                    </label>
                    <input
                      id="addr-name"
                      type="text"
                      value={addrFullName}
                      onChange={(e) => setAddrFullName(e.target.value)}
                      className={inputClass}
                    />
                    {addrFieldErrors.fullName && (
                      <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {addrFieldErrors.fullName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="addr-phone" className={labelClass}>
                      Mobile Number *
                    </label>
                    <input
                      id="addr-phone"
                      type="tel"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="9848000000"
                      className={`${inputClass} font-mono`}
                    />
                    {addrFieldErrors.phone && (
                      <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {addrFieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="addr-line" className={labelClass}>
                    Address Line *
                  </label>
                  <input
                    id="addr-line"
                    type="text"
                    value={addrLine}
                    onChange={(e) => setAddrLine(e.target.value)}
                    placeholder="House/Flat No., Street, Colony"
                    className={inputClass}
                  />
                  {addrFieldErrors.addressLine && (
                    <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                      {addrFieldErrors.addressLine}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="addr-village" className={labelClass}>
                      Village / City *
                    </label>
                    <input
                      id="addr-village"
                      type="text"
                      value={addrVillage}
                      onChange={(e) => setAddrVillage(e.target.value)}
                      className={inputClass}
                    />
                    {addrFieldErrors.village && (
                      <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {addrFieldErrors.village}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="addr-district" className={labelClass}>
                      District *
                    </label>
                    <input
                      id="addr-district"
                      type="text"
                      value={addrDistrict}
                      onChange={(e) => setAddrDistrict(e.target.value)}
                      className={inputClass}
                    />
                    {addrFieldErrors.district && (
                      <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {addrFieldErrors.district}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="addr-pin" className={labelClass}>
                      PIN Code *
                    </label>
                    <input
                      id="addr-pin"
                      type="text"
                      maxLength={6}
                      value={addrPostalCode}
                      onChange={(e) => setAddrPostalCode(e.target.value)}
                      placeholder="500034"
                      className={`${inputClass} font-mono`}
                    />
                    {addrFieldErrors.postalCode && (
                      <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {addrFieldErrors.postalCode}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="addr-state" className={labelClass}>
                      State *
                    </label>
                    <input
                      id="addr-state"
                      type="text"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      className={inputClass}
                    />
                    {addrFieldErrors.state && (
                      <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                        {addrFieldErrors.state}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="addr-landmark" className={labelClass}>
                      Landmark (Optional)
                    </label>
                    <input
                      id="addr-landmark"
                      type="text"
                      value={addrLandmark}
                      onChange={(e) => setAddrLandmark(e.target.value)}
                      placeholder="Near temple, gate, etc."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219]"
                  >
                    {savingAddress && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {savingAddress ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Payment Method Section */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
            <div className="flex items-center gap-2">
              <Banknote className="h-4 w-4 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Payment Method
              </h2>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#1B4332] bg-[#F3F8F5] p-4 dark:border-[#52B788] dark:bg-[#162920]/60">
              <input
                type="radio"
                checked
                readOnly
                className="mt-1 h-4 w-4 accent-[#1B4332]"
                aria-label="Cash on Delivery"
              />
              <div className="text-xs">
                <p className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  Cash on Delivery (COD)
                </p>
                <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                  Pay directly when your harvest order is delivered. Online UPI/card payments are
                  not yet available.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="order-note" className={labelClass}>
                Note for Farmer (Optional)
              </label>
              <textarea
                id="order-note"
                rows={2}
                maxLength={500}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Any packaging or delivery instructions..."
                className={inputClass}
              />
            </div>
          </section>
        </div>

        {/* Right column: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
            <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              Order Summary
            </h2>
            {distinctFarmerCount > 1 && (
              <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                Your cart spans {distinctFarmerCount} farmers. Separate farmer orders will be
                created automatically in one checkout.
              </p>
            )}

            <div className="mt-4 divide-y divide-[#F0ECE3] dark:divide-[#242D27]">
              {items.map(({ product, quantity }) => {
                const isDemo = isDemoCartProduct(product);
                return (
                  <div key={product.id} className="flex items-start gap-3 py-3.5">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#EFECE3] dark:bg-[#1E2620]">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        artworkKey={product.artworkKey}
                        title={product.name}
                      />
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="truncate font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                        {product.name}{' '}
                        {isDemo && (
                          <span className="ml-1 rounded bg-[#FDF8EA] px-1.5 py-0.5 text-[10px] text-[#8A5A00]">
                            DEMO
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                        {product.cropVariety ? `${product.cropVariety} · ` : ''}
                        {product.farmerName} ({product.district})
                      </p>
                      <p className="mt-1 font-mono tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                        {quantity} kg × ₹{product.pricePerUnit}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                      ₹{(product.pricePerUnit * quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                );
              })}
            </div>

            <dl className="mt-3 space-y-2 border-t border-[#E6E2D8] pt-4 text-sm dark:border-[#28322B]">
              <div className="flex justify-between">
                <dt className="text-[#545B54] dark:text-[#A8B0A8]">Total Quantity</dt>
                <dd className="font-mono tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {totalQuantityKg} kg
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#545B54] dark:text-[#A8B0A8]">Items Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#545B54] dark:text-[#A8B0A8]">Delivery Fee (MVP)</dt>
                <dd className="font-mono tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                  ₹0.00
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between border-t border-[#F0ECE3] pt-4 dark:border-[#242D27]">
              <span className="text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Estimated Total
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <p className="mt-2 text-[11px] text-[#6B726B] dark:text-[#8E988E]">
              Final prices and totals are verified server-side from live MySQL product records when
              you place your order.
            </p>

            <button
              type="button"
              disabled={placingOrder || hasDemoItems || !selectedAddressId}
              onClick={() => void handlePlaceOrder()}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
            >
              {placingOrder && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{placingOrder ? 'Placing Order...' : 'Place Order (COD)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
