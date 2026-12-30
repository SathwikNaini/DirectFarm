import { RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES, TELANGANA_DISTRICTS } from '../data/categories';
import { MAX_PRICE_FILTER } from '../hooks/useProductFilters';
import type {
  ProductCategory,
  ProductFilterState,
  TelanganaDistrict,
} from '../types';

interface FilterSidebarProps {
  filters: ProductFilterState;
  activeFilterCount: number;
  onCategoryChange: (category: ProductCategory | 'All') => void;
  onDistrictChange: (district: TelanganaDistrict | 'All') => void;
  onPriceRangeChange: (min: number, max: number) => void;
  onInStockOnlyChange: (inStockOnly: boolean) => void;
  onReset: () => void;
}

export function FilterSidebar({
  filters,
  activeFilterCount,
  onCategoryChange,
  onDistrictChange,
  onPriceRangeChange,
  onInStockOnlyChange,
  onReset,
}: FilterSidebarProps) {
  const { t, language } = useLanguage();

  return (
    <aside
      aria-label={t.marketplace.filterHeading}
      className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
    >
      <div className="flex items-center justify-between border-b border-[#E6E2D8] pb-4 dark:border-[#28322B]">
        <h2 className="font-sans text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          {t.marketplace.filterHeading}
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline dark:text-[#74C69D]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.marketplace.reset} ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="mt-5">
        <h3 className="font-sans text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]">
          {t.marketplace.cropCategory}
        </h3>
        <div className="mt-2.5 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              filters.category === 'All'
                ? 'bg-[#1B4332] font-medium text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                : 'text-[#3A403A] hover:bg-[#F2EFE9] dark:text-[#CBD3CB] dark:hover:bg-[#202822]'
            }`}
          >
            <span>{t.marketplace.allCategories}</span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                filters.category === cat.id
                  ? 'bg-[#1B4332] font-medium text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                  : 'text-[#3A403A] hover:bg-[#F2EFE9] dark:text-[#CBD3CB] dark:hover:bg-[#202822]'
              }`}
            >
              <span>{language === 'te' ? cat.teluguName : cat.name}</span>
              <span
                className={`text-xs tabular-nums ${
                  filters.category === cat.id
                    ? 'text-white/80 dark:text-[#0D2219]/80'
                    : 'text-[#7A827A] dark:text-[#8E988E]'
                }`}
              >
                {language === 'te' ? cat.name : cat.teluguName}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Telangana District Filter */}
      <div className="mt-6 border-t border-[#E6E2D8] pt-5 dark:border-[#28322B]">
        <label
          htmlFor="district-filter"
          className="block font-sans text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]"
        >
          {t.marketplace.districtLabel}
        </label>
        <select
          id="district-filter"
          value={filters.district}
          onChange={(e) =>
            onDistrictChange(e.target.value as TelanganaDistrict | 'All')
          }
          className="mt-2 h-10 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
        >
          <option value="All">{t.marketplace.allDistricts}</option>
          {TELANGANA_DISTRICTS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range Filter */}
      <div className="mt-6 border-t border-[#E6E2D8] pt-5 dark:border-[#28322B]">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="max-price-range"
            className="font-sans text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]"
          >
            {t.marketplace.maxPriceLabel}
          </label>
          <span className="font-mono text-xs font-medium tabular-nums text-[#1B4332] dark:text-[#74C69D]">
            {t.marketplace.upToPrice.replace('{price}', String(filters.maxPrice))}
          </span>
        </div>
        <input
          id="max-price-range"
          type="range"
          min={25}
          max={MAX_PRICE_FILTER}
          step={5}
          value={filters.maxPrice}
          onChange={(e) => onPriceRangeChange(filters.minPrice, Number(e.target.value))}
          className="mt-3 w-full accent-[#1B4332] dark:accent-[#52B788]"
        />
        <div className="mt-1 flex justify-between text-xs tabular-nums text-[#7A827A] dark:text-[#8E988E]">
          <span>₹25</span>
          <span>₹250</span>
          <span>₹{MAX_PRICE_FILTER}</span>
        </div>
      </div>

      {/* Availability Filter */}
      <div className="mt-6 border-t border-[#E6E2D8] pt-5 dark:border-[#28322B]">
        <label
          htmlFor="in-stock-only-filter"
          className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
            filters.inStockOnly
              ? 'border-[#1B4332] bg-[#F3F8F5] dark:border-[#52B788] dark:bg-[#162920]'
              : 'border-[#E6E2D8] bg-[#FAF9F6] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#111512] dark:hover:bg-[#1E2620]'
          }`}
        >
          <div>
            <span className="block text-xs font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.marketplace.inStockOnly}
            </span>
            <span className="mt-0.5 block text-[11px] text-[#6B726B] dark:text-[#8E988E]">
              {t.marketplace.inStockOnlyHint}
            </span>
          </div>
          <input
            id="in-stock-only-filter"
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onInStockOnlyChange(e.target.checked)}
            className="h-4 w-4 shrink-0 rounded accent-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] dark:accent-[#52B788]"
          />
        </label>
      </div>

      <p className="mt-6 border-t border-[#E6E2D8] pt-4 text-xs leading-relaxed text-[#6B726B] dark:border-[#28322B] dark:text-[#8E988E]">
        {t.marketplace.priceNote}
      </p>
    </aside>
  );
}
