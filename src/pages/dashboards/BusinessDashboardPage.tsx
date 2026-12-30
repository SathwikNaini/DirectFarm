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
import { BusinessRfqsSection } from '../../components/business/BusinessRfqsSection';
import { OrderActionDialog } from '../../components/orders/OrderActionDialog';
import { OrderStatusBadge } from '../../components/orders/OrderStatusBadge';
import { OrderStatusTimeline } from '../../components/orders/OrderStatusTimeline';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { dashboardApi, extractApiError, orderApi } from '../../services/api';
import { formatInr, formatOrderDate } from '../../utils/format';
import type { ApiOrderDTO, ApiPagination, OrderStatus } from '../../types';

type BusinessTab = 'profile' | 'requests' | 'orders';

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

export function BusinessDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<BusinessTab>('profile');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Live orders state (reuses existing customer/buyer order endpoints)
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
  const [totalRfqsCount, setTotalRfqsCount] = useState<number | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Cancel confirmation dialog state
  const [cancellingOrder, setCancellingOrder] = useState<ApiOrderDTO | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        await dashboardApi.getBusinessDashboard();
        if (!active) return;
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

  const bp = user?.businessProfile;

  return (
    <DashboardLayout
      role="BUSINESS"
      title="Business Buyer Dashboard"
      subtitle={
        bp
          ? `${bp.businessName} · ${bp.businessType} · ${bp.district}, ${bp.state}`
          : user?.fullName || 'Business Account'
      }
    >
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Tabs + CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2D8] pb-3 dark:border-[#28322B]">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'profile', label: 'Business Profile' },
              {
                id: 'orders',
                label:
                  totalOrdersCount !== null && totalOrdersCount > 0
                    ? `My Orders (${totalOrdersCount})`
                    : 'My Orders',
              },
              {
                id: 'requests',
                label:
                  totalRfqsCount !== null && totalRfqsCount > 0
                    ? `Bulk RFQs (${totalRfqsCount})`
                    : 'Bulk RFQs',
              },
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

        <Link
          to="/marketplace"
          className="inline-flex h-9 items-center rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
        >
          Browse Marketplace
        </Link>
      </div>

      {/* Live Business Profile */}
      {activeTab === 'profile' && (
        <section className="mt-6 max-w-2xl rounded-xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            Registered Business Profile (MySQL)
          </h2>
          {loading ? (
            <div className="mt-4 flex items-center gap-2 text-xs text-[#545B54]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying business authorization...
            </div>
          ) : (
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">Organization Name</dt>
                <dd className="mt-1 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {bp?.businessName || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">Business Type</dt>
                <dd className="mt-1 text-[#3A403A] dark:text-[#CBD3CB]">
                  {bp?.businessType || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">District & State</dt>
                <dd className="mt-1 text-[#3A403A] dark:text-[#CBD3CB]">
                  {bp ? `${bp.district}, ${bp.state}` : 'Telangana'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">GSTIN</dt>
                <dd className="mt-1 font-mono text-xs text-[#3A403A] dark:text-[#CBD3CB]">
                  {bp?.GSTIN || 'Optional — not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">Verification Status</dt>
                <dd className="mt-1 text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
                  {bp?.verificationStatus || 'PENDING'}
                </dd>
              </div>
            </dl>
          )}
        </section>
      )}

      {/* Live Bulk RFQs & Quotations */}
      {activeTab === 'requests' && (
        <BusinessRfqsSection
          onRfqCountChange={setTotalRfqsCount}
          onOrderCreated={async () => {
            await Promise.all([loadOrders(), loadOrderCount()]);
          }}
        />
      )}

      {/* Live Business Orders Tab */}
      {activeTab === 'orders' && (
        <section className="mt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                My Orders
              </h2>
              <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                Track orders placed by your business account using live DirectFarm inventory.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={orderStatusFilter}
                onChange={(e) => {
                  setOrderStatusFilter(e.target.value as OrderStatus | 'ALL');
                  setOrderPage(1);
                }}
                aria-label="Filter business orders by status"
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
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <div className="h-4 w-56 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                  <div className="mt-2 h-3 w-72 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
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
                  ? 'Browse available Telangana farm listings in the marketplace and place your first direct order.'
                  : 'Try switching the status filter to view other business orders.'}
              </p>
              <Link
                to="/marketplace"
                className="mt-5 inline-flex h-9 items-center rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
              >
                Browse Marketplace
              </Link>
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
                              {formatInr(order.totalAmount)}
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

                      {isExpanded && (
                        <div className="space-y-5 border-t border-[#E6E2D8] bg-[#FAF9F6]/60 p-5 dark:border-[#28322B] dark:bg-[#141915]/60">
                          <div>
                            <h3 className="mb-2.5 text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]">
                              Order Progress
                            </h3>
                            <OrderStatusTimeline order={order} />
                          </div>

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
                                        {formatInr(item.pricePerKg)}
                                      </td>
                                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                                        {formatInr(item.lineTotal)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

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
                            </div>

                            <div className="rounded-lg border border-[#E6E2D8] bg-white p-4 text-xs dark:border-[#28322B] dark:bg-[#181E1A]">
                              <h4 className="flex items-center gap-1.5 font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                                <MapPin className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
                                Delivery Address Snapshot
                              </h4>
                              <p className="mt-2 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                                {order.shipping.fullName} ·{' '}
                                <span className="font-mono font-normal">{order.shipping.phone}</span>
                              </p>
                              <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                                {order.shipping.addressLine}
                              </p>
                              <p className="mt-0.5 text-[#545B54] dark:text-[#A8B0A8]">
                                {order.shipping.village}, {order.shipping.district},{' '}
                                {order.shipping.state} —{' '}
                                <span className="font-mono">{order.shipping.postalCode}</span>
                              </p>
                            </div>
                          </div>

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
