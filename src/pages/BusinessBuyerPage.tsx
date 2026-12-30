import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Info,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../context/LanguageContext';
import { TELANGANA_DISTRICTS } from '../data/categories';
import { SAMPLE_WHOLESALE_LOTS } from '../data/wholesale';
import type { TelanganaDistrict } from '../types';

interface QuoteFormState {
  businessName: string;
  contactName: string;
  phone: string;
  commodity: string;
  quantityKg: string;
  deliveryDistrict: TelanganaDistrict;
  notes: string;
}

const TRUST_ICONS = [Package, ShieldCheck, Truck] as const;

function normalizeIndianMobile(raw: string): string {
  return raw.replace(/[\s-]/g, '').replace(/^\+91/, '');
}

export function BusinessBuyerPage() {
  const { t } = useLanguage();
  const fb = t.forBusinesses;

  const [form, setForm] = useState<QuoteFormState>({
    businessName: '',
    contactName: '',
    phone: '',
    commodity: SAMPLE_WHOLESALE_LOTS[0].productName,
    quantityKg: '500',
    deliveryDistrict: 'Nizamabad',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteFormState, string>>>({});
  const [validatedPreview, setValidatedPreview] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof QuoteFormState, string>> = {};

    if (!form.businessName.trim()) nextErrors.businessName = fb.errBusinessName;
    if (!form.contactName.trim()) nextErrors.contactName = fb.errContactName;

    const normalizedPhone = normalizeIndianMobile(form.phone);
    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      nextErrors.phone = fb.errPhone;
    }

    const qty = Number(form.quantityKg);
    if (Number.isNaN(qty) || qty < 250) {
      nextErrors.quantityKg = fb.errQty;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setValidatedPreview(true);
    } else {
      setValidatedPreview(false);
    }
  };

  const normalizedDisplayPhone = normalizeIndianMobile(form.phone);

  return (
    <div>
      {/* Deep Forest Green Split Hero */}
      <section className="relative overflow-hidden border-b border-[#24382C] bg-[#0F241B] text-[#FAF9F6]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-[#40916C]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#52B788]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4A03C]/40 bg-[#D4A03C]/15 px-3.5 py-1 text-xs font-semibold text-[#F5D996]">
                <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{fb.eyebrow}</span>
              </div>

              <h1
                className="mt-5 font-display font-semibold tracking-tight text-[#FAF9F6]"
                style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                {fb.title}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D8E5DD]">
                {fb.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/register?role=BUSINESS"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#40916C] px-6 text-sm font-semibold text-[#0D2219] whitespace-nowrap transition-colors hover:bg-[#52B788]"
                >
                  <span>{fb.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login/business"
                  className="inline-flex h-12 items-center rounded-lg border border-[#FAF9F6]/30 bg-[#FAF9F6]/5 px-6 text-sm font-semibold text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-[#FAF9F6]/15"
                >
                  {fb.secondaryCta}
                </Link>
              </div>

              <ul className="mt-9 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 text-xs font-medium text-[#CFE0D6] sm:grid-cols-3">
                {fb.trustItems.map((label, idx) => {
                  const Icon = TRUST_ICONS[idx];
                  return (
                    <li key={label} className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-[#74C69D]" aria-hidden="true" />
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#163024] shadow-2xl">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <SafeImage
                    src={MEDIA_ASSETS.productMaizeGroundnuts.src}
                    alt={MEDIA_ASSETS.productMaizeGroundnuts.alt}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1B14]/90 via-[#0B1B14]/45 to-transparent px-6 pt-12 pb-5">
                  <p className="font-display text-lg font-medium text-[#FAF9F6]">
                    {fb.imageCaptionTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#CFE0D6]">{fb.imageCaptionSub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MOQ & Procurement Mechanics */}
      <section className="border-b border-[#E6E2D8] bg-[#FAF9F6] dark:border-[#28322B] dark:bg-[#111512]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {fb.mechanics.map((item) => (
              <div
                key={item.tag}
                className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]"
              >
                <span className="font-mono text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
                  {item.tag}
                </span>
                <h2 className="mt-2 font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Wholesale Catalog Table */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {fb.tableEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
              {fb.tableTitle}
            </h2>
          </div>
          <p className="text-xs text-[#6B726B] dark:text-[#8E988E]">{fb.tableNote}</p>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E6E2D8] bg-[#F2EFE9] px-4 py-3 text-xs text-[#3A403A] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#CBD3CB]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
          <p>{fb.tableNoticeBanner}</p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#E6E2D8] bg-[#F2EFE9]/70 text-xs font-semibold text-[#545B54] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#A8B0A8]">
              <tr>
                <th className="px-5 py-3.5">{fb.colCommodity}</th>
                <th className="px-5 py-3.5">{fb.colOrigin}</th>
                <th className="px-5 py-3.5 text-right">{fb.colRate}</th>
                <th className="px-5 py-3.5 text-right">{fb.colMoq}</th>
                <th className="px-5 py-3.5 text-right">{fb.colStock}</th>
                <th className="px-5 py-3.5">{fb.colDispatch}</th>
                <th className="px-5 py-3.5 text-right">{fb.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE3] dark:divide-[#242D27]">
              {SAMPLE_WHOLESALE_LOTS.map((lot) => (
                <tr key={lot.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1D241F]">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                      {lot.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B726B] dark:text-[#8E988E]">{lot.grade}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-[#1A1D1A] dark:text-[#F3F1EB]">{lot.farmerCooperative}</p>
                    <p className="mt-0.5 text-xs text-[#6B726B] dark:text-[#8E988E]">
                      {lot.district}, Telangana
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                    ₹{lot.indicativeBulkPrice.toLocaleString('en-IN')}/{lot.unit}
                  </td>
                  <td className="px-5 py-4 text-right font-mono tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {lot.moqKg.toLocaleString('en-IN')} kg
                  </td>
                  <td className="px-5 py-4 text-right font-mono tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                    {lot.availableTons.toFixed(1)} MT
                  </td>
                  <td className="px-5 py-4 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                    {lot.dispatchWindow}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          commodity: lot.productName,
                          quantityKg: String(lot.moqKg),
                          deliveryDistrict: lot.district,
                        }));
                        setValidatedPreview(false);
                        document
                          .getElementById('bulk-request-form')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-xs font-semibold text-[#1B4332] hover:underline whitespace-nowrap dark:text-[#74C69D]"
                    >
                      {fb.selectLot}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bulk Purchase Request Form Preview */}
      <section
        id="bulk-request-form"
        className="border-t border-[#E6E2D8] bg-[#F2EFE9]/70 py-16 dark:border-[#28322B] dark:bg-[#141915]"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {fb.rfqEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {fb.rfqTitle}
            </h2>
            <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              {fb.rfqDescription}
            </p>

            {validatedPreview && (
              <div className="mt-6 rounded-xl border border-[#1B4332]/25 bg-[#F3F8F5] p-4 text-sm text-[#1B4332] dark:border-[#52B788]/30 dark:bg-[#16261E] dark:text-[#B7E4C7]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{fb.rfqValidatedTitle}</p>
                    <p className="mt-1 text-xs leading-relaxed">
                      {fb.rfqValidatedBody
                        .replace('{qty}', form.quantityKg)
                        .replace('{commodity}', form.commodity)
                        .replace('{business}', form.businessName)
                        .replace('{district}', form.deliveryDistrict)
                        .replace('{phone}', normalizedDisplayPhone)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ws-business"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    {fb.fieldBusinessName}
                  </label>
                  <input
                    id="ws-business"
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder={fb.fieldBusinessPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.businessName && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                      {errors.businessName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ws-contact"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    {fb.fieldContactName}
                  </label>
                  <input
                    id="ws-contact"
                    type="text"
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    placeholder={fb.fieldContactPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                      {errors.contactName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ws-phone"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    {fb.fieldPhone}
                  </label>
                  <input
                    id="ws-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder={fb.fieldPhonePlaceholder}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm tabular-nums text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ws-qty"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    {fb.fieldQty}
                  </label>
                  <input
                    id="ws-qty"
                    type="number"
                    min={250}
                    value={form.quantityKg}
                    onChange={(e) => setForm({ ...form, quantityKg: e.target.value })}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 font-mono text-sm tabular-nums text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.quantityKg && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                      {errors.quantityKg}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ws-district"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    {fb.fieldDistrict}
                  </label>
                  <select
                    id="ws-district"
                    value={form.deliveryDistrict}
                    onChange={(e) =>
                      setForm({ ...form, deliveryDistrict: e.target.value as TelanganaDistrict })
                    }
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  >
                    {TELANGANA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ws-commodity"
                  className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                >
                  {fb.fieldCommodity}
                </label>
                <select
                  id="ws-commodity"
                  value={form.commodity}
                  onChange={(e) => setForm({ ...form, commodity: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                >
                  {SAMPLE_WHOLESALE_LOTS.map((lot) => (
                    <option key={lot.id} value={lot.productName}>
                      {lot.productName} ({lot.district} · {fb.moqLabel} {lot.moqKg} kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ws-notes"
                  className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                >
                  {fb.fieldNotes}
                </label>
                <textarea
                  id="ws-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder={fb.fieldNotesPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] p-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                />
              </div>

              <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                <p className="inline-flex items-center gap-1.5 text-xs text-[#6B726B] dark:text-[#8E988E]">
                  <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {fb.rfqDisclaimer}
                </p>
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center rounded-lg bg-[#1B4332] px-6 text-sm font-semibold text-white whitespace-nowrap hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  {fb.rfqSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
