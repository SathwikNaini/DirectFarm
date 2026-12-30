import type { OrderStatus, PaymentStatus } from '../../types';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
}

const ORDER_STATUS_STYLES: Record<
  OrderStatus,
  { label: string; className: string; dotClassName: string }
> = {
  PENDING: {
    label: 'Pending',
    className:
      'border-[#E9C46A]/70 bg-[#FDF8EA] text-[#8A5A00] dark:border-[#8A6D29]/60 dark:bg-[#2B2415] dark:text-[#F3D27A]',
    dotClassName: 'bg-[#B7791F] dark:bg-[#F3D27A]',
  },
  ACCEPTED: {
    label: 'Accepted',
    className:
      'border-[#B7E4C7] bg-[#F3F8F5] text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]',
    dotClassName: 'bg-[#2D6A4F] dark:bg-[#74C69D]',
  },
  PACKED: {
    label: 'Packed',
    className:
      'border-[#A7C4BC] bg-[#EEF5F2] text-[#1B4332] dark:border-[#3A6B5C]/60 dark:bg-[#162622] dark:text-[#86D4B2]',
    dotClassName: 'bg-[#235741] dark:bg-[#86D4B2]',
  },
  SHIPPED: {
    label: 'Shipped',
    className:
      'border-[#B8CDE0] bg-[#F2F6FA] text-[#24476B] dark:border-[#36577A]/60 dark:bg-[#16212C] dark:text-[#90BCE8]',
    dotClassName: 'bg-[#2F6690] dark:bg-[#90BCE8]',
  },
  DELIVERED: {
    label: 'Delivered',
    className:
      'border-[#74C69D] bg-[#E7F1EC] text-[#143326] dark:border-[#40916C] dark:bg-[#143326] dark:text-[#B7E4C7]',
    dotClassName: 'bg-[#1B4332] dark:bg-[#95D5B2]',
  },
  REJECTED: {
    label: 'Rejected',
    className:
      'border-[#E2B8B8] bg-[#FAF0F0] text-[#8B2E2E] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]',
    dotClassName: 'bg-[#B44A4A] dark:bg-[#E69F9F]',
  },
  CANCELLED: {
    label: 'Cancelled',
    className:
      'border-[#D5CFC2] bg-[#F2EFE9] text-[#4A4F4A] dark:border-[#3A433C] dark:bg-[#202622] dark:text-[#C4CCC4]',
    dotClassName: 'bg-[#6B726B] dark:bg-[#9BA39B]',
  },
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'Payment Pending',
    className: 'text-[#8A5A00] dark:text-[#E9C46A]',
  },
  PAID: {
    label: 'Paid',
    className: 'text-[#1B4332] dark:text-[#74C69D]',
  },
  FAILED: {
    label: 'Payment Failed',
    className: 'text-[#8B2E2E] dark:text-[#E69F9F]',
  },
  REFUNDED: {
    label: 'Refunded',
    className: 'text-[#545B54] dark:text-[#A8B0A8]',
  },
};

export function OrderStatusBadge({ status, paymentStatus }: OrderStatusBadgeProps) {
  const style = ORDER_STATUS_STYLES[status] ?? ORDER_STATUS_STYLES.PENDING;
  const payment = paymentStatus ? PAYMENT_STATUS_LABELS[paymentStatus] : null;

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style.className}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${style.dotClassName}`}
          aria-hidden="true"
        />
        {style.label}
      </span>
      {payment && (
        <span className={`text-[11px] font-medium whitespace-nowrap ${payment.className}`}>
          {payment.label}
        </span>
      )}
    </div>
  );
}
