import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { catalogApi, extractApiError, quotationApi, rfqApi } from '../../services/api';
import type {
  ApiCategoryDTO,
  ApiFarmerQuotationDTO,
  ApiPagination,
  ApiRfqSummaryDTO,
  QuotationStatus,
} from '../../types';
import { formatInr, formatOrderDate, formatQuantityKg } from '../../utils/format';
import { QuotationStatusBadge } from '../rfq/QuotationStatusBadge';
import { RfqStatusBadge } from '../rfq/RfqStatusBadge';

type SubView = 'open' | 'mine';

export function FarmerRfqsSection() {
  const { language } = useLanguage();
  const isTe = language === 'te';

  const [subView, setSubView] = useState<SubView>('open');

  // Open RFQs
  const [openRfqs, setOpenRfqs] = useState<ApiRfqSummaryDTO[]>([]);
  const [openPagination, setOpenPagination] = useState<ApiPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [openPage, setOpenPage] = useState(1);
  const [openLoading, setOpenLoading] = useState(true);
  const [openError, setOpenError] = useState<string | null>(null);

  // Filters
  const [categories, setCategories] = useState<ApiCategoryDTO[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [minQtyFilter, setMinQtyFilter] = useState('');

  // My Quotations
  const [myQuotes, setMyQuotes] = useState<ApiFarmerQuotationDTO[]>([]);
  const [quotePagination, setQuotePagination] = useState<ApiPagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<QuotationStatus | 'ALL'>('ALL');
  const [quotePage, setQuotePage] = useState(1);
  const [quotesLoading, setQuotesLoading] = useState(false);
  const [quotesError, setQuotesError] = useState<string | null>(null);

  // Submit Quotation modal
  const [targetRfq, setTargetRfq] = useState<ApiRfqSummaryDTO | null>(null);
  const [offeredPricePerKg, setOfferedPricePerKg] = useState('');
  const [offeredQuantityKg, setOfferedQuantityKg] = useState('');
  const [deliveryWindow, setDeliveryWindow] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(targetRfq), modalRef);

  const loadOpenRfqs = useCallback(async () => {
    setOpenLoading(true);
    try {
      const res = await rfqApi.listOpen({
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        district: districtFilter.trim() || undefined,
        page: openPage,
        limit: 10,
      });
      setOpenRfqs(res.items);
      setOpenPagination(res.pagination);
      setOpenError(null);
    } catch (err) {
      setOpenError(extractApiError(err).message);
    } finally {
      setOpenLoading(false);
    }
  }, [categoryFilter, districtFilter, openPage]);

  const loadMyQuotes = useCallback(async () => {
    setQuotesLoading(true);
    try {
      const res = await quotationApi.listMine({
        status: quoteStatusFilter,
        page: quotePage,
        limit: 10,
      });
      setMyQuotes(res.items);
      setQuotePagination(res.pagination);
      setQuotesError(null);
    } catch (err) {
      setQuotesError(extractApiError(err).message);
    } finally {
      setQuotesLoading(false);
    }
  }, [quoteStatusFilter, quotePage]);

  useEffect(() => {
    void loadOpenRfqs();
  }, [loadOpenRfqs]);

  useEffect(() => {
    if (subView === 'mine') {
      void loadMyQuotes();
    }
  }, [subView, loadMyQuotes]);

  useEffect(() => {
    let active = true;
    catalogApi
      .getCategories()
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {
        // Non-fatal
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredOpenRfqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minQty = Number(minQtyFilter);
    return openRfqs.filter((rfq) => {
      if (
        q &&
        !rfq.commodityName.toLowerCase().includes(q) &&
        !(rfq.category?.name.toLowerCase().includes(q)) &&
        !rfq.deliveryDistrict.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (minQtyFilter && Number.isFinite(minQty) && Number(rfq.requiredQuantityKg) < minQty) {
        return false;
      }
      return true;
    });
  }, [openRfqs, searchQuery, minQtyFilter]);

  const estimatedTotal = useMemo(() => {
    const p = Number(offeredPricePerKg);
    const q = Number(offeredQuantityKg);
    if (!Number.isFinite(p) || !Number.isFinite(q) || p <= 0 || q <= 0) return 0;
    return p * q;
  }, [offeredPricePerKg, offeredQuantityKg]);

  const openQuoteModal = (rfq: ApiRfqSummaryDTO) => {
    setTargetRfq(rfq);
    setOfferedPricePerKg(rfq.targetPricePerKg ?? '');
    setOfferedQuantityKg(rfq.requiredQuantityKg);
    setDeliveryWindow('');
    setNotes('');
    setFormErrors({});
    setConfirming(false);
  };

  const handleValidateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRfq) return;

    const errs: Record<string, string> = {};
    const price = Number(offeredPricePerKg);
    const qty = Number(offeredQuantityKg);
    const maxQty = Number(targetRfq.requiredQuantityKg);

    if (!offeredPricePerKg || !Number.isFinite(price) || price <= 0) {
      errs.offeredPricePerKg = isTe
        ? 'ధర 0 కంటే ఎక్కువగా ఉండాలి.'
        : 'Offered price per kg must be greater than zero.';
    }
    if (!offeredQuantityKg || !Number.isFinite(qty) || qty <= 0) {
      errs.offeredQuantityKg = isTe
        ? 'పరిమాణం 0 కంటే ఎక్కువగా ఉండాలి.'
        : 'Offered quantity must be greater than zero.';
    } else if (qty > maxQty) {
      errs.offeredQuantityKg = isTe
        ? `పరిమాణం అవసరమైన ${maxQty} kg మించకూడదు.`
        : `Offered quantity cannot exceed ${maxQty} kg.`;
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (!confirming) {
      setConfirming(true);
      return;
    }

    void submitQuote();
  };

  const submitQuote = async () => {
    if (!targetRfq || submitting) return;
    setSubmitting(true);
    try {
      await rfqApi.submitQuotation(targetRfq.id, {
        offeredPricePerKg: Number(offeredPricePerKg).toFixed(2),
        offeredQuantityKg: Number(offeredQuantityKg).toFixed(2),
        deliveryWindow: deliveryWindow.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      const commodity = targetRfq.commodityName;
      setTargetRfq(null);
      setConfirming(false);
      setSuccessMessage(
        isTe
          ? `"${commodity}" కోసం మీ కొటేషన్ సమర్పించబడింది.`
          : `Your quotation for "${commodity}" has been submitted.`
      );
      await Promise.all([loadOpenRfqs(), loadMyQuotes()]);
    } catch (err) {
      const parsed = extractApiError(err);
      setFormErrors({ form: parsed.message, ...parsed.fieldErrors });
      setConfirming(false);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]';
  const labelClass = 'block text-xs font-semibold text-[#3C423C] dark:text-[#C4CCC4]';

  return (
    <section className="mt-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
            {isTe ? 'వ్యాపార RFQలు & కొటేషన్లు' : 'Business RFQs & My Quotations'}
          </h2>
          <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
            {isTe
              ? 'బల్క్ కొనుగోలు అభ్యర్థనలను చూసి నేరుగా కొటేషన్లు పంపండి.'
              : 'Browse open wholesale requests from Telangana businesses and submit competitive offers.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] p-1 dark:border-[#28322B] dark:bg-[#141915]">
          <button
            type="button"
            onClick={() => setSubView('open')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              subView === 'open'
                ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                : 'text-[#545B54] dark:text-[#A8B0A8]'
            }`}
          >
            {isTe ? 'అందుబాటులో ఉన్న RFQలు' : 'Open RFQs'}
          </button>
          <button
            type="button"
            onClick={() => setSubView('mine')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              subView === 'mine'
                ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
                : 'text-[#545B54] dark:text-[#A8B0A8]'
            }`}
          >
            {isTe ? 'నా కొటేషన్లు' : 'My Quotations'}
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

      {/* Open RFQs View */}
      {subView === 'open' && (
        <>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B726B]"
                aria-hidden="true"
              />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTe ? 'పంట లేదా జిల్లా శోధించండి...' : 'Search commodity or district...'}
                className="h-9 w-full rounded-lg border border-[#E6E2D8] bg-white pl-9 pr-3 text-xs focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setOpenPage(1);
              }}
              aria-label="Filter by category"
              className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              <option value="all">{isTe ? 'అన్ని వర్గాలు' : 'All Categories'}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>

            <input
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setOpenPage(1);
              }}
              placeholder={isTe ? 'జిల్లా ఫిల్టర్ (ఉదా: Warangal)' : 'Filter district (e.g. Warangal)'}
              className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs dark:border-[#28322B] dark:bg-[#181E1A]"
            />

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={minQtyFilter}
                onChange={(e) => setMinQtyFilter(e.target.value)}
                placeholder={isTe ? 'కనీస kg' : 'Min qty (kg)'}
                className="h-9 flex-1 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs dark:border-[#28322B] dark:bg-[#181E1A]"
              />
              <button
                type="button"
                onClick={() => void loadOpenRfqs()}
                aria-label="Refresh RFQs"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${openLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {openError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              {openError}
            </div>
          )}

          {openLoading ? (
            <div className="mt-4 space-y-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                />
              ))}
            </div>
          ) : filteredOpenRfqs.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5CFC2] bg-white px-6 py-12 text-center dark:border-[#344038] dark:bg-[#181E1A]">
              <FileText className="h-8 w-8 text-[#1B4332] opacity-75 dark:text-[#74C69D]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {isTe ? 'అందుబాటులో ఉన్న RFQలు లేవు' : 'No matching open RFQs'}
              </p>
              <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                {isTe
                  ? 'దయచేసి ఫిల్టర్లను మార్చి మళ్లీ ప్రయత్నించండి.'
                  : 'Check back later or clear your filters to see more wholesale requests.'}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredOpenRfqs.map((rfq) => (
                <article
                  key={rfq.id}
                  className="rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                          {rfq.commodityName}
                        </h3>
                        <RfqStatusBadge status={rfq.status} />
                      </div>
                      <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                        {rfq.business?.businessName ? `${rfq.business.businessName} · ` : ''}
                        {rfq.category ? `${rfq.category.name} · ` : ''}
                        <span className="font-mono font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                          {formatQuantityKg(rfq.requiredQuantityKg)}
                        </span>
                        {rfq.targetPricePerKg
                          ? ` · ${isTe ? 'లక్ష్యం' : 'Target'}: ${formatInr(rfq.targetPricePerKg)}/kg`
                          : ''}
                        {` · ${rfq.deliveryDistrict}`}
                        {rfq.expectedDeliveryDate
                          ? ` · ${formatOrderDate(rfq.expectedDeliveryDate)}`
                          : ''}
                      </p>
                      {rfq.notes && (
                        <p className="mt-1 text-xs text-[#6B726B] dark:text-[#8E988E]">
                          {rfq.notes}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openQuoteModal(rfq)}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      {isTe ? 'కొటేషన్ పంపండి' : 'Submit Quotation'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {openPagination.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-[#E6E2D8] pt-4 text-xs dark:border-[#28322B]">
              <span>
                Page {openPagination.page} of {openPagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={openPagination.page <= 1}
                  onClick={() => setOpenPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-3 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={openPagination.page >= openPagination.totalPages}
                  onClick={() => setOpenPage((p) => p + 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-3 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* My Quotations View */}
      {subView === 'mine' && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <select
              value={quoteStatusFilter}
              onChange={(e) => {
                setQuoteStatusFilter(e.target.value as QuotationStatus | 'ALL');
                setQuotePage(1);
              }}
              aria-label="Filter quotations by status"
              className="h-9 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              <option value="ALL">{isTe ? 'అన్ని స్థితులు' : 'All Statuses'}</option>
              <option value="SUBMITTED">{isTe ? 'సమర్పించబడింది' : 'Submitted'}</option>
              <option value="ACCEPTED">{isTe ? 'ఆమోదించబడింది' : 'Accepted'}</option>
              <option value="REJECTED">{isTe ? 'తిరస్కరించబడింది' : 'Rejected'}</option>
            </select>
            <button
              type="button"
              onClick={() => void loadMyQuotes()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-xs font-semibold dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${quotesLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isTe ? 'రిఫ్రెష్' : 'Refresh'}
            </button>
          </div>

          {quotesError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              {quotesError}
            </div>
          )}

          {quotesLoading ? (
            <div className="mt-4 space-y-3" aria-busy="true">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                />
              ))}
            </div>
          ) : myQuotes.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#D5CFC2] bg-white px-6 py-12 text-center text-xs text-[#545B54] dark:border-[#344038] dark:bg-[#181E1A]">
              {isTe
                ? 'మీరు ఇంకా ఏ కొటేషన్ సమర్పించలేదు.'
                : 'You have not submitted any quotations yet.'}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {myQuotes.map((q) => (
                <article
                  key={q.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#E6E2D8] bg-white p-5 dark:border-[#28322B] dark:bg-[#181E1A] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                        {q.rfq?.commodityName || 'Bulk RFQ'}
                      </h3>
                      <QuotationStatusBadge status={q.status} />
                    </div>
                    <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                      {q.rfq?.business?.businessName ? `${q.rfq.business.businessName} · ` : ''}
                      {q.deliveryWindow ? `${q.deliveryWindow} · ` : ''}
                      {formatOrderDate(q.createdAt)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xs text-[#545B54] dark:text-[#A8B0A8]">
                      {formatInr(q.offeredPricePerKg)}/kg × {formatQuantityKg(q.offeredQuantityKg)}
                    </p>
                    <p className="font-mono text-base font-semibold text-[#1B4332] dark:text-[#74C69D]">
                      {formatInr(q.estimatedLineTotal)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {quotePagination.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-[#E6E2D8] pt-4 text-xs dark:border-[#28322B]">
              <span>
                Page {quotePagination.page} of {quotePagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={quotePagination.page <= 1}
                  onClick={() => setQuotePage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-3 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={quotePagination.page >= quotePagination.totalPages}
                  onClick={() => setQuotePage((p) => p + 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border px-3 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Submit Quotation Modal */}
      {targetRfq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-quote-title"
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            className="w-full max-w-lg rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="submit-quote-title"
                  className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]"
                >
                  {isTe ? 'కొటేషన్ సమర్పించండి' : 'Submit Quotation'}
                </h2>
                <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                  {targetRfq.commodityName} · {formatQuantityKg(targetRfq.requiredQuantityKg)} ·{' '}
                  {targetRfq.deliveryDistrict}
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setTargetRfq(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#545B54] hover:bg-[#F2EFE9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleValidateQuote} className="mt-5 space-y-4">
              {formErrors.form && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  {formErrors.form}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="qt-price" className={labelClass}>
                    {isTe ? 'మీ ధర (₹/kg) *' : 'Offered Price (₹/kg) *'}
                  </label>
                  <input
                    id="qt-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    disabled={confirming || submitting}
                    value={offeredPricePerKg}
                    onChange={(e) => setOfferedPricePerKg(e.target.value)}
                    className={inputClass}
                  />
                  {formErrors.offeredPricePerKg && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.offeredPricePerKg}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="qt-qty" className={labelClass}>
                    {isTe ? 'లభ్యమయ్యే పరిమాణం (kg) *' : 'Offered Quantity (kg) *'}
                  </label>
                  <input
                    id="qt-qty"
                    type="number"
                    min="0.01"
                    step="0.01"
                    disabled={confirming || submitting}
                    value={offeredQuantityKg}
                    onChange={(e) => setOfferedQuantityKg(e.target.value)}
                    className={inputClass}
                  />
                  {formErrors.offeredQuantityKg && (
                    <p className="mt-1 text-xs text-red-700">{formErrors.offeredQuantityKg}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="qt-window" className={labelClass}>
                  {isTe ? 'డెలివరీ సమయం' : 'Delivery Window (optional)'}
                </label>
                <input
                  id="qt-window"
                  maxLength={120}
                  disabled={confirming || submitting}
                  value={deliveryWindow}
                  onChange={(e) => setDeliveryWindow(e.target.value)}
                  placeholder="e.g., Within 4–5 days"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="qt-notes" className={labelClass}>
                  {isTe ? 'గమనికలు' : 'Additional Notes (optional)'}
                </label>
                <textarea
                  id="qt-notes"
                  rows={2}
                  maxLength={500}
                  disabled={confirming || submitting}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#B7E4C7] bg-[#F3F8F5] px-4 py-3 text-sm dark:border-[#2D6A4F]/60 dark:bg-[#162920]">
                <span className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
                  {isTe ? 'మొత్తం కొటేషన్ విలువ' : 'Estimated Quotation Total'}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                  {formatInr(estimatedTotal)}
                </span>
              </div>

              {confirming && (
                <p className="rounded-lg border border-[#E9C46A] bg-[#FDF8EA] px-3 py-2 text-xs text-[#7A4F01]">
                  {isTe
                    ? 'సమర్పించే ముందు ధర మరియు పరిమాణాన్ని నిర్ధారించండి. ఒక RFQకు ఒక కొటేషన్ మాత్రమే పంపవచ్చు.'
                    : 'Please confirm your price and quantity. You can submit only one quotation per RFQ.'}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                {confirming ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setConfirming(false)}
                    className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] px-4 text-xs font-semibold"
                  >
                    {isTe ? 'సవరించు' : 'Edit'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTargetRfq(null)}
                    className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] px-4 text-xs font-semibold"
                  >
                    {isTe ? 'రద్దు' : 'Cancel'}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B4332] px-5 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  {confirming
                    ? isTe
                      ? 'సమర్పణ నిర్ధారించు'
                      : 'Confirm & Submit'
                    : isTe
                      ? 'సమీక్షించు'
                      : 'Review Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
