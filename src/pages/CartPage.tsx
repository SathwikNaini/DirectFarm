import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import { isDemoCartProduct, useCart } from '../context/CartContext';

export function CartPage() {
  const {
    items,
    subtotal,
    hasDemoItems,
    updateQuantity,
    removeFromCart,
    removeDemoItems,
    clearCart,
  } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const isAuthorizedBuyer =
    user?.role === 'CUSTOMER' || user?.role === 'BUSINESS';
  const checkoutBlockedByRole = isAuthenticated && !isAuthorizedBuyer;

  const handleCheckout = () => {
    if (hasDemoItems || checkoutBlockedByRole) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6E2D8] bg-white text-[#1B4332] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#74C69D]">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          Your harvest cart is empty
        </h1>
        <p className="mt-2.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Explore fresh Telangana farm harvests in the marketplace to add items and place a direct
          order.
        </p>
        <Link
          to="/marketplace"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-[#1B4332] px-6 text-sm font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Explore Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E6E2D8] pb-6 dark:border-[#28322B] sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
            {hasDemoItems
              ? 'Cart Contains Sample Demo Products · Saved Locally'
              : 'Direct Farm Checkout · Saved in Your Browser'}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
            Your Harvest Cart
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            clearCart();
          }}
          className="text-xs font-medium text-[#6B726B] hover:text-red-700 hover:underline dark:text-[#8E988E] dark:hover:text-red-400"
        >
          Clear cart
        </button>
      </div>

      {hasDemoItems && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#E9C46A] bg-[#FDF8EA] p-4 text-xs text-[#7A4F01] dark:border-[#8A6D29] dark:bg-[#2B2415] dark:text-[#F3D27A] sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Cart contains demo sample products</p>
              <p className="mt-0.5">
                Fallback sample listings cannot be ordered through the live API. Remove them before
                proceeding to checkout.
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

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Product Rows */}
        <div className="space-y-4 lg:col-span-8">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 rounded-xl border border-[#E6E2D8] bg-white p-4 dark:border-[#28322B] dark:bg-[#181E1A] sm:flex-row sm:items-center sm:p-5"
            >
              <Link
                to={`/marketplace/${product.slug}`}
                className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-[#EFECE3] sm:w-28 dark:bg-[#1E2620]"
              >
                <SafeImage
                  src={product.imageUrl}
                  alt={product.name}
                  artworkKey={product.artworkKey}
                  title={product.name}
                  objectPosition={product.imageObjectPosition}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                    {product.category} · {product.district}, Telangana
                  </p>
                  <Link
                    to={`/marketplace/${product.slug}`}
                    className="mt-0.5 block font-display text-lg font-semibold text-[#1A1D1A] hover:text-[#1B4332] dark:text-[#F3F1EB] dark:hover:text-[#74C69D]"
                  >
                    {product.name}
                    {isDemoCartProduct(product) && (
                      <span className="ml-2 rounded bg-[#FDF8EA] px-1.5 py-0.5 align-middle font-sans text-[10px] font-semibold text-[#8A5A00] dark:bg-[#2B2415] dark:text-[#F3D27A]">
                        DEMO
                      </span>
                    )}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                    Farmer: {product.farmerName} · ₹{product.pricePerUnit}/{product.unit} · Min{' '}
                    {product.minOrderQty} {product.unit}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  {/* Quantity Controls */}
                  <div className="inline-flex items-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] dark:border-[#28322B] dark:bg-[#111512]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE3] dark:text-[#F3F1EB] dark:hover:bg-[#1E2620]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-14 text-center font-mono text-xs font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                      {quantity} {product.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      aria-label={`Increase quantity of ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE3] dark:text-[#F3F1EB] dark:hover:bg-[#1E2620]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Line Subtotal */}
                  <p className="w-24 text-right font-mono text-base font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                    ₹{(product.pricePerUnit * quantity).toLocaleString('en-IN')}
                  </p>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Remove ${product.name} from cart`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6B726B] hover:bg-red-50 hover:text-red-700 dark:text-[#8E988E] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Checkout Preparation */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
            <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              Order Summary
            </h2>

            <dl className="mt-5 space-y-3 border-b border-[#F0ECE3] pb-5 text-sm dark:border-[#242D27]">
              <div className="flex justify-between">
                <dt className="text-[#545B54] dark:text-[#A8B0A8]">
                  Subtotal ({items.length} {items.length === 1 ? 'lot' : 'lots'})
                </dt>
                <dd className="font-mono font-medium tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                  ₹{subtotal.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#545B54] dark:text-[#A8B0A8]">
                  Delivery Fee (MVP)
                </dt>
                <dd className="font-mono font-medium tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                  ₹0.00
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Estimated Total
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              disabled={hasDemoItems || checkoutBlockedByRole}
              onClick={handleCheckout}
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
            >
              {hasDemoItems
                ? 'Remove Demo Items to Checkout'
                : isAuthenticated
                  ? isAuthorizedBuyer
                    ? 'Proceed to Checkout'
                    : 'Customer or Business Account Required'
                  : 'Sign In to Checkout'}
            </button>
            {checkoutBlockedByRole && (
              <p className="mt-2 text-center text-xs text-[#6B726B] dark:text-[#8E988E]">
                Signed in as {user?.role}. Switch to a Customer or Business account to place an
                order.
              </p>
            )}

            <Link
              to="/marketplace"
              className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#E6E2D8] text-xs font-semibold text-[#3A403A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:text-[#CBD3CB] dark:hover:bg-[#202822]"
            >
              Continue browsing harvests
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
