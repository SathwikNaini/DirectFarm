import { Check, Circle, XCircle } from 'lucide-react';
import type { ApiOrderDTO } from '../../types';

interface OrderStatusTimelineProps {
  order: ApiOrderDTO;
}

const PROGRESS_STEPS = [
  { key: 'PENDING', label: 'Pending', timestampField: 'createdAt' },
  { key: 'ACCEPTED', label: 'Accepted', timestampField: 'acceptedAt' },
  { key: 'PACKED', label: 'Packed', timestampField: 'packedAt' },
  { key: 'SHIPPED', label: 'Shipped', timestampField: 'shippedAt' },
  { key: 'DELIVERED', label: 'Delivered', timestampField: 'deliveredAt' },
] as const;

function formatTimestamp(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OrderStatusTimeline({ order }: OrderStatusTimelineProps) {
  const isRejected = order.status === 'REJECTED';
  const isCancelled = order.status === 'CANCELLED';

  if (isRejected || isCancelled) {
    const endTime = formatTimestamp(isRejected ? order.rejectedAt : order.cancelledAt);
    const createdTime = formatTimestamp(order.createdAt);

    return (
      <div className="rounded-xl border border-[#E2B8B8] bg-[#FAF0F0]/70 p-4 dark:border-[#6B3232]/60 dark:bg-[#291919]/50">
        <div className="flex items-start gap-3">
          <XCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#8B2E2E] dark:text-[#E69F9F]"
            aria-hidden="true"
          />
          <div className="min-w-0 text-xs">
            <p className="font-semibold text-[#8B2E2E] dark:text-[#E69F9F]">
              {isRejected ? 'Order Rejected by Farmer' : 'Order Cancelled by Customer'}
            </p>
            <div className="mt-1 space-y-0.5 text-[#545B54] dark:text-[#B8B2B2]">
              {createdTime && <p>Placed: {createdTime}</p>}
              {endTime && (
                <p>
                  {isRejected ? 'Rejected' : 'Cancelled'}: {endTime}
                </p>
              )}
            </div>
            {isRejected && order.rejectionReason && (
              <p className="mt-2 rounded-lg border border-[#E2B8B8]/70 bg-white/80 px-3 py-2 text-xs text-[#3A2828] dark:border-[#6B3232]/50 dark:bg-[#1D1212] dark:text-[#F0D5D5]">
                <strong className="font-semibold">Reason:</strong> {order.rejectionReason}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const activeStepIndex = PROGRESS_STEPS.findIndex((s) => s.key === order.status);

  return (
    <ol
      aria-label="Order progress timeline"
      className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-2"
    >
      {PROGRESS_STEPS.map((step, index) => {
        const isCompleted = activeStepIndex >= index;
        const isCurrent = activeStepIndex === index;
        const formattedTime = formatTimestamp(order[step.timestampField]);

        return (
          <li
            key={step.key}
            className={`relative flex items-start gap-2.5 rounded-lg border p-3 sm:flex-col sm:gap-1.5 ${
              isCurrent
                ? 'border-[#1B4332] bg-[#F3F8F5] dark:border-[#52B788] dark:bg-[#162920]/70'
                : isCompleted
                  ? 'border-[#B7E4C7] bg-white dark:border-[#2D6A4F]/50 dark:bg-[#141D18]'
                  : 'border-[#E6E2D8] bg-[#FAF9F6] opacity-75 dark:border-[#28322B] dark:bg-[#141915]'
            }`}
          >
            <span
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                isCompleted
                  ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                  : 'border border-[#C7C1B2] text-[#8E988E] dark:border-[#3A433C]'
              }`}
              aria-hidden="true"
            >
              {isCompleted ? (
                <Check className="h-3 w-3" />
              ) : (
                <Circle className="h-2 w-2 fill-current" />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={`text-xs font-semibold ${
                  isCompleted
                    ? 'text-[#1A1D1A] dark:text-[#F3F1EB]'
                    : 'text-[#6B726B] dark:text-[#8E988E]'
                }`}
              >
                {step.label}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6B726B] dark:text-[#8E988E]">
                {formattedTime || (isCompleted ? 'Recorded' : 'Upcoming')}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
