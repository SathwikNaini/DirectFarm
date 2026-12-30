import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Info, SlidersHorizontal, X } from 'lucide-react';
import { FilterSidebar } from '../components/FilterSidebar';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES, TELANGANA_DISTRICTS } from '../data/categories';
import { SAMPLE_PRODUCTS } from '../data/products';
import { MAX_PRICE_FILTER, useProductFilters } from '../hooks/useProductFilters';
import { catalogApi, mapApiProductToProduct } from '../services/api';
import type { ApiPagination, Product, ProductCategory, SortOption, TelanganaDistrict } from '../types';

export function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [maxPriceTouched, setMaxPriceTouched] = useState(false);
  const [apiProducts, setApiProducts] = useState<Product[] | null>(null);
  const [pagination, setPagination] = useState<ApiPagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [usingFallbackCatalog, setUsingFallbackCatalog] = useState(false);

  const { t } = useLanguage();

  const initialCategoryParam = searchParams.get('category');
  const validCategory = CATEGORIES.some((c) => c.id === initialCategoryParam)
    ? (initialCategoryParam as ProductCategory)
    : 'All';

  const initialDistrictParam = searchParams.get('district');
  const validDistrict = TELANGANA_DISTRICTS.includes(
    initialDistrictParam as TelanganaDistrict
  )
    ? (initialDistrictParam as TelanganaDistrict)
    : 'All';

  const {
    filters,
    filteredProducts: fallbackFilteredProducts,
    activeFilterCount,
    setSearch,
    setCategory,
    setDistrict,
    setPriceRange,
    setInStockOnly,
    setSortBy,
    resetFilters,
  } = useProductFilters(SAMPLE_PRODUCTS, {
    category: validCategory,
    district: validDistrict,
  });

  useEffect(() => {
    if (validCategory !== filters.category && initialCategoryParam) {
      setCategory(validCategory);
    }
    if (validDistrict !== filters.district && initialDistrictParam) {
      setDistrict(validDistrict);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategoryParam, initialDistrictParam]);

  useEffect(() => {
    setPage(1);
  }, [
    filters.search,
    filters.category,
    filters.district,
    filters.minPrice,
    filters.maxPrice,
    filters.inStockOnly,
    filters.sortBy,
  ]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const shouldSendMaxPrice = maxPriceTouched || filters.maxPrice < MAX_PRICE_FILTER;
        const result = await catalogApi.getProducts({
          q: filters.search || undefined,
          category: filters.category !== 'All' ? filters.category : undefined,
          district: filters.district !== 'All' ? filters.district : undefined,
          minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
          maxPrice: shouldSendMaxPrice ? filters.maxPrice : undefined,
          inStockOnly: filters.inStockOnly || undefined,
          sort: filters.sortBy,
          page,
          limit: 9,
        });

        if (!active) return;
        setApiProducts(result.items.map(mapApiProductToProduct));
        setPagination(result.pagination);
        setUsingFallbackCatalog(false);
      } catch {
        if (!active) return;
        setApiProducts(null);
        setPagination(null);
        setUsingFallbackCatalog(true);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [filters, page, maxPriceTouched]);

  const displayedProducts = usingFallbackCatalog
    ? fallbackFilteredProducts
    : (apiProducts ?? []);

  const totalCount = usingFallbackCatalog
    ? fallbackFilteredProducts.length
    : (pagination?.total ?? displayedProducts.length);

  const handleCategoryChange = (next: ProductCategory | 'All') => {
    setCategory(next);
    const params = new URLSearchParams(searchParams);
    if (next === 'All') params.delete('category');
    else params.set('category', next);
    setSearchParams(params, { replace: true });
  };

  const handleDistrictChange = (next: TelanganaDistrict | 'All') => {
    setDistrict(next);
    const params = new URLSearchParams(searchParams);
    if (next === 'All') params.delete('district');
    else params.set('district', next);
    setSearchParams(params, { replace: true });
  };

  const handlePriceRangeChange = (min: number, max: number) => {
    setMaxPriceTouched(true);
    setPriceRange(min, max);
  };

  const handleReset = () => {
    resetFilters();
    setMaxPriceTouched(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#E6E2D8] pb-8 dark:border-[#28322B]">
        <p className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
          {usingFallbackCatalog
            ? t.common.demoDataNotice
            : t.marketplace.liveEyebrow}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
              {t.marketplace.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
              {t.marketplace.description}
            </p>
          </div>
          <p className="text-xs tabular-nums text-[#6B726B] dark:text-[#8E988E]">
            {loading
              ? t.marketplace.loadingHarvests
              : t.marketplace.showingCount
                  .replace('{shown}', String(displayedProducts.length))
                  .replace('{total}', String(totalCount))}
          </p>
        </div>

        {usingFallbackCatalog && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E6E2D8] bg-[#F2EFE9] px-4 py-3 text-xs text-[#3A403A] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#CBD3CB]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D]" />
            <p>{t.marketplace.fallbackNotice}</p>
          </div>
        )}

        {/* Search & Sort Controls */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SearchBar
              value={filters.search}
              onChange={setSearch}
              placeholder={t.common.searchPlaceholder}
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E6E2D8] bg-white px-4 text-sm font-medium text-[#1A1D1A] lg:hidden dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>
                {t.marketplace.filtersButton}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </button>

            <label htmlFor="sort-products" className="sr-only">
              {t.marketplace.sortNewest}
            </label>
            <select
              id="sort-products"
              name="sort"
              value={filters.sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 rounded-lg border border-[#E6E2D8] bg-white pl-3.5 pr-8 text-sm font-medium text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
            >
              <option value="newest">{t.marketplace.sortNewest}</option>
              <option value="price-asc">{t.marketplace.sortPriceAsc}</option>
              <option value="price-desc">{t.marketplace.sortPriceDesc}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24">
            <FilterSidebar
              filters={filters}
              activeFilterCount={activeFilterCount}
              onCategoryChange={handleCategoryChange}
              onDistrictChange={handleDistrictChange}
              onPriceRangeChange={handlePriceRangeChange}
              onInStockOnlyChange={setInStockOnly}
              onReset={handleReset}
            />
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {t.marketplace.filterOptions}
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#545B54] dark:text-[#A8B0A8]"
              >
                <X className="h-4 w-4" />
                {t.marketplace.close}
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              activeFilterCount={activeFilterCount}
              onCategoryChange={(cat) => {
                handleCategoryChange(cat);
                setMobileFiltersOpen(false);
              }}
              onDistrictChange={handleDistrictChange}
              onPriceRangeChange={handlePriceRangeChange}
              onInStockOnlyChange={setInStockOnly}
              onReset={handleReset}
            />
          </div>
        )}

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
              aria-busy="true"
              aria-label={t.marketplace.loadingHarvests}
            >
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-[#E6E2D8]/80 dark:bg-[#242D27]" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="h-3 w-28 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                    <div className="mt-2.5 h-5 w-3/4 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                    <div className="mt-2.5 h-3 w-1/2 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                    <div className="mt-2.5 h-3 w-2/3 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                    <div className="mt-5 flex items-center justify-between border-t border-[#F0ECE3] pt-4 dark:border-[#242D27]">
                      <div className="h-6 w-20 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                      <div className="h-10 w-28 animate-pulse rounded-lg bg-[#E6E2D8] dark:bg-[#28322B]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="rounded-xl border border-[#E6E2D8] bg-white px-6 py-16 text-center dark:border-[#28322B] dark:bg-[#181E1A]">
              <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {t.marketplace.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#545B54] dark:text-[#A8B0A8]">
                {t.marketplace.emptyDescription}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#1B4332] px-5 text-sm font-medium text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
              >
                {t.marketplace.resetAllFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {!usingFallbackCatalog && pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-6 dark:border-[#28322B]">
                  <p className="text-xs tabular-nums text-[#6B726B] dark:text-[#8E988E]">
                    {t.marketplace.pageSummary
                      .replace('{page}', String(pagination.page))
                      .replace('{totalPages}', String(pagination.totalPages))
                      .replace('{total}', String(pagination.total))}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      {t.marketplace.previous}
                    </button>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
                    >
                      {t.marketplace.next}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
