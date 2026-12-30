import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Inbox,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  User,
  X,
} from 'lucide-react';
import { extractApiError, orderApi } from '../../services/api';
import { formatInr, formatOrderDate } from '../../utils/format';
import type {
  ApiOrderDTO,
  ApiPagination,
  FarmerUpdatableOrderStatus,
  OrderStatus,
} from '../../types';
import { OrderActionDialog } from '../orders/OrderActionDialog';
import { OrderStatusBadge } from '../orders/OrderStatusBadge';
import { OrderStatusTimeline } from '../orders/OrderStatusTimeline';

interface FarmerOrdersSectionProps {
  compact?: boolean;
  onViewAll?: () => void;
  onOrderMutated?: (
    updatedOrder: ApiOrderDTO,
    previousStatus: OrderStatus
  ) => Promise<void> | void;
}

const ORDER_STATUS_FILTERS: Array<{ value: OrderStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'PACKED', label: 'Packed' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const NEXT_STAGE_ACTION: Partial<
  Record<OrderStatus, { next: FarmerUpdatableOrderStatus; label: string }>
> = {
  ACCEPTED: { next: 'PACKED', label: 'Mark as Packed' },
  PACKED: { next: 'SHIPPED', label: 'Mark as Shipped' },
  SHIPPED: { next: 'DELIVERED', label: 'Mark as Delivered' },
};

export function FarmerOrdersSection({
  compact = false,
  onViewAll,
  onOrderMutated,
}: FarmerOrdersSectionProps) {
  const pageLimit = compact ? 5 : 10;

  const [orders, setOrders] = useState<ApiOrderDTO[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>({
    page: 1,
    limit: pageLimit,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [rejectingOrder, setRejectingOrder] = useState<ApiOrderDTO | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderApi.listFarmer({
        status: compact ? 'ALL' : statusFilter,
        page: compact ? 1 : page,
        limit: pageLimit,
      });
      setOrders(res.items);
      setPagination(res.pagination);
      setError(null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [compact, statusFilter, page, pageLimit]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleStatusUpdate = async (
    order: ApiOrderDTO,
    nextStatus: FarmerUpdatableOrderStatus
  ) => {
    if (updatingOrderId) return;
    setUpdatingOrderId(order.id);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await orderApi.updateStatus(order.id, { status: nextStatus });
      setSuccessMessage(
        `Order ${updated.orderNumber} updated to ${nextStatus.replaceAll('_', ' ')}.`
      );
      await loadOrders();
      if (onOrderMutated) {
        await onOrderMutated(updated, order.status);
      }
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleConfirmReject = async (reason?: string) => {
    if (!rejectingOrder) return;
    const prevStatus = rejectingOrder.status;
    setIsRejecting(true);
    setRejectError(null);
    try {
      const updated = await orderApi.updateStatus(rejectingOrder.id, {
        status: 'REJECTED',
        rejectionReason: reason,
      });
      setRejectingOrder(null);
      setSuccessMessage(
        `Order ${updated.orderNumber} has been rejected and product stock was restored.`
      );
      await loadOrders();
      if (onOrderMutated) {
        await onOrderMutated(updated, prevStatus);
      }
    } catch (err) {
      setRejectError(extractApiError(err).message);
    } finally {
      setIsRejecting(false);
    }
  };

  return (
    <section className="mt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {compact ? 'Recent Incoming Orders' : 'Incoming Orders Queue'}
          </h2>
          <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {compact
              ? 'Latest customer orders placed against your harvest listings.'
              : 'Accept, reject, pack, ship, and confirm delivery for your orders.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!compact && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as OrderStatus | 'ALL');
                setPage(1);
              }}
              aria-label="Filter incoming orders by status"
              className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
            >
              {ORDER_STATUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] disabled:opacity-50 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>

          {compact && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
            >
              Manage All Orders
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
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

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
        >
          <span>{error}</span>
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

      {loading ? (
        <div className="mt-4 space-y-4" aria-busy="true" aria-label="Loading incoming orders">
          {[0, 1, 2].slice(0, compact ? 2 : 3).map((idx) => (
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
                  <div className="h-8 w-28 animate-pulse rounded-lg bg-[#E6E2D8] dark:bg-[#28322B]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5CFC2] bg-white px-6 py-10 text-center dark:border-[#344038] dark:bg-[#181E1A]">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] text-[#1B4332] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#74C69D]">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {statusFilter === 'ALL'
              ? 'No incoming orders yet'
              : `No ${statusFilter.toLowerCase()} orders`}
          </h3>
          <p className="mt-1 max-w-md text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {statusFilter === 'ALL'
              ? 'Orders placed by customers for your active harvest listings will appear here.'
              : 'Try changing the status filter to view your other orders.'}
          </p>
          {!compact && statusFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('ALL');
                setPage(1);
              }}
              className="mt-4 inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-4 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]"
            >
              Show All Statuses
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const isBusy = updatingOrderId === order.id;
              const firstItem = order.items[0];
              const extraCount = Math.max(0, order.items.length - 1);
              const nextStage = NEXT_STAGE_ACTION[order.status];

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  {/* Summary Row */}
                  <div className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B726B] dark:text-[#8E988E]">
                        <span className="font-mono font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                          {order.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatOrderDate(order.createdAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Customer: {order.customer.fullName || order.shipping.fullName}
                        </span>
                        {(order.customer.mobileNumber || order.shipping.phone) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">
                              {order.customer.mobileNumber || order.shipping.phone}
                            </span>
                          </>
                        )}
                      </div>

                      <p className="mt-1.5 text-sm font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                        {firstItem
                          ? `${firstItem.productName} (${firstItem.quantityKg} kg)`
                          : 'Order items'}
                        {extraCount > 0
                          ? ` + ${extraCount} more ${extraCount === 1 ? 'item' : 'items'}`
                          : ''}
                      </p>

                      <div className="mt-2">
                        <OrderStatusBadge
                          status={order.status}
                          paymentStatus={order.paymentStatus}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                      <div className="text-left lg:text-right">
                        <p className="font-mono text-lg font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                          ₹
                          {Number(order.totalAmount).toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                        <p className="text-[11px] text-[#6B726B] dark:text-[#8E988E]">
                          {order.paymentMethod === 'COD'
                            ? 'Cash on Delivery'
                            : order.paymentMethod}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {order.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusUpdate(order, 'ACCEPTED')}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219]"
                            >
                              {isBusy && <Loader2 className="h-3 w-3 animate-spin" />}
                              Accept Order
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                setRejectError(null);
                                setRejectingOrder(order);
                              }}
                              className="inline-flex h-8 items-center rounded-lg border border-[#E2B8B8] bg-[#FAF0F0] px-3 text-xs font-semibold text-[#8B2E2E] hover:bg-[#F4DFDF] disabled:opacity-60 dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F] dark:hover:bg-[#382121]"
                            >
                              Reject Order
                            </button>
                          </>
                        )}

                        {nextStage && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleStatusUpdate(order, nextStage.next)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219]"
                          >
                            {isBusy && <Loader2 className="h-3 w-3 animate-spin" />}
                            {nextStage.label}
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

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-lg border border-[#E6E2D8] bg-white p-4 text-xs dark:border-[#28322B] dark:bg-[#181E1A]">
                          <h4 className="flex items-center gap-1.5 font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                            <User
                              className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#74C69D]"
                              aria-hidden="true"
                            />
                            Customer Details
                          </h4>
                          <p className="mt-2 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                            {order.customer.fullName || order.shipping.fullName}
                          </p>
                          {(order.customer.mobileNumber || order.shipping.phone) && (
                            <p className="mt-0.5 font-mono text-[#1B4332] dark:text-[#74C69D]">
                              {order.customer.mobileNumber || order.shipping.phone}
                            </p>
                          )}
                          {order.customerNote && (
                            <p className="mt-2 border-t border-[#F0ECE3] pt-2 text-[#545B54] dark:border-[#242D27] dark:text-[#A8B0A8]">
                              <strong className="text-[#1A1D1A] dark:text-[#F3F1EB]">
                                Customer Note:
                              </strong>{' '}
                              {order.customerNote}
                            </p>
                          )}
                        </div>

                        <div className="rounded-lg border border-[#E6E2D8] bg-white p-4 text-xs dark:border-[#28322B] dark:bg-[#181E1A]">
                          <h4 className="flex items-center gap-1.5 font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                            <MapPin
                              className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#74C69D]"
                              aria-hidden="true"
                            />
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

          {!compact && pagination.totalPages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
              <p className="text-xs tabular-nums text-[#6B726B] dark:text-[#8E988E]">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total orders)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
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

      <OrderActionDialog
        isOpen={Boolean(rejectingOrder)}
        mode="reject"
        orderNumber={rejectingOrder?.orderNumber || ''}
        isSubmitting={isRejecting}
        error={rejectError}
        onClose={() => {
          if (!isRejecting) {
            setRejectError(null);
            setRejectingOrder(null);
          }
        }}
        onConfirm={(reason) => handleConfirmReject(reason)}
      />
    </section>
  );
}
