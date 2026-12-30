import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function CartToast() {
  const { toast, dismissToast } = useCart();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex max-w-md items-center gap-3 rounded-xl border border-[#1B4332]/20 bg-[#1B4332] px-4 py-3 text-sm text-white shadow-lg dark:border-[#52B788]/30 dark:bg-[#235741]"
    >
      <Check className="h-4 w-4 shrink-0 text-[#95D5B2]" aria-hidden="true" />
      <p className="flex-1 leading-snug">{toast.text}</p>
      <Link
        to="/cart"
        onClick={dismissToast}
        className="shrink-0 font-semibold text-[#D8F3DC] underline underline-offset-4 hover:text-white"
      >
        View cart
      </Link>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white/75 hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
