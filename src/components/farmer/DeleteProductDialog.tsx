import { useEffect, useRef } from 'react';
import { Archive, Loader2, X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { ApiProductDTO } from '../../types';

interface DeleteProductDialogProps {
  product: ApiProductDTO | null;
  isArchiving: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}

export function DeleteProductDialog({
  product,
  isArchiving,
  error,
  onCancel,
  onConfirm,
}: DeleteProductDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(product), dialogRef);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isArchiving) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, isArchiving, onCancel]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-product-dialog-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2B8B8] bg-[#FAF0F0] text-[#8B2E2E] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]">
            <Archive className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isArchiving}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#545B54] hover:bg-[#F2EFE9] disabled:opacity-50 dark:text-[#A8B0A8] dark:hover:bg-[#242D27]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="archive-product-dialog-title"
          className="mt-4 font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]"
        >
          Archive Product Listing?
        </h2>
        <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Are you sure you want to archive{' '}
          <strong className="text-[#1A1D1A] dark:text-[#F3F1EB]">
            {product.productName}
          </strong>
          ?
        </p>
        <p className="mt-2 rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#545B54] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#A8B0A8]">
          Archived products are preserved in your database history and will{' '}
          <strong>no longer appear in the public marketplace</strong>. Archived listings cannot
          be reactivated directly — create a new listing if you need to offer this crop again.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isArchiving}
            className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] bg-white px-4 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] disabled:opacity-50 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={isArchiving}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B2E2E] px-4 text-xs font-semibold text-white hover:bg-[#702424] disabled:opacity-60 dark:bg-[#B44A4A] dark:hover:bg-[#993D3D]"
          >
            {isArchiving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isArchiving ? 'Archiving...' : 'Archive Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
