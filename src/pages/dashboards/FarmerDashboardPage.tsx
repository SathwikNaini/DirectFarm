import { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  BadgeCheck,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { DeleteProductDialog } from '../../components/farmer/DeleteProductDialog';
import { FarmerOrdersSection } from '../../components/farmer/FarmerOrdersSection';
import { FarmerRfqsSection } from '../../components/farmer/FarmerRfqsSection';
import { ProductFormModal } from '../../components/farmer/ProductFormModal';
import { ProductStatusBadge } from '../../components/farmer/ProductStatusBadge';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { FARMER_DASHBOARD_PREVIEW } from '../../data/dashboards';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import {
  dashboardApi,
  extractApiError,
  farmerProductApi,
  orderApi,
} from '../../services/api';
import type { ApiOrderDTO, ApiProductDTO, OrderStatus, ProductStatus } from '../../types';

type FarmerTab = 'overview' | 'products' | 'orders' | 'rfqs' | 'earnings';

const STATUS_FILTER_OPTIONS: Array<{ value: ProductStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export function FarmerDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<FarmerTab>('overview');
  const [allListings, setAllListings] = useState<ApiProductDTO[]>([]);
  const [kpiSummary, setKpiSummary] = useState<{
    totalListings: number;
    activeListings: number;
    totalStockKg: number;
  } | null>(null);
  const [listings, setListings] = useState<ApiProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProductStatus | 'ALL'>('ALL');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingProduct, setEditingProduct] = useState<ApiProductDTO | null>(null);

  const [archivingProduct, setArchivingProduct] = useState<ApiProductDTO | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  // Live order KPI summary
  const [totalOrdersCount, setTotalOrdersCount] = useState<number | null>(null);
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number | null>(null);
  const [orderKpiError, setOrderKpiError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadOrderSummary = useCallback(async () => {
    try {
      const [allRes, pendingRes] = await Promise.all([
        orderApi.listFarmer({ page: 1, limit: 1 }),
        orderApi.listFarmer({ status: 'PENDING', page: 1, limit: 1 }),
      ]);
      setTotalOrdersCount(allRes.pagination.total);
      setPendingOrdersCount(pendingRes.pagination.total);
      setOrderKpiError(null);
    } catch (err) {
      setOrderKpiError(extractApiError(err).message);
    }
  }, []);

  const loadDashboardSummary = useCallback(async () => {
    try {
      const data = await dashboardApi.getFarmerDashboard();
      setAllListings(data.listings);
      if (data.summary) {
        setKpiSummary({
          totalListings: data.summary.totalListings,
          activeListings: data.summary.activeListings,
          totalStockKg: Number(data.summary.totalStockKg || 0),
        });
      }
      setError(null);
    } catch (err) {
      setError(extractApiError(err).message);
    }
  }, []);

  const loadFarmerProducts = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) {
        setProductsLoading(true);
      }
      try {
        const res = await farmerProductApi.listMine({
          q: debouncedSearch || undefined,
          status: statusFilter,
          limit: 50,
        });
        setListings(res.items);
        setError(null);
      } catch (err) {
        setError(extractApiError(err).message);
      } finally {
        if (!opts?.silent) {
          setProductsLoading(false);
        }
      }
    },
    [debouncedSearch, statusFilter]
  );

  // Initial dashboard summary & order KPI load (runs once on mount)
  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      await Promise.all([loadDashboardSummary(), loadOrderSummary()]);
      if (active) setLoading(false);
    }
    void init();
    return () => {
      active = false;
    };
  }, [loadDashboardSummary, loadOrderSummary]);

  // Product list responds independently to search & status filter changes;
  // skips duplicate unfiltered fetch on initial mount when dashboard summary is loading.
  useEffect(() => {
    if (debouncedSearch === '' && statusFilter === 'ALL') {
      if (allListings.length > 0 && listings.length === 0) {
        setListings(allListings);
      }
      return;
    }
    void loadFarmerProducts();
  }, [debouncedSearch, statusFilter, loadFarmerProducts, allListings, listings.length]);

  const handleOrderMutated = useCallback(
    async (updatedOrder: ApiOrderDTO, _previousStatus: OrderStatus) => {
      await loadOrderSummary();
      // Backend restores stock when an order is REJECTED
      if (updatedOrder.status === 'REJECTED') {
        await Promise.all([loadDashboardSummary(), loadFarmerProducts()]);
      }
    },
    [loadOrderSummary, loadDashboardSummary, loadFarmerProducts]
  );

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingProduct(null);
    setSuccessMessage(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: ApiProductDTO) => {
    setFormMode('edit');
    setEditingProduct(item);
    setSuccessMessage(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const handleProductSaved = async (_product: ApiProductDTO, message: string) => {
    handleCloseForm();
    setSuccessMessage(message);
    await Promise.all([loadDashboardSummary(), loadFarmerProducts()]);
  };

  const handleStatusChange = async (product: ApiProductDTO, nextStatus: ProductStatus) => {
    if (nextStatus === product.status) return;
    setUpdatingStatusId(product.id);
    setError(null);
    setSuccessMessage(null);
    try {
      await farmerProductApi.updateStatus(product.id, { status: nextStatus });
      setSuccessMessage(`"${product.productName}" status updated to ${nextStatus.replaceAll('_', ' ')}.`);
      await Promise.all([loadDashboardSummary(), loadFarmerProducts()]);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archivingProduct) return;
    setIsArchiving(true);
    setArchiveError(null);
    try {
      const archived = await farmerProductApi.archive(archivingProduct.id);
      setArchivingProduct(null);
      setSuccessMessage(`"${archived.productName}" has been archived and removed from the public marketplace.`);
      await Promise.all([loadDashboardSummary(), loadFarmerProducts()]);
    } catch (err) {
      setArchiveError(extractApiError(err).message);
    } finally {
      setIsArchiving(false);
    }
  };

  const profile = user?.farmerProfile;
  const totalListingsCount = kpiSummary?.totalListings ?? allListings.length;
  const activeCount =
    kpiSummary?.activeListings ??
    allListings.filter((item) => item.status === 'ACTIVE').length;
  const totalKg =
    kpiSummary?.totalStockKg ??
    allListings
      .filter((item) => item.status !== 'ARCHIVED')
      .reduce((sum, item) => sum + Number(item.availableQuantityKg || 0), 0);
  const hasFilters = Boolean(searchQuery.trim()) || statusFilter !== 'ALL';

  return (
    <DashboardLayout
      role="FARMER"
      title="Farmer Dashboard"
      subtitle={
        profile
          ? `${profile.farmName} · ${profile.village}, ${profile.district}, ${profile.state}`
          : user?.fullName || 'Telangana Farmer Account'
      }
    >
      {/* Verified Profile Summary */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6E2D8] bg-white px-5 py-4 dark:border-[#28322B] dark:bg-[#181E1A]">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {user?.fullName}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verification: {profile?.verificationStatus || 'PENDING'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {profile && (
            <p className="text-xs text-[#545B54] dark:text-[#A8B0A8]">
              Farm Size:{' '}
              <span className="font-mono tabular-nums">{profile.farmSize} acres</span>
            </p>
          )}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Product
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#B7E4C7] bg-[#F3F8F5] px-4 py-3 text-xs font-medium text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {successMessage}
          </span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="rounded p-0.5 hover:bg-[#1B4332]/10 dark:hover:bg-[#74C69D]/10"
            aria-label="Dismiss success message"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Live MySQL KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]">
          <p className="text-xs font-medium text-[#6B726B] dark:text-[#8E988E]">Active MySQL Lots</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
            {loading ? '—' : activeCount}
          </p>
          <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {loading ? 'Syncing listings' : `${totalListingsCount} total listings`}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]">
          <p className="text-xs font-medium text-[#6B726B] dark:text-[#8E988E]">Total Stock</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
            {loading ? '—' : `${totalKg.toLocaleString('en-IN')} kg`}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
            {(totalKg / 100).toFixed(2)} quintals
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]">
          <p className="text-xs font-medium text-[#6B726B] dark:text-[#8E988E]">District Origin</p>
          <p className="mt-2 font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {profile?.district || 'Telangana'}
          </p>
          <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {profile?.village || 'Registered farm'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]">
          <p className="text-xs font-medium text-[#6B726B] dark:text-[#8E988E]">
            Incoming Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
            {loading && totalOrdersCount === null
              ? '—'
              : orderKpiError
                ? 'Error'
                : (totalOrdersCount ?? 0)}
          </p>
          <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {orderKpiError
              ? 'Unable to load order count'
              : `${pendingOrdersCount ?? 0} pending action`}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="mt-8 flex flex-wrap gap-1 border-b border-[#E6E2D8] pb-3 dark:border-[#28322B]">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'products', label: 'My Products & Stock' },
            {
              id: 'orders',
              label:
                pendingOrdersCount && pendingOrdersCount > 0
                  ? `Orders (${pendingOrdersCount} Pending)`
                  : totalOrdersCount
                    ? `Orders (${totalOrdersCount})`
                    : 'Orders',
            },
            { id: 'rfqs', label: 'RFQs & Quotations' },
            { id: 'earnings', label: 'Earnings (Phase 3 Preview)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                : 'text-[#545B54] hover:bg-[#F2EFE9] dark:text-[#A8B0A8] dark:hover:bg-[#181E1A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Products Table (Live MySQL Data + Management Controls) */}
      {(activeTab === 'overview' || activeTab === 'products') && (
        <section className="mt-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Your Database Harvest Listings
              </h2>
              <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                Create, edit, update availability status, or archive your listings.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B726B] dark:text-[#8E988E]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your listings..."
                  aria-label="Search your listings"
                  className="h-9 w-full rounded-lg border border-[#E6E2D8] bg-white pl-8 pr-3 text-xs text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as ProductStatus | 'ALL')
                }
                aria-label="Filter by product status"
                className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
              >
                {STATUS_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Product
              </button>
            </div>
          </div>

          {loading || productsLoading ? (
            <div
              className="mt-4 overflow-hidden rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
              aria-busy="true"
              aria-label="Loading your harvest listings"
            >
              <div className="border-b border-[#E6E2D8] bg-[#F2EFE9]/70 px-5 py-3 dark:border-[#28322B] dark:bg-[#141915]">
                <div className="h-3 w-48 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
              </div>
              <div className="divide-y divide-[#F0ECE3] dark:divide-[#242D27]">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 animate-pulse rounded-lg bg-[#EFECE3] dark:bg-[#242D27]" />
                      <div className="space-y-2">
                        <div className="h-3.5 w-40 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                        <div className="h-2.5 w-28 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="h-3 w-16 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                      <div className="h-3 w-20 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                      <div className="h-6 w-20 animate-pulse rounded-full bg-[#EFECE3] dark:bg-[#242D27]" />
                      <div className="h-8 w-28 animate-pulse rounded-lg bg-[#EFECE3] dark:bg-[#242D27]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : listings.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5CFC2] bg-white px-6 py-10 text-center dark:border-[#344038] dark:bg-[#181E1A]">
              <h3 className="font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {hasFilters
                  ? 'No matching listings found'
                  : 'No harvest listings yet'}
              </h3>
              <p className="mt-1.5 max-w-md text-xs text-[#545B54] dark:text-[#A8B0A8]">
                {hasFilters
                  ? 'Try clearing your search or selecting a different status filter.'
                  : 'Start selling directly to customers and bulk buyers by publishing your first harvest listing.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('ALL');
                    }}
                    className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-4 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]"
                  >
                    Clear Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Your First Product
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#E6E2D8] bg-[#F2EFE9]/70 text-xs font-semibold text-[#545B54] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#A8B0A8]">
                  <tr>
                    <th className="px-5 py-3">Crop</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Price / kg</th>
                    <th className="px-4 py-3 text-right">Available (kg / quintals)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE3] dark:divide-[#242D27]">
                  {listings.map((item) => {
                    const thumbUrl = item.images[0]?.imageUrl;
                    const isUpdatingThis = updatingStatusId === item.id;
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#FAF9F6]/70 dark:hover:bg-[#1D241F]/60"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E6E2D8] bg-[#EFECE3] dark:border-[#28322B] dark:bg-[#1E2620]">
                              <SafeImage
                                src={thumbUrl}
                                alt={item.productName}
                                title={item.productName.slice(0, 1)}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                                {item.productName}
                              </p>
                              <p className="truncate text-xs text-[#6B726B] dark:text-[#8E988E]">
                                {item.cropVariety} · {item.qualityGrade}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[#545B54] dark:text-[#A8B0A8]">
                          {item.category.name}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                          ₹{item.pricePerKg}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                          {item.availableQuantityKg} kg ({item.availableQuantityQuintals} q)
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col items-start gap-1.5">
                            <ProductStatusBadge status={item.status} />
                            <select
                              value={item.status}
                              disabled={isUpdatingThis}
                              onChange={(e) =>
                                void handleStatusChange(
                                  item,
                                  e.target.value as ProductStatus
                                )
                              }
                              aria-label={`Change status for ${item.productName}`}
                              className="h-7 rounded-md border border-[#E6E2D8] bg-[#FAF9F6] px-2 text-[11px] font-medium text-[#3C423C] focus:border-[#1B4332] focus:outline-none disabled:opacity-50 dark:border-[#28322B] dark:bg-[#141915] dark:text-[#C4CCC4]"
                            >
                              <option value="ACTIVE">Set Active</option>
                              <option value="DRAFT">Set Draft</option>
                              <option value="OUT_OF_STOCK">Set Out of Stock</option>
                              <option value="ARCHIVED">Set Archived</option>
                            </select>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-2.5 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            {item.status !== 'ARCHIVED' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setArchiveError(null);
                                  setArchivingProduct(item);
                                }}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2B8B8] bg-[#FAF0F0] px-2.5 text-xs font-semibold text-[#8B2E2E] hover:bg-[#F4DFDF] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F] dark:hover:bg-[#382121]"
                              >
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                Archive
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Live Incoming Orders */}
      {activeTab === 'overview' && (
        <FarmerOrdersSection
          compact
          onViewAll={() => setActiveTab('orders')}
          onOrderMutated={handleOrderMutated}
        />
      )}
      {activeTab === 'orders' && (
        <FarmerOrdersSection onOrderMutated={handleOrderMutated} />
      )}

      {/* Live Business RFQs & My Quotations */}
      {activeTab === 'rfqs' && <FarmerRfqsSection />}

      {/* Earnings Preview */}
      {activeTab === 'earnings' && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            Earnings Summary (Illustrative Preview — Phase 3 Pending)
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FARMER_DASHBOARD_PREVIEW.earningsBreakdown.map((item) => (
              <div
                key={item.month}
                className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
              >
                <p className="text-xs text-[#6B726B] dark:text-[#8E988E]">{item.month}</p>
                <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                  {item.directOrders} illustrative orders
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product Create / Edit Modal */}
      <ProductFormModal
        isOpen={isFormOpen}
        mode={formMode}
        product={editingProduct}
        onClose={handleCloseForm}
        onSaved={handleProductSaved}
      />

      {/* Archive Confirmation Dialog */}
      <DeleteProductDialog
        product={archivingProduct}
        isArchiving={isArchiving}
        error={archiveError}
        onCancel={() => {
          if (!isArchiving) {
            setArchiveError(null);
            setArchivingProduct(null);
          }
        }}
        onConfirm={handleConfirmArchive}
      />
    </DashboardLayout>
  );
}
