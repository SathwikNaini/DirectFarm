import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Building2,
  Check,
  Clock,
  Eye,
  Lock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../context/LanguageContext';

const TRUST_ICONS = [Lock, BadgeCheck, Eye, PackageCheck, Truck, Banknote] as const;

export function AboutPage() {
  const { t } = useLanguage();
  const ab = t.about;

  return (
    <div>
      {/* 1. Deep Forest Green Split Hero */}
      <section className="relative overflow-hidden border-b border-[#24382C] bg-[#0F241B] text-[#FAF9F6]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#40916C]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#52B788]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#52B788]/30 bg-[#1B4332]/70 px-3.5 py-1 text-xs font-semibold text-[#B7E4C7]">
                <Sprout className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{ab.eyebrow}</span>
              </div>

              <h1
                className="mt-5 font-display font-semibold tracking-tight text-[#FAF9F6]"
                style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                {ab.title}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D8E5DD]">
                {ab.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/marketplace"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#40916C] px-5 text-sm font-semibold text-[#0D2219] whitespace-nowrap transition-colors hover:bg-[#52B788]"
                >
                  <span>{ab.ctaMarketplace}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/register?role=FARMER"
                  className="inline-flex h-11 items-center rounded-lg border border-[#FAF9F6]/30 bg-[#FAF9F6]/5 px-5 text-sm font-semibold text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-[#FAF9F6]/15"
                >
                  {ab.ctaFarmer}
                </Link>
                <Link
                  to="/register?role=BUSINESS"
                  className="inline-flex h-11 items-center rounded-lg border border-[#FAF9F6]/30 bg-[#FAF9F6]/5 px-5 text-sm font-semibold text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-[#FAF9F6]/15"
                >
                  {ab.ctaBusiness}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#163024] shadow-2xl">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <SafeImage
                    src={MEDIA_ASSETS.heroTelanganaFarm.src}
                    alt={MEDIA_ASSETS.heroTelanganaFarm.alt}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1B14]/90 via-[#0B1B14]/45 to-transparent px-6 pt-12 pb-5">
                  <p className="font-display text-lg font-medium text-[#FAF9F6]">
                    {ab.imageCaptionTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#CFE0D6]">{ab.imageCaptionSub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mission & Vision + Telangana Launch Corridor */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
            {ab.missionEyebrow}
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
            {ab.missionSectionTitle}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E6E2D8] bg-white p-7 shadow-xs dark:border-[#28322B] dark:bg-[#181E1A]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {ab.missionLabel}
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#2E342E] dark:text-[#D3DBD3]">
              {ab.missionText}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E6E2D8] bg-white p-7 shadow-xs dark:border-[#28322B] dark:bg-[#181E1A]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {ab.visionLabel}
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#2E342E] dark:text-[#D3DBD3]">
              {ab.visionText}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#E6E2D8] bg-[#F2EFE9]/70 px-6 py-4 dark:border-[#28322B] dark:bg-[#141915] sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-sm">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D]"
              aria-hidden="true"
            />
            <div>
              <span className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {ab.corridorLabel}:{' '}
              </span>
              <span className="text-[#4B524B] dark:text-[#B2BCB2]">
                {ab.corridorDistricts}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#6B726B] dark:text-[#8E988E]">{ab.corridorNote}</p>
        </div>
      </section>

      {/* 3. How DirectFarm Builds Trust */}
      <section className="border-y border-[#E6E2D8] bg-[#F2EFE9]/70 dark:border-[#28322B] dark:bg-[#141915]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {ab.trustEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
              {ab.trustTitle}
            </h2>
            <p className="mt-2.5 text-sm text-[#4B524B] dark:text-[#B2BCB2]">
              {ab.trustSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ab.trustCards.map((card, index) => {
              const Icon = TRUST_ICONS[index];
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F8F5] text-[#1B4332] dark:bg-[#162920] dark:text-[#74C69D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {card.title}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332] dark:text-[#74C69D]"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. What's Live vs What's Planned */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
            {ab.statusEyebrow}
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
            {ab.statusTitle}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#B7E4C7] bg-[#F3F8F5]/70 p-7 dark:border-[#2D6A4F]/60 dark:bg-[#162920]/60">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-[#1B4332] dark:text-[#74C69D]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span>{ab.liveHeading}</span>
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#2E342E] dark:text-[#D3DBD3]">
              {ab.liveItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E6E2D8] bg-white p-7 dark:border-[#28322B] dark:bg-[#181E1A]">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-[#4A4F4A] dark:text-[#C4CCC4]">
              <Clock className="h-5 w-5" aria-hidden="true" />
              <span>{ab.plannedHeading}</span>
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4B524B] dark:text-[#A8B0A8]">
              {ab.plannedItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8E988E]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. Three Audience Entry Cards (No Admin Portal Exposed) */}
      <section className="border-t border-[#E6E2D8] bg-[#F2EFE9]/50 dark:border-[#28322B] dark:bg-[#141915]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {ab.entryEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
              {ab.entryTitle}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Customer */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-white p-7 dark:border-[#28322B] dark:bg-[#181E1A]">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F8F5] text-[#1B4332] dark:bg-[#162920] dark:text-[#74C69D]">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {ab.entryCustomer.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#545B54] dark:text-[#A8B0A8]">
                  {ab.entryCustomer.description}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#F0ECE3] pt-4 dark:border-[#242D27]">
                <Link
                  to="/marketplace"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  <span>{ab.entryCustomer.primaryCta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/register?role=CUSTOMER"
                  className="text-xs font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
                >
                  {ab.entryCustomer.secondaryCta}
                </Link>
              </div>
            </article>

            {/* Farmer */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#1B4332] bg-[#1B4332] p-7 text-[#FAF9F6] dark:border-[#2D6A4F] dark:bg-[#143326]">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#95D5B2]">
                  <Sprout className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">
                  {ab.entryFarmer.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D8E5DD]">
                  {ab.entryFarmer.description}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4">
                <Link
                  to="/register?role=FARMER"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FAF9F6] px-4 text-xs font-semibold text-[#1B4332] hover:bg-white"
                >
                  <span>{ab.entryFarmer.primaryCta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/login/farmer"
                  className="text-xs font-semibold text-[#D8F3DC] underline underline-offset-4 hover:text-white"
                >
                  {ab.entryFarmer.secondaryCta}
                </Link>
              </div>
            </article>

            {/* Business */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#23392D] bg-[#162C22] p-7 text-[#FAF9F6] dark:border-[#2E4A3B] dark:bg-[#14271F]">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4A03C]/15 text-[#F5D996]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-white">
                  {ab.entryBusiness.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D8E5DD]">
                  {ab.entryBusiness.description}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4">
                <Link
                  to="/register?role=BUSINESS"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#40916C] px-4 text-xs font-semibold text-[#0D2219] hover:bg-[#52B788]"
                >
                  <span>{ab.entryBusiness.primaryCta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/login/business"
                  className="text-xs font-semibold text-[#F5D996] underline underline-offset-4 hover:text-white"
                >
                  {ab.entryBusiness.secondaryCta}
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
