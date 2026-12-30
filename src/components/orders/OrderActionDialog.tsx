import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface OrderActionDialogProps {
  isOpen: boolean;
  mode: 'cancel' | 'reject';
  orderNumber: string;
  isSubmitting: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void> | void;
}

const MAX_REASON_LENGTH = 500;

export function OrderActionDialog({
  isOpen,
  mode,
  orderNumber,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: OrderActionDialogProps) {
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(isOpen, dialogRef);

  useEffect(() => {
    if (!isOpen) return;
    setReason('');
    setLocalError(null);
  }, [isOpen, orderNumber, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const isReject = mode === 'reject';

  const handleSubmit = () => {
    const trimmed = reason.trim();
    if (isReject && trimmed.length > MAX_REASON_LENGTH) {
      setLocalError(`Rejection reason must be at most ${MAX_REASON_LENGTH} characters.`);
      return;
    }
    setLocalError(null);
    void onConfirm(isReject && trimmed ? trimmed : undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-action-dialog-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2B8B8] bg-[#FAF0F0] text-[#8B2E2E] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#545B54] hover:bg-[#F2EFE9] disabled:opacity-50 dark:text-[#A8B0A8] dark:hover:bg-[#242D27]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="order-action-dialog-title"
          className="mt-4 font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]"
        >
          {isReject ? 'Reject Incoming Order?' : 'Cancel Your Order?'}
        </h2>

        <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          {isReject ? 'Are you sure you want to reject order ' : 'Are you sure you want to cancel order '}
          <strong className="font-mono text-[#1A1D1A] dark:text-[#F3F1EB]">
            {orderNumber}
          </strong>
          ? Reserved product stock will be restored automatically.
        </p>

        {isReject && (
          <div className="mt-4">
            <label
              htmlFor="order-rejection-reason"
              className="block text-xs font-semibold text-[#3C423C] dark:text-[#C4CCC4]"
            >
              Reason for Rejection (Optional)
            </label>
            <textarea
              id="order-rejection-reason"
              rows={3}
              maxLength={MAX_REASON_LENGTH}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={isSubmitting}
              placeholder="e.g., Harvest lot unavailable for dispatch this week."
              className="mt-1.5 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none disabled:opacity-60 dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
            />
            <p className="mt-1 text-right font-mono text-[11px] text-[#6B726B] dark:text-[#8E988E]">
              {reason.length}/{MAX_REASON_LENGTH}
            </p>
          </div>
        )}

        {(localError || error) && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
          >
            {localError || error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] bg-white px-4 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] disabled:opacity-50 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
          >
            Keep Order
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B2E2E] px-4 text-xs font-semibold text-white hover:bg-[#702424] disabled:opacity-60 dark:bg-[#B44A4A] dark:hover:bg-[#993D3D]"
          >
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isSubmitting
              ? isReject
                ? 'Rejecting...'
                : 'Cancelling...'
              : isReject
                ? 'Confirm Reject'
                : 'Confirm Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}
