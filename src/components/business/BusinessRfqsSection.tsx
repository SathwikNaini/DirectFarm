import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import {
  addressApi,
  catalogApi,
  extractApiError,
  rfqApi,
} from '../../services/api';
import type {
  ApiAddressDTO,
  ApiCategoryDTO,
  ApiOrderDTO,
  ApiPagination,
  ApiRfqDetailDTO,
  ApiRfqQuotationDTO,
  ApiRfqSummaryDTO,
  RfqStatus,
} from '../../types';
import { formatInr, formatOrderDate, formatQuantityKg } from '../../utils/format';
import { QuotationStatusBadge } from '../rfq/QuotationStatusBadge';
import { RfqStatusBadge } from '../rfq/RfqStatusBadge';

interface BusinessRfqsSectionProps {
  onOrderCreated?: (order: ApiOrderDTO) => Promise<void> | void;
  onRfqCountChange?: (total: number) => void;
}

const STATUS_FILTERS: Array<{ value: RfqStatus | 'ALL'; en: string; te: string }> = [
  { value: 'ALL', en: 'All RFQs', te: 'అన్ని RFQలు' },
  { value: 'OPEN', en: 'Open', te: 'తెరిచి ఉన్నవి' },
  { value: 'QUOTED', en: 'Quoted', te: 'కొటేషన్లు వచ్చినవి' },
  { value: 'ACCEPTED', en: 'Accepted', te: 'ఆమోదించినవి' },
  { value: 'CLOSED', en: 'Closed', te: 'మూసివేసినవి' },
  { value: 'CANCELLED', en: 'Cancelled', te: 'రద్దు చేసినవి' },
];

