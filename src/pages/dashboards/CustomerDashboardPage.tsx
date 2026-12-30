import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { OrderActionDialog } from '../../components/orders/OrderActionDialog';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { OrderStatusTimeline } from '../../components/orders/OrderStatusTimeline';
import { ProductCard } from '../../components/ProductCard';
import { useAuth } from '../../context/AuthContext';
import { CUSTOMER_DASHBOARD_PREVIEW } from '../../data/dashboards';
import { SAMPLE_PRODUCTS } from '../../data/products';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { dashboardApi, extractApiError, orderApi } from '../../services/api';
import { formatInr, formatOrderDate } from '../../utils/format';
import type { ApiOrderDTO, ApiPagination, OrderStatus } from '../../types';

type CustomerTab = 'profile' | 'orders' | 'saved';

interface CustomerAddress {
  id: string;
  addressLine: string;
  village: string;
  district: string;
  state: string;
  postalCode: string;
}

const ORDER_STATUS_FILTERS: Array<{ value: OrderStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Orders' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'PACKED', label: 'Packed' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<CustomerTab>('profile');
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Live orders state
  const [orders, setOrders] = useState<ApiOrderDTO[]>([]);
  const [orderPagination, setOrderPagination] = useState<ApiPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [orderPage, setOrderPage] = useState(1);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [totalOrdersCount, setTotalOrdersCount] = useState<number | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Cancellation dialog state
  const [cancellingOrder, setCancellingOrder] = useState<ApiOrderDTO | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await dashboardApi.getCustomerDashboard();
        if (!active) return;
        setAddresses(data.addresses);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const loadOrderCount = useCallback(async () => {
    try {
      const res = await orderApi.listMine({ page: 1, limit: 1 });
      setTotalOrdersCount(res.pagination.total);
    } catch {
      // Keep existing count if summary refresh fails
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await orderApi.listMine({
        status: orderStatusFilter,
        page: orderPage,
        limit: 10,
      });
      setOrders(res.items);
      setOrderPagination(res.pagination);
      if (orderStatusFilter === 'ALL') {
        setTotalOrdersCount(res.pagination.total);
      }
      setOrdersError(null);
    } catch (err) {
      setOrdersError(extractApiError(err).message);
    } finally {
      setOrdersLoading(false);
    }
  }, [orderStatusFilter, orderPage]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleConfirmCancel = async () => {
    if (!cancellingOrder) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      const updated = await orderApi.cancel(cancellingOrder.id);
      setCancellingOrder(null);
      setSuccessMessage(`Order ${updated.orderNumber} has been cancelled and stock restored.`);
      await Promise.all([loadOrders(), loadOrderCount()]);
    } catch (err) {
      setCancelError(extractApiError(err).message);
    } finally {
      setIsCancelling(false);
    }
  };

  const savedProducts = SAMPLE_PRODUCTS.filter((p) =>
    CUSTOMER_DASHBOARD_PREVIEW.savedProductIds.includes(p.id)
  );

  return (
    <DashboardLayout
      role="CUSTOMER"
      title="Customer Dashboard"
      subtitle={`Welcome back, ${user?.fullName || 'Customer'}`}
    >
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#E6E2D8] pb-3 dark:border-[#28322B]">
        {(
          [
            { id: 'profile', label: 'My Profile & Addresses' },
            {
              id: 'orders',
              label:
                totalOrdersCount !== null && totalOrdersCount > 0
                  ? `My Orders (${totalOrdersCount})`
                  : 'My Orders',
            },
            { id: 'saved', label: `Featured Staples (${savedProducts.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                : 'text-[#545B54] hover:bg-[#F2EFE9] dark:text-[#A8B0A8] dark:hover:bg-[#181E1A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Live Profile & Addresses */}
      {activeTab === 'profile' && (
        <section className="mt-6 max-w-2xl rounded-xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            Account Profile (MySQL)
          </h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">Full Name</dt>
              <dd className="mt-1 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                {user?.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">Email & Mobile</dt>
              <dd className="mt-1 font-mono text-xs tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                {user?.email} · {user?.mobileNumber}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">Preferred Language</dt>
              <dd className="mt-1 text-[#3A403A] dark:text-[#CBD3CB]">
                {user?.customerProfile?.preferredLanguage === 'te' ? 'Telugu (తెలుగు)' : 'English'}
              </dd>
            </div>
            <div className="border-t border-[#F0ECE3] pt-4 dark:border-[#242D27]">
              <dt className="text-xs font-semibold text-[#6B726B] dark:text-[#8E988E]">
                Saved Delivery Addresses
              </dt>
              {loading ? (
                <div className="mt-2 flex items-center gap-2 text-xs text-[#545B54]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Loading addresses...
                </div>
              ) : addresses.length === 0 ? (
                <dd className="mt-1 text-xs text-[#6B726B] dark:text-[#8E988E]">
                  No delivery addresses saved yet. You can add a delivery address during checkout.
                </dd>
              ) : (
                <dd className="mt-2 space-y-2">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] p-3 text-xs dark:border-[#28322B] dark:bg-[#111512]"
                    >
                      <p className="font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                        {addr.addressLine}
                      </p>
                      <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                        {addr.village}, {addr.district}, {addr.state} — {addr.postalCode}
                      </p>
                    </div>
                  ))}
                </dd>
              )}
            </div>
          </dl>
        </section>
      )}

      {/* Live Orders Tab */}
      {activeTab === 'orders' && (
        <section className="mt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                My Orders
              </h2>
              <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                Track live farm order progress, items, shipping details, and payment status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value as OrderStatus | 'ALL');
                  setOrderPage(1);
                }}
                aria-label="Filter orders by status"
                className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
              >
                {ORDER_STATUS_FILTERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => void loadOrders()}
                disabled={ordersLoading}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] disabled:opacity-50 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${ordersLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Refresh
              </button>
            </div>
          </div>

          {successMessage && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#B7E4C7] bg-[#F3F8F5] px-4 py-3 text-xs font-medium text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {successMessage}
              </span>
              <button
                type="button"
                onClick={() => setSuccessMessage(null)}
                className="rounded p-0.5 hover:bg-[#1B4332]/10 dark:hover:bg-[#74C69D]/10"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {ordersError && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
            >
              <span>{ordersError}</span>
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 text-xs font-semibold text-red-800 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          {ordersLoading ? (
            <div className="mt-4 space-y-4" aria-busy="true" aria-label="Loading orders">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="h-3.5 w-48 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                      <div className="h-3 w-64 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-6 w-20 animate-pulse rounded-full bg-[#EFECE3] dark:bg-[#242D27]" />
                      <div className="h-5 w-20 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5CFC2] bg-white px-6 py-12 text-center dark:border-[#344038] dark:bg-[#181E1A]">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] text-[#1B4332] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#74C69D]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {orderStatusFilter === 'ALL'
                  ? 'No orders placed yet'
                  : `No ${orderStatusFilter.toLowerCase()} orders`}
              </h3>
              <p className="mt-1.5 max-w-md text-xs text-[#545B54] dark:text-[#A8B0A8]">
                {orderStatusFilter === 'ALL'
                  ? 'Explore fresh Telangana harvests directly from farmers and place your first order.'
                  : 'Try switching the status filter to view your other orders.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {orderStatusFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter('ALL');
                      setOrderPage(1);
                    }}
                    className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-4 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]"
                  >
                    Show All Orders
                  </button>
                )}
                <Link
                  to="/marketplace"
                  className="inline-flex h-9 items-center rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  Browse Marketplace
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-4 space-y-4">
                {orders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  const firstItem = order.items[0];
                  const extraItemsCount = Math.max(0, order.items.length - 1);

                  return (
                    <article
                      key={order.id}
                      className="overflow-hidden rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                    >
                      {/* Summary Header Row */}
                      <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B726B] dark:text-[#8E988E]">
                            <span className="font-mono font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                              {order.orderNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatOrderDate(order.createdAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{order.farmer.farmName || order.farmer.fullName || 'Farmer'}</span>
                          </div>

                          <p className="mt-1.5 text-sm font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                            {firstItem
                              ? `${firstItem.productName} (${firstItem.quantityKg} kg)`
                              : 'Order items'}
                            {extraItemsCount > 0
                              ? ` + ${extraItemsCount} more ${extraItemsCount === 1 ? 'item' : 'items'}`
                              : ''}
                          </p>

                          <div className="mt-2">
                            <OrderStatusBadge
                              status={order.status}
                              paymentStatus={order.paymentStatus}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="font-mono text-lg font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                              ₹{Number(order.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </p>
                            <p className="text-[11px] text-[#6B726B] dark:text-[#8E988E]">
                              {order.paymentMethod === 'COD'
                                ? 'Cash on Delivery'
                                : order.paymentMethod}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            {order.status === 'PENDING' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelError(null);
                                  setCancellingOrder(order);
                                }}
                                className="inline-flex h-8 items-center rounded-lg border border-[#E2B8B8] bg-[#FAF0F0] px-3 text-xs font-semibold text-[#8B2E2E] hover:bg-[#F4DFDF] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F] dark:hover:bg-[#382121]"
                              >
                                Cancel Order
                              </button>
                            )}

                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedOrderId((prev) =>
                                  prev === order.id ? null : order.id
                                )
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]"
                            >
                              {isExpanded ? 'Hide Details' : 'View Details'}
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="space-y-5 border-t border-[#E6E2D8] bg-[#FAF9F6]/60 p-5 dark:border-[#28322B] dark:bg-[#141915]/60">
                          {/* Timeline */}
                          <div>
                            <h3 className="mb-2.5 text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]">
                              Order Progress
                            </h3>
                            <OrderStatusTimeline order={order} />
                          </div>

                          {/* Items Table */}
                          <div>
                            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]">
                              <Package className="h-3.5 w-3.5" aria-hidden="true" />
                              Ordered Items
                            </h3>
                            <div className="overflow-x-auto rounded-lg border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]">
                              <table className="w-full min-w-[520px] text-left text-xs">
                                <thead className="border-b border-[#E6E2D8] bg-[#F2EFE9]/70 font-semibold text-[#545B54] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#A8B0A8]">
                                  <tr>
                                    <th className="px-4 py-2.5">Product</th>
                                    <th className="px-4 py-2.5">Variety</th>
                                    <th className="px-4 py-2.5 text-right">Qty (kg)</th>
                                    <th className="px-4 py-2.5 text-right">Price / kg</th>
                                    <th className="px-4 py-2.5 text-right">Line Total</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F0ECE3] dark:divide-[#242D27]">
                                  {order.items.map((item) => (
                                    <tr key={item.id}>
                                      <td className="px-4 py-2.5 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                                        {item.productName}
                                      </td>
                                      <td className="px-4 py-2.5 text-[#545B54] dark:text-[#A8B0A8]">
                                        {item.cropVariety}
                                      </td>
                                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                                        {item.quantityKg}
                                      </td>
                                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                                        ₹{item.pricePerKg}
                                      </td>
                                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                                        ₹{item.lineTotal}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Farmer & Shipping Snapshot */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="rounded-lg border border-[#E6E2D8] bg-white p-4 text-xs dark:border-[#28322B] dark:bg-[#181E1A]">
                              <h4 className="flex items-center gap-1.5 font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                                <User className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
                                Farmer Details
                              </h4>
                              <p className="mt-2 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                                {order.farmer.fullName || 'DirectFarm Grower'}
                              </p>
                              {order.farmer.farmName && (
                                <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                                  {order.farmer.farmName}
                                </p>
                              )}
                              {(order.farmer.village || order.farmer.district) && (
                                <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                                  {[order.farmer.village, order.farmer.district, order.farmer.state]
                                    .filter(Boolean)
                                    .join(', ')}
                                </p>
                              )}
                              {order.farmer.mobileNumber && (
                                <p className="mt-1 font-mono text-[#1B4332] dark:text-[#74C69D]">
                                  {order.farmer.mobileNumber}
                                </p>
                              )}
                            </div>

                            <div className="rounded-lg border border-[#E6E2D8] bg-white p-4 text-xs dark:border-[#28322B] dark:bg-[#181E1A]">
                              <h4 className="flex items-center gap-1.5 font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                                <MapPin className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
                                Delivery Address Snapshot
                              </h4>
                              <p className="mt-2 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                                {order.shipping.fullName} ·{' '}
                                <span className="font-mono font-normal">
                                  {order.shipping.phone}
                                </span>
                              </p>
                              <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                                {order.shipping.addressLine}
                              </p>
                              <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                                {order.shipping.village}, {order.shipping.district},{' '}
                                {order.shipping.state} —{' '}
                                <span className="font-mono">{order.shipping.postalCode}</span>
                              </p>
                              {order.customerNote && (
                                <p className="mt-2 border-t border-[#F0ECE3] pt-2 text-[#545B54] dark:border-[#242D27] dark:text-[#A8B0A8]">
                                  <strong className="text-[#1A1D1A] dark:text-[#F3F1EB]">
                                    Note:
                                  </strong>{' '}
                                  {order.customerNote}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Amount Breakdown */}
                          <div className="flex flex-wrap items-center justify-end gap-6 border-t border-[#E6E2D8] pt-3 text-xs dark:border-[#28322B]">
                            <span className="text-[#545B54] dark:text-[#A8B0A8]">
                              Subtotal:{' '}
                              <strong className="font-mono tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                                {formatInr(order.subtotalAmount)}
                              </strong>
                            </span>
                            <span className="text-[#545B54] dark:text-[#A8B0A8]">
                              Delivery:{' '}
                              <strong className="font-mono tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                                {formatInr(order.deliveryFee)}
                              </strong>
                            </span>
                            <span className="text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                              Total:{' '}
                              <strong className="font-mono tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                                {formatInr(order.totalAmount)}
                              </strong>
                            </span>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {orderPagination.totalPages > 1 && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
                  <p className="text-xs tabular-nums text-[#6B726B] dark:text-[#8E988E]">
                    Page {orderPagination.page} of {orderPagination.totalPages} (
                    {orderPagination.total} total orders)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={orderPagination.page <= 1}
                      onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={orderPagination.page >= orderPagination.totalPages}
                      onClick={() => setOrderPage((p) => p + 1)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Saved Items */}
      {activeTab === 'saved' && (
        <section className="mt-6">
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            Featured Telangana Staples
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Cancel Order Confirmation Dialog */}
      <OrderActionDialog
        isOpen={Boolean(cancellingOrder)}
        mode="cancel"
        orderNumber={cancellingOrder?.orderNumber || ''}
        isSubmitting={isCancelling}
        error={cancelError}
        onClose={() => {
          if (!isCancelling) {
            setCancelError(null);
            setCancellingOrder(null);
          }
        }}
        onConfirm={() => handleConfirmCancel()}
      />
    </DashboardLayout>
  );
}
