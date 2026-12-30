import { useMemo, useState } from 'react';
import type {
  Product,
  ProductCategory,
  ProductFilterState,
  SortOption,
  TelanganaDistrict,
} from '../types';

export const MIN_PRICE_FILTER = 0;
export const MAX_PRICE_FILTER = 500;

export const DEFAULT_FILTERS: ProductFilterState = {
  search: '',
  category: 'All',
  district: 'All',
  minPrice: MIN_PRICE_FILTER,
  maxPrice: MAX_PRICE_FILTER,
  inStockOnly: false,
  sortBy: 'newest',
};

export function useProductFilters(
  products: Product[],
  initialOverrides?: Partial<ProductFilterState>
) {
  const [filters, setFilters] = useState<ProductFilterState>({
    ...DEFAULT_FILTERS,
    ...initialOverrides,
  });

  const setSearch = (search: string) => setFilters((prev) => ({ ...prev, search }));
  const setCategory = (category: ProductCategory | 'All') =>
    setFilters((prev) => ({ ...prev, category }));
  const setDistrict = (district: TelanganaDistrict | 'All') =>
    setFilters((prev) => ({ ...prev, district }));
  const setPriceRange = (minPrice: number, maxPrice: number) =>
    setFilters((prev) => ({ ...prev, minPrice, maxPrice }));
  const setInStockOnly = (inStockOnly: boolean) =>
    setFilters((prev) => ({ ...prev, inStockOnly }));
  const setSortBy = (sortBy: SortOption) => setFilters((prev) => ({ ...prev, sortBy }));
  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const filteredProducts = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matching = products.filter((product) => {
      if (filters.category !== 'All' && product.category !== filters.category) {
        return false;
      }
      if (filters.district !== 'All' && product.district !== filters.district) {
        return false;
      }
      if (
        product.pricePerUnit < filters.minPrice ||
        product.pricePerUnit > filters.maxPrice
      ) {
        return false;
      }
      if (filters.inStockOnly && product.availableQuantity <= 0) {
        return false;
      }
      if (query) {
        const haystack = [
          product.name,
          product.teluguName,
          product.category,
          product.farmerName,
          product.district,
          product.village,
          product.description,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    return [...matching].sort((a, b) => {
      if (filters.sortBy === 'price-asc') return a.pricePerUnit - b.pricePerUnit;
      if (filters.sortBy === 'price-desc') return b.pricePerUnit - a.pricePerUnit;
      return new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime();
    });
  }, [products, filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.category !== 'All') count += 1;
    if (filters.district !== 'All') count += 1;
    if (filters.minPrice > DEFAULT_FILTERS.minPrice || filters.maxPrice < DEFAULT_FILTERS.maxPrice) {
      count += 1;
    }
    if (filters.inStockOnly) count += 1;
    return count;
  }, [filters]);

  return {
    filters,
    filteredProducts,
    activeFilterCount,
    setSearch,
    setCategory,
    setDistrict,
    setPriceRange,
    setInStockOnly,
    setSortBy,
    resetFilters,
  };
}
