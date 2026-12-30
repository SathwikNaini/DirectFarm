import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  Compass,
  Handshake,
  IndianRupee,
  Info,
  ShoppingBag,
  Sprout,
  Truck,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { CategoryCard } from '../components/CategoryCard';
import { FarmerCard } from '../components/FarmerCard';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES } from '../data/categories';
import { SAMPLE_FARMERS } from '../data/farmers';
import { SAMPLE_PRODUCTS } from '../data/products';
import { catalogApi, mapApiProductToProduct } from '../services/api';
import type { Product } from '../types';

const STEP_ICONS = [Sprout, Compass, Handshake] as const;

export function LandingPage() {
  const { t } = useLanguage();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [usingDemoProducts, setUsingDemoProducts] = useState(false);

  const featuredFarmers = SAMPLE_FARMERS.slice(0, 3);

  const heroTrustIndicators = [
    { icon: BadgeCheck, label: t.hero.trustFarmers },
    { icon: IndianRupee, label: t.hero.trustPricing },
    { icon: Truck, label: t.hero.trustDelivery },
  ];

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      setLoadingProducts(true);
      try {
        const result = await catalogApi.getProducts({
          page: 1,
          limit: 6,
          sort: 'newest',
        });
        if (!active) return;
        if (result.items.length > 0) {
          setFeaturedProducts(result.items.map(mapApiProductToProduct));
          setUsingDemoProducts(false);
        } else {
          setFeaturedProducts(SAMPLE_PRODUCTS.filter((p) => p.featured).slice(0, 6));
          setUsingDemoProducts(true);
        }
      } catch {
        if (!active) return;
        setFeaturedProducts(SAMPLE_PRODUCTS.filter((p) => p.featured).slice(0, 6));
        setUsingDemoProducts(true);
      } finally {
        if (active) setLoadingProducts(false);
      }
    }

    void loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* 1. PREMIUM HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#24382C] bg-[#0F241B] text-[#FAF9F6]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#40916C]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#52B788]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#52B788]/30 bg-[#1B4332]/70 px-3.5 py-1 text-xs font-semibold text-[#B7E4C7]">
                <Sprout className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.hero.eyebrow}</span>
              </div>

              <h1
                className="mt-5 font-display font-semibold tracking-tight text-[#FAF9F6]"
                style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4rem)', lineHeight: 1.07 }}
              >
                {t.hero.headline}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D8E5DD] sm:text-lg">
                {t.hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/marketplace"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#40916C] px-6 text-sm font-semibold text-[#0D2219] whitespace-nowrap transition-colors duration-150 hover:bg-[#52B788] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74C69D]"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/register?role=FARMER"
                  className="inline-flex h-12 items-center rounded-lg border border-[#FAF9F6]/30 bg-[#FAF9F6]/5 px-6 text-sm font-semibold text-[#FAF9F6] whitespace-nowrap transition-colors duration-150 hover:bg-[#FAF9F6]/15"
                >
                  {t.hero.secondaryCta}
                </Link>
              </div>

              {/* Three Concise Trust Indicators */}
              <ul className="mt-9 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 text-xs font-medium text-[#CFE0D6] sm:grid-cols-3">
                {heroTrustIndicators.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2">
                    <Icon
                      className="h-4 w-4 shrink-0 text-[#74C69D]"
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hero Photography */}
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
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1B14]/90 via-[#0B1B14]/45 to-transparent px-6 pt-14 pb-5">
                  <p className="font-display text-lg font-medium text-[#FAF9F6]">
                    {t.hero.imageCaptionTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#CFE0D6]">
                    {t.hero.imageCaptionDistricts}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPLORE CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {t.sections.categoriesEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
              {t.sections.categoriesTitle}
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
          >
            <span>{t.common.viewAll}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (Live API with skeleton loaders & sample fallback banner) */}
      <section className="border-y border-[#E6E2D8] bg-[#F2EFE9]/70 dark:border-[#28322B] dark:bg-[#141915]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
                {usingDemoProducts
                  ? t.common.demoDataNotice
                  : t.sections.featuredProductsLiveEyebrow}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
                {t.sections.featuredProductsTitle}
              </h2>
            </div>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
            >
              <span>{t.sections.featuredProductsExploreCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {!loadingProducts && usingDemoProducts && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E6E2D8] bg-white px-4 py-3 text-xs text-[#3A403A] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#CBD3CB]">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D]"
                aria-hidden="true"
              />
              <p>{t.sections.featuredProductsFallbackBanner}</p>
            </div>
          )}

          {loadingProducts ? (
            <div
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label="Loading featured products"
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
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SEPARATE AUDIENCE SECTIONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
            {t.sections.portalsEyebrow}
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
            {t.sections.portalsTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* FARMERS */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#1B4332] bg-[#1B4332] p-7 text-[#FAF9F6] shadow-sm dark:border-[#2D6A4F] dark:bg-[#143326]">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#95D5B2]">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#B7E4C7]">
                {t.portals.farmer.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-white">
                {t.portals.farmer.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D8E5DD]">
                {t.portals.farmer.description}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#E7F1EC]">
                {t.portals.farmer.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#74C69D]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4">
              <Link
                to="/register?role=FARMER"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FAF9F6] px-5 text-sm font-semibold text-[#1B4332] transition-colors hover:bg-white"
              >
                <span>{t.portals.farmer.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login/farmer"
                className="text-xs font-semibold text-[#D8F3DC] underline underline-offset-4 hover:text-white"
              >
                {t.portals.farmer.loginLabel}
              </Link>
            </div>
          </article>

          {/* CUSTOMERS */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-white p-7 shadow-sm dark:border-[#28322B] dark:bg-[#181E1A]">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F8F5] text-[#1B4332] dark:bg-[#162920] dark:text-[#74C69D]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
                {t.portals.customer.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-[#1A1D1A] dark:text-[#F3F1EB]">
                {t.portals.customer.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                {t.portals.customer.description}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#2E342E] dark:text-[#D3DBD3]">
                {t.portals.customer.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
              <Link
                to="/marketplace"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
              >
                <span>{t.portals.customer.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login/customer"
                className="text-xs font-semibold text-[#1B4332] underline underline-offset-4 hover:opacity-80 dark:text-[#74C69D]"
              >
                {t.portals.customer.loginLabel}
              </Link>
            </div>
          </article>

          {/* BUSINESSES */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#23392D] bg-[#162C22] p-7 text-[#FAF9F6] shadow-sm dark:border-[#2E4A3B] dark:bg-[#14271F]">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4A03C]/15 text-[#F5D996]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#F5D996]">
                {t.portals.business.eyebrow}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-white">
                {t.portals.business.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D8E5DD]">
                {t.portals.business.description}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-[#E7F1EC]">
                {t.portals.business.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F5D996]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4">
              <Link
                to="/register?role=BUSINESS"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#40916C] px-5 text-sm font-semibold text-[#0D2219] transition-colors hover:bg-[#52B788]"
              >
                <span>{t.portals.business.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login/business"
                className="text-xs font-semibold text-[#F5D996] underline underline-offset-4 hover:text-white"
              >
                {t.portals.business.loginLabel}
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 5. HOW DIRECTFARM WORKS */}
      <section className="border-y border-[#E6E2D8] bg-[#F2EFE9]/60 dark:border-[#28322B] dark:bg-[#141915]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {t.sections.howItWorksEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
              {t.sections.howItWorksTitle}
            </h2>
            <p className="mt-3 text-base text-[#4B524B] dark:text-[#B2BCB2]">
              {t.sections.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.howItWorks.steps.map(({ number, title, description }, index) => {
              const Icon = STEP_ICONS[index];
              return (
                <div
                  key={number}
                  className="rounded-2xl border border-[#E6E2D8] bg-white p-7 dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F8F5] text-[#1B4332] dark:bg-[#162920] dark:text-[#74C69D]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#6B726B] dark:text-[#8E988E]">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                    {description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FEATURED FARMERS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {t.sections.featuredFarmersEyebrow}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.sections.featuredFarmersTitle}
            </h2>
          </div>
          <Link
            to="/for-farmers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
          >
            <span>{t.sections.featuredFarmersCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredFarmers.map((farmer) => (
            <FarmerCard key={farmer.id} farmer={farmer} />
          ))}
        </div>
      </section>

      {/* 7. FINAL CALL-TO-ACTION BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#24382C] bg-[#0F241B] px-6 py-12 text-[#FAF9F6] shadow-sm sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#95D5B2]">
              {t.finalCta.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
              {t.finalCta.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#D8E5DD]">
              {t.finalCta.description}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-0 shrink-0">
            <Link
              to="/marketplace"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#40916C] px-6 text-sm font-semibold text-[#0D2219] whitespace-nowrap transition-colors hover:bg-[#52B788]"
            >
              <span>{t.finalCta.primaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className="inline-flex h-12 items-center rounded-lg border border-white/30 px-6 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-white/10"
            >
              {t.finalCta.secondaryCta}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
