import { Link } from 'react-router-dom';
import { BadgeCheck, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES } from '../data/categories';
import type { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { t, language } = useLanguage();
  const isOutOfStock = product.availableQuantity <= 0;
  const belowMinOrder =
    product.availableQuantity > 0 && product.availableQuantity < product.minOrderQty;
  const cannotOrder = isOutOfStock || belowMinOrder;

  const categoryMeta = CATEGORIES.find((c) => c.id === product.category);
  const categoryDisplay =
    language === 'te' && categoryMeta ? categoryMeta.teluguName : product.category;

  // Keep real live product names verbatim; only show Telugu name for curated demo products
  const titleDisplay =
    language === 'te' && product.isDemoData && product.teluguName
      ? product.teluguName
      : product.name;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E6E2D8] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#28322B] dark:bg-[#181E1A]">
      <Link
        to={`/marketplace/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EFECE3] dark:bg-[#1E2620]"
      >
        <SafeImage
          src={product.imageUrl}
          alt={`${product.name} from ${product.district}, Telangana`}
          artworkKey={product.artworkKey}
          title={product.name}
          subtitle={`${product.district}, Telangana`}
          objectPosition={product.imageObjectPosition}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs text-[#6B726B] dark:text-[#9AA59A]">
          <span>{categoryDisplay}</span>
          <span aria-hidden="true">·</span>
          <span>{product.district}, Telangana</span>
        </div>

        <Link
          to={`/marketplace/${product.slug}`}
          className="mt-1.5 block font-display text-lg font-semibold leading-snug text-[#1A1D1A] transition-colors group-hover:text-[#1B4332] dark:text-[#F3F1EB] dark:group-hover:text-[#74C69D]"
        >
          {titleDisplay}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
          <span className="min-w-0 break-words font-medium">{product.farmerName}</span>
          {product.verifiedFarmer && (
            <span
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[#1B4332] dark:text-[#74C69D]"
              title={product.isDemoData ? t.productDetail.sourceDemo : t.common.verifiedFarmer}
            >
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.verifiedFarmer}</span>
            </span>
          )}
        </div>

        <p className="mt-2 text-xs tabular-nums text-[#6B726B] dark:text-[#8E988E]">
          {isOutOfStock
            ? t.marketplace.outOfStock
            : `${t.marketplace.availablePrefix} ${product.availableQuantity.toLocaleString('en-IN')} ${product.unit} · ${t.marketplace.minPrefix} ${product.minOrderQty} ${product.unit}`}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#F0ECE3] pt-4 dark:border-[#242D27]">
          <div>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
              ₹{product.pricePerUnit.toLocaleString('en-IN')}
              <span className="font-sans text-xs font-normal text-[#6B726B] dark:text-[#9AA59A]">
                /{product.unit}
              </span>
            </p>
            <p className="text-[11px] text-[#7A827A] dark:text-[#849084]">
              {product.isDemoData ? t.marketplace.samplePrice : t.marketplace.farmGatePrice}
            </p>
          </div>

          <button
            type="button"
            disabled={cannotOrder}
            onClick={() => addToCart(product, product.minOrderQty)}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 text-xs font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#143326] disabled:cursor-not-allowed disabled:bg-[#9CA39C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788] dark:disabled:bg-[#3A433C] dark:disabled:text-[#8E988E]"
          >
            {!cannotOrder && <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>
              {isOutOfStock
                ? t.marketplace.outOfStock
                : belowMinOrder
                  ? t.marketplace.unavailable
                  : t.common.addToCart}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