export function BusinessRfqsSection({
  onOrderCreated,
  onRfqCountChange,
}: BusinessRfqsSectionProps) {
  const { language } = useLanguage();
  const isTe = language === 'te';

  const [rfqs, setRfqs] = useState<ApiRfqSummaryDTO[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<RfqStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Categories for Create RFQ modal
  const [categories, setCategories] = useState<ApiCategoryDTO[]>([]);

  // Create RFQ modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [commodityName, setCommodityName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [requiredQuantityKg, setRequiredQuantityKg] = useState('');
  const [targetPricePerKg, setTargetPricePerKg] = useState('');
  const [preferredDistrict, setPreferredDistrict] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);
  const createModalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(showCreateModal, createModalRef);

  // RFQ detail & quotation comparison modal
  const [selectedRfq, setSelectedRfq] = useState<ApiRfqDetailDTO | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Cancel RFQ confirmation dialog
  const [cancellingRfq, setCancellingRfq] = useState<ApiRfqSummaryDTO | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const cancelDialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(cancellingRfq), cancelDialogRef);

  // Accept Quotation modal (with optional delivery address for atomic order creation)
  const [acceptingQuote, setAcceptingQuote] = useState<ApiRfqQuotationDTO | null>(null);
  const [addresses, setAddresses] = useState<ApiAddressDTO[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [acceptNote, setAcceptNote] = useState('');
  const [isAccepting, setIsAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const acceptDialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(acceptingQuote), acceptDialogRef);

  // Reject Quotation confirmation dialog
  const [rejectingQuote, setRejectingQuote] = useState<ApiRfqQuotationDTO | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);
  const rejectDialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(rejectingQuote), rejectDialogRef);

  const loadRfqs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await rfqApi.listMine({
        status: statusFilter,
        page,
        limit: 10,
      });
      setRfqs(res.items);
      setPagination(res.pagination);
      if (statusFilter === 'ALL') {
        onRfqCountChange?.(res.pagination.total);
      }
      setError(null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, onRfqCountChange]);

  useEffect(() => {
    void loadRfqs();
  }, [loadRfqs]);

  useEffect(() => {
    let active = true;
    catalogApi
      .getCategories()
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {
        // Non-fatal: user can still submit commodity name
      });
    return () => {
      active = false;
    };
  }, []);

  const openRfqDetail = async (rfqId: string) => {
    setDetailLoading(true);
    setDetailError(null);
    try {
      const detail = await rfqApi.getById(rfqId);
      setSelectedRfq(detail);
    } catch (err) {
      setDetailError(extractApiError(err).message);
    } finally {
      setDetailLoading(false);
    }
  };

  const resetCreateForm = () => {
    setCommodityName('');
    setCategoryId('');
    setRequiredQuantityKg('');
    setTargetPricePerKg('');
    setPreferredDistrict('');
    setDeliveryDistrict('');
    setExpectedDeliveryDate('');
    setNotes('');
    setCreateErrors({});
  };

  const handleCreateRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;

    const errs: Record<string, string> = {};
    if (commodityName.trim().length < 2) {
      errs.commodityName = isTe
        ? 'కనీసం 2 అక్షరాల పంట పేరు అవసరం.'
        : 'Commodity name must be at least 2 characters.';
    }
    const qty = Number(requiredQuantityKg);
    if (!requiredQuantityKg || !Number.isFinite(qty) || qty <= 0) {
      errs.requiredQuantityKg = isTe
        ? 'చెల్లుబాటు అయ్యే పరిమాణం (kg) నమోదు చేయండి.'
        : 'Enter a positive quantity in kilograms.';
    }
    if (targetPricePerKg.trim()) {
      const price = Number(targetPricePerKg);
      if (!Number.isFinite(price) || price <= 0) {
        errs.targetPricePerKg = isTe
          ? 'లక్ష్య ధర ధనాత్మక సంఖ్యగా ఉండాలి.'
          : 'Target price must be greater than zero.';
      }
    }
    if (deliveryDistrict.trim().length < 2) {
      errs.deliveryDistrict = isTe
        ? 'డెలివరీ జిల్లా అవసరం.'
        : 'Delivery district is required.';
    }

    setCreateErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      const created = await rfqApi.create({
        commodityName: commodityName.trim(),
        categoryId: categoryId || undefined,
        requiredQuantityKg: qty.toFixed(2),
        targetPricePerKg: targetPricePerKg.trim()
          ? Number(targetPricePerKg).toFixed(2)
          : undefined,
        preferredDistrict: preferredDistrict.trim() || undefined,
        deliveryDistrict: deliveryDistrict.trim(),
        expectedDeliveryDate: expectedDeliveryDate || undefined,
        notes: notes.trim() || undefined,
      });
      setShowCreateModal(false);
      resetCreateForm();
      setSuccessMessage(
        isTe
          ? `RFQ "${created.commodityName}" విజయవంతంగా సృష్టించబడింది.`
          : `RFQ "${created.commodityName}" created and opened for farmer quotations.`
      );
      setStatusFilter('ALL');
      setPage(1);
      await loadRfqs();
    } catch (err) {
      const parsed = extractApiError(err);
      setCreateErrors({
        form: parsed.message,
        ...parsed.fieldErrors,
      });
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingRfq || isCancelling) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      const updated = await rfqApi.cancel(cancellingRfq.id);
      setCancellingRfq(null);
      if (selectedRfq?.id === updated.id) {
        setSelectedRfq((prev) => (prev ? { ...prev, status: updated.status } : null));
      }
      setSuccessMessage(
        isTe
          ? `RFQ "${updated.commodityName}" రద్దు చేయబడింది.`
          : `RFQ "${updated.commodityName}" has been cancelled.`
      );
      await loadRfqs();
    } catch (err) {
      setCancelError(extractApiError(err).message);
    } finally {
      setIsCancelling(false);
    }
  };

  const openAcceptModal = async (quote: ApiRfqQuotationDTO) => {
    setAcceptingQuote(quote);
    setAcceptError(null);
    setAcceptNote('');
    setSelectedAddressId('');
    if (selectedRfq?.product?.id) {
      setLoadingAddresses(true);
      try {
        const list = await addressApi.list();
        setAddresses(list);
        if (list.length > 0) setSelectedAddressId(list[0].id);
      } catch {
        setAddresses([]);
      } finally {
        setLoadingAddresses(false);
      }
    } else {
      setAddresses([]);
    }
  };

  const handleConfirmAccept = async () => {
    if (!selectedRfq || !acceptingQuote || isAccepting) return;
    setIsAccepting(true);
    setAcceptError(null);
    try {
      const payload =
        selectedRfq.product?.id && selectedAddressId
          ? {
              addressId: selectedAddressId,
              productId: selectedRfq.product.id,
              customerNote: acceptNote.trim() || undefined,
            }
          : undefined;
      const result = await rfqApi.acceptQuotation(
        selectedRfq.id,
        acceptingQuote.id,
        payload
      );
      setSelectedRfq(result.rfq);
      setAcceptingQuote(null);
      if (result.order) {
        setSuccessMessage(
          isTe
            ? `కొటేషన్ ఆమోదించబడింది మరియు ఆర్డర్ ${result.order.orderNumber} సృష్టించబడింది.`
            : `Quotation accepted and wholesale order ${result.order.orderNumber} created.`
        );
        await onOrderCreated?.(result.order);
      } else {
        setSuccessMessage(
          isTe
            ? 'కొటేషన్ ఆమోదించబడింది.'
            : 'Quotation accepted. Competing quotations were marked rejected.'
        );
      }
      await loadRfqs();
    } catch (err) {
      setAcceptError(extractApiError(err).message);
    } finally {
      setIsAccepting(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!selectedRfq || !rejectingQuote || isRejecting) return;
    setIsRejecting(true);
    setRejectError(null);
    try {
      const updated = await rfqApi.rejectQuotation(selectedRfq.id, rejectingQuote.id);
      setSelectedRfq(updated);
      setRejectingQuote(null);
      setSuccessMessage(
        isTe ? 'కొటేషన్ తిరస్కరించబడింది.' : 'Quotation has been rejected.'
      );
      await loadRfqs();
    } catch (err) {
      setRejectError(extractApiError(err).message);
    } finally {
      setIsRejecting(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]';
  const labelClass = 'block text-xs font-semibold text-[#3C423C] dark:text-[#C4CCC4]';

  return (
    <section className="mt-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {isTe ? 'బల్క్ RFQ నిర్వహణ' : 'Bulk Purchase Requests (RFQs)'}
          </h2>
          <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {isTe
              ? 'మీ వ్యాపారానికి కావలసిన పంటల కోసం RFQలను సృష్టించండి మరియు రైతుల కొటేషన్లను పోల్చండి.'
              : 'Request bulk quantities directly from Telangana farmers and compare submitted quotations.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as RfqStatus | 'ALL');
              setPage(1);
            }}
            aria-label={isTe ? 'RFQ స్థితి ఫిల్టర్' : 'Filter RFQs by status'}
            className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isTe ? opt.te : opt.en}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void loadRfqs()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] disabled:opacity-50 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            {isTe ? 'రిఫ్రెష్' : 'Refresh'}
          </button>

          <button
            type="button"
            onClick={() => {
              resetCreateForm();
              setShowCreateModal(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isTe ? 'కొత్త RFQ సృష్టించండి' : 'Create RFQ'}
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#B7E4C7] bg-[#F3F8F5] px-4 py-3 text-xs font-medium text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {successMessage}
          </span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 hover:bg-[#1B4332]/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadRfqs()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 text-xs font-semibold text-red-800 hover:bg-red-100"
          >
            {isTe ? 'మళ్లీ ప్రయత్నించండి' : 'Retry'}
          </button>
        </div>
      )}

      {/* RFQ List */}
      {loading ? (
        <div className="mt-4 space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
            />
          ))}
        </div>
      ) : rfqs.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5CFC2] bg-white px-6 py-12 text-center dark:border-[#344038] dark:bg-[#181E1A]">
          <FileText className="h-8 w-8 text-[#1B4332] opacity-75 dark:text-[#74C69D]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {isTe ? 'ఇంకా RFQలు లేవు' : 'No RFQs found'}
          </h3>
          <p className="mt-1 max-w-md text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {isTe
              ? 'రైతుల నుండి కొటేషన్లు పొందడానికి మీ మొదటి బల్క్ RFQను సృష్టించండి.'
              : 'Create your first bulk request to receive competitive farm-gate quotations.'}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {rfqs.map((rfq) => (
            <article
              key={rfq.id}
              className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                      {rfq.commodityName}
                    </h3>
                    <RfqStatusBadge status={rfq.status} />
                  </div>
                  <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                    {rfq.category ? `${rfq.category.name} · ` : ''}
                    <span className="font-mono font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                      {formatQuantityKg(rfq.requiredQuantityKg)}
                    </span>
                    {rfq.targetPricePerKg
                      ? ` · ${isTe ? 'లక్ష్యం' : 'Target'}: ${formatInr(rfq.targetPricePerKg)}/kg`
                      : ''}
                    {` · ${isTe ? 'డెలివరీ' : 'Deliver to'}: ${rfq.deliveryDistrict}`}
                    {rfq.expectedDeliveryDate
                      ? ` · ${formatOrderDate(rfq.expectedDeliveryDate)}`
                      : ''}
                  </p>
                  <p className="mt-1 text-xs text-[#6B726B] dark:text-[#8E988E]">
                    {isTe ? 'కొటేషన్లు' : 'Quotations'}:{' '}
                    <strong className="font-mono text-[#1B4332] dark:text-[#74C69D]">
                      {rfq.quotationCount}
                    </strong>{' '}
                    · {isTe ? 'సృష్టించబడింది' : 'Created'}: {formatOrderDate(rfq.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void openRfqDetail(rfq.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {isTe ? 'వివరాలు & కొటేషన్లు' : 'View & Quotations'}
                  </button>
                  {(rfq.status === 'OPEN' || rfq.status === 'QUOTED') && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelError(null);
                        setCancellingRfq(rfq);
                      }}
                      className="inline-flex h-8 items-center rounded-lg border border-[#E2B8B8] bg-[#FAF0F0] px-3 text-xs font-semibold text-[#8B2E2E] hover:bg-[#F4DFDF] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]"
                    >
                      {isTe ? 'రద్దు చేయి' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
          <p className="text-xs tabular-nums text-[#6B726B] dark:text-[#8E988E]">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total})
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {isTe ? 'మునుపటి' : 'Previous'}
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-medium disabled:opacity-40 dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              {isTe ? 'తదుపరి' : 'Next'}
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Selected RFQ Detail & Quotations Comparison Panel */}
      {(detailLoading || detailError || selectedRfq) && (
        <div className="mt-8 rounded-2xl border border-[#1B4332]/25 bg-white p-6 shadow-sm dark:border-[#40916C]/35 dark:bg-[#181E1A]">
          <div className="flex items-start justify-between gap-3 border-b border-[#E6E2D8] pb-4 dark:border-[#28322B]">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {selectedRfq
                  ? selectedRfq.commodityName
                  : isTe
                    ? 'RFQ వివరాలు'
                    : 'RFQ Details'}
              </h3>
              {selectedRfq && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                  <RfqStatusBadge status={selectedRfq.status} />
                  <span>{formatQuantityKg(selectedRfq.requiredQuantityKg)}</span>
                  <span>·</span>
                  <span>{selectedRfq.deliveryDistrict}</span>
                  {selectedRfq.notes && <span>· {selectedRfq.notes}</span>}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedRfq(null);
                setDetailError(null);
              }}
              aria-label="Close RFQ details"
              className="rounded-lg p-1.5 text-[#545B54] hover:bg-[#F2EFE9] dark:text-[#A8B0A8] dark:hover:bg-[#242D27]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {detailLoading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-[#545B54]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {isTe ? 'కొటేషన్లు లోడ్ అవుతున్నాయి...' : 'Loading quotations...'}
            </div>
          ) : detailError ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              {detailError}
            </div>
          ) : selectedRfq ? (
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#545B54] dark:text-[#A8B0A8]">
                {isTe
                  ? `అందిన రైతు కొటేషన్లు (${selectedRfq.quotations.length})`
                  : `Received Farmer Quotations (${selectedRfq.quotations.length})`}
              </h4>

              {selectedRfq.quotations.length === 0 ? (
                <p className="mt-3 text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {isTe
                    ? 'ఈ RFQ కోసం ఇంకా రైతుల కొటేషన్లు అందలేదు.'
                    : 'No farmers have submitted quotations for this RFQ yet.'}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {selectedRfq.quotations.map((quote) => {
                    const canAct =
                      quote.status === 'SUBMITTED' &&
                      (selectedRfq.status === 'OPEN' || selectedRfq.status === 'QUOTED');
                    return (
                      <div
                        key={quote.id}
                        className="flex flex-col justify-between gap-4 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 dark:border-[#28322B] dark:bg-[#141915] sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                              {quote.farmer.farmName || quote.farmer.fullName || 'DirectFarm Farmer'}
                            </span>
                            {quote.farmer.verified && (
                              <BadgeCheck
                                className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#74C69D]"
                                aria-label="Verified farmer"
                              />
                            )}
                            <QuotationStatusBadge status={quote.status} />
                          </div>
                          <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                            {[quote.farmer.village, quote.farmer.district, quote.farmer.state]
                              .filter(Boolean)
                              .join(', ')}
                            {quote.deliveryWindow ? ` · ${quote.deliveryWindow}` : ''}
                            {` · ${formatOrderDate(quote.createdAt)}`}
                          </p>
                          {quote.notes && (
                            <p className="mt-1 text-xs text-[#6B726B] dark:text-[#8E988E]">
                              {quote.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="font-mono text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                              {formatInr(quote.offeredPricePerKg)}/kg ×{' '}
                              {formatQuantityKg(quote.offeredQuantityKg)}
                            </p>
                            <p className="font-mono text-base font-semibold text-[#1B4332] dark:text-[#74C69D]">
                              {formatInr(quote.estimatedLineTotal)}
                            </p>
                          </div>

                          {canAct && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void openAcceptModal(quote)}
                                className="inline-flex h-8 items-center rounded-lg bg-[#1B4332] px-3 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
                              >
                                {isTe ? 'ఆమోదించు' : 'Accept'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectError(null);
                                  setRejectingQuote(quote);
                                }}
                                className="inline-flex h-8 items-center rounded-lg border border-[#E2B8B8] bg-[#FAF0F0] px-3 text-xs font-semibold text-[#8B2E2E] hover:bg-[#F4DFDF] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]"
                              >
                                {isTe ? 'తిరస్కరించు' : 'Reject'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Create RFQ Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-rfq-title"
        >
          <div
            ref={createModalRef}
            tabIndex={-1}
            className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
          >
            <div className="flex items-center justify-between border-b border-[#E6E2D8] px-6 py-4 dark:border-[#28322B]">
              <h2
                id="create-rfq-title"
                className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]"
              >
                {isTe ? 'కొత్త బల్క్ RFQ సృష్టించండి' : 'Create Bulk RFQ'}
              </h2>
              <button
                type="button"
                disabled={creating}
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#545B54] hover:bg-[#F2EFE9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleCreateRfq(e)}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
            >
              {createErrors.form && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  {createErrors.form}
                </div>
              )}

              <div>
                <label htmlFor="rfq-commodity" className={labelClass}>
                  {isTe ? 'పంట / ఉత్పత్తి పేరు *' : 'Commodity Name *'}
                </label>
                <input
                  id="rfq-commodity"
                  value={commodityName}
                  onChange={(e) => setCommodityName(e.target.value)}
                  placeholder="e.g., Sona Masoori Rice"
                  className={inputClass}
                />
                {createErrors.commodityName && (
                  <p className="mt-1 text-xs text-red-700">{createErrors.commodityName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rfq-category" className={labelClass}>
                    {isTe ? 'వర్గం' : 'Category'}
                  </label>
                  <select
                    id="rfq-category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">{isTe ? 'వర్గాన్ని ఎంచుకోండి' : 'Select category'}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rfq-qty" className={labelClass}>
                    {isTe ? 'అవసరమైన పరిమాణం (kg) *' : 'Required Quantity (kg) *'}
                  </label>
                  <input
                    id="rfq-qty"
                    type="number"
                    min="1"
                    step="0.01"
                    value={requiredQuantityKg}
                    onChange={(e) => setRequiredQuantityKg(e.target.value)}
                    placeholder="e.g., 500"
                    className={inputClass}
                  />
                  {createErrors.requiredQuantityKg && (
                    <p className="mt-1 text-xs text-red-700">
                      {createErrors.requiredQuantityKg}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rfq-target-price" className={labelClass}>
                    {isTe ? 'లక్ష్య ధర (₹/kg)' : 'Target Price (₹/kg, optional)'}
                  </label>
                  <input
                    id="rfq-target-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={targetPricePerKg}
                    onChange={(e) => setTargetPricePerKg(e.target.value)}
                    placeholder="e.g., 42.00"
                    className={inputClass}
                  />
                  {createErrors.targetPricePerKg && (
                    <p className="mt-1 text-xs text-red-700">{createErrors.targetPricePerKg}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="rfq-delivery-date" className={labelClass}>
                    {isTe ? 'ఆశించిన డెలివరీ తేదీ' : 'Expected Delivery Date'}
                  </label>
                  <input
                    id="rfq-delivery-date"
                    type="date"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rfq-pref-district" className={labelClass}>
                    {isTe ? 'ప్రాధాన్య జిల్లా' : 'Preferred Source District'}
                  </label>
                  <input
                    id="rfq-pref-district"
                    value={preferredDistrict}
                    onChange={(e) => setPreferredDistrict(e.target.value)}
                    placeholder="e.g., Nizamabad"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="rfq-deliv-district" className={labelClass}>
                    {isTe ? 'డెలివరీ జిల్లా *' : 'Delivery District *'}
                  </label>
                  <input
                    id="rfq-deliv-district"
                    value={deliveryDistrict}
                    onChange={(e) => setDeliveryDistrict(e.target.value)}
                    placeholder="e.g., Warangal"
                    className={inputClass}
                  />
                  {createErrors.deliveryDistrict && (
                    <p className="mt-1 text-xs text-red-700">{createErrors.deliveryDistrict}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="rfq-notes" className={labelClass}>
                  {isTe ? 'డెలివరీ & నాణ్యత గమనికలు' : 'Requirements & Notes'}
                </label>
                <textarea
                  id="rfq-notes"
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Moisture limits, packing preferences, etc."
                  className={inputClass}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setShowCreateModal(false)}
                  className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] px-4 text-xs font-semibold"
                >
                  {isTe ? 'రద్దు' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B4332] px-5 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  {isTe ? 'RFQ సమర్పించు' : 'Publish RFQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel RFQ Dialog */}
      {cancellingRfq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={cancelDialogRef}
            tabIndex={-1}
            className="w-full max-w-md rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
          >
            <h3 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {isTe ? 'RFQ రద్దు చేయాలా?' : 'Cancel RFQ?'}
            </h3>
            <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              {isTe
                ? `"${cancellingRfq.commodityName}" RFQను రద్దు చేస్తే రైతులు కొత్త కొటేషన్లు సమర్పించలేరు.`
                : `Cancelling "${cancellingRfq.commodityName}" will stop farmers from submitting new quotations.`}
            </p>
            {cancelError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {cancelError}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setCancellingRfq(null)}
                className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] px-4 text-xs font-semibold"
              >
                {isTe ? 'ఉంచు' : 'Keep RFQ'}
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => void handleConfirmCancel()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B2E2E] px-4 text-xs font-semibold text-white disabled:opacity-60"
              >
                {isCancelling && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {isTe ? 'రద్దు నిర్ధారించు' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accept Quotation Dialog */}
      {acceptingQuote && selectedRfq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={acceptDialogRef}
            tabIndex={-1}
            className="w-full max-w-lg rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
          >
            <h3 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {isTe ? 'కొటేషన్ ఆమోదించాలా?' : 'Accept Farmer Quotation?'}
            </h3>
            <p className="mt-2 text-xs text-[#545B54] dark:text-[#A8B0A8]">
              <strong>
                {acceptingQuote.farmer.farmName || acceptingQuote.farmer.fullName}
              </strong>{' '}
              — {formatInr(acceptingQuote.offeredPricePerKg)}/kg ×{' '}
              {formatQuantityKg(acceptingQuote.offeredQuantityKg)} ={' '}
              <strong className="font-mono text-[#1B4332] dark:text-[#74C69D]">
                {formatInr(acceptingQuote.estimatedLineTotal)}
              </strong>
              . Competing quotations will be automatically marked rejected.
            </p>

            {selectedRfq.product?.id ? (
              <div className="mt-4 space-y-3 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 dark:border-[#28322B] dark:bg-[#141915]">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  <MapPin className="h-3.5 w-3.5 text-[#1B4332]" aria-hidden="true" />
                  {isTe
                    ? 'ఆర్డర్ సృష్టి కోసం డెలివరీ చిరునామా'
                    : 'Delivery Address (to create wholesale order atomically)'}
                </p>
                {loadingAddresses ? (
                  <p className="text-xs text-[#545B54]">Loading saved addresses...</p>
                ) : addresses.length > 0 ? (
                  <>
                    <select
                      value={selectedAddressId}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">
                        {isTe
                          ? 'చిరునామా లేకుండా కొటేషన్ మాత్రమే ఆమోదించండి'
                          : 'Accept quotation only (no order yet)'}
                      </option>
                      {addresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.addressLine}, {addr.village}, {addr.district} ({addr.postalCode})
                        </option>
                      ))}
                    </select>
                    <input
                      value={acceptNote}
                      onChange={(e) => setAcceptNote(e.target.value)}
                      placeholder={
                        isTe
                          ? 'డెలివరీ గమనిక (ఐచ్ఛికం)'
                          : 'Optional dispatch note for the farmer'
                      }
                      className={inputClass}
                    />
                  </>
                ) : (
                  <p className="text-xs text-[#6B726B]">
                    {isTe
                      ? 'సేవ్ చేసిన చిరునామా లేదు. ముందుగా చెకౌట్‌లో చిరునామాను జోడించవచ్చు లేదా కొటేషన్ మాత్రమే ఆమోదించవచ్చు.'
                      : 'No saved delivery addresses found. This will accept the quotation without creating an order yet.'}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 rounded-lg border border-[#E9C46A] bg-[#FDF8EA] px-3 py-2 text-xs text-[#7A4F01]">
                {isTe
                  ? 'ఈ RFQకు నిర్దిష్ట ఉత్పత్తి లింక్ కాలేదు కాబట్టి, ఆటోమేటిక్ స్టాక్ తగ్గింపు/ఆర్డర్ సృష్టి జరగదు.'
                  : 'No specific product lot is linked to this RFQ, so accepting will mark the quotation ACCEPTED without auto-deducting inventory or creating an order.'}
              </p>
            )}

            {acceptError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {acceptError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isAccepting}
                onClick={() => setAcceptingQuote(null)}
                className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] px-4 text-xs font-semibold"
              >
                {isTe ? 'రద్దు' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isAccepting}
                onClick={() => void handleConfirmAccept()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219]"
              >
                {isAccepting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {selectedRfq.product?.id && selectedAddressId
                  ? isTe
                    ? 'ఆమోదించి ఆర్డర్ సృష్టించు'
                    : 'Accept & Create Order'
                  : isTe
                    ? 'ఆమోదం నిర్ధారించు'
                    : 'Confirm Accept'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Quotation Dialog */}
      {rejectingQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={rejectDialogRef}
            tabIndex={-1}
            className="w-full max-w-md rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
          >
            <h3 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {isTe ? 'కొటేషన్ తిరస్కరించాలా?' : 'Reject Quotation?'}
            </h3>
            <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              {isTe
                ? 'ఈ రైతు కొటేషన్‌ను తిరస్కరించాలని నిర్ధారించుకోండి.'
                : `Reject the offer of ${formatInr(rejectingQuote.offeredPricePerKg)}/kg from ${rejectingQuote.farmer.farmName || rejectingQuote.farmer.fullName}?`}
            </p>
            {rejectError && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {rejectError}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isRejecting}
                onClick={() => setRejectingQuote(null)}
                className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] px-4 text-xs font-semibold"
              >
                {isTe ? 'రద్దు' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={isRejecting}
                onClick={() => void handleConfirmReject()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B2E2E] px-4 text-xs font-semibold text-white disabled:opacity-60"
              >
                {isRejecting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {isTe ? 'తిరస్కరణ నిర్ధారించు' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
