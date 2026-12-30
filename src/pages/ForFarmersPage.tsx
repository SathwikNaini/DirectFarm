import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Globe,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { SafeImage } from '../components/SafeImage';
import { useLanguage } from '../context/LanguageContext';

const TRUST_ICONS = [TrendingUp, BadgeCheck, Globe] as const;

export function ForFarmersPage() {
  const { t } = useLanguage();
  const ff = t.forFarmers;

  return (
    <div>
      {/* Deep Forest Green Split Hero */}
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
                <span>{ff.eyebrow}</span>
              </div>

              <h1
                className="mt-5 font-display font-semibold tracking-tight text-[#FAF9F6]"
                style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                {ff.title}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D8E5DD]">
                {ff.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/register?role=FARMER"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#40916C] px-6 text-sm font-semibold text-[#0D2219] whitespace-nowrap transition-colors hover:bg-[#52B788]"
                >
                  <span>{ff.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login/farmer"
                  className="inline-flex h-12 items-center rounded-lg border border-[#FAF9F6]/30 bg-[#FAF9F6]/5 px-6 text-sm font-semibold text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-[#FAF9F6]/15"
                >
                  {ff.secondaryCta}
                </Link>
              </div>

              <ul className="mt-9 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 text-xs font-medium text-[#CFE0D6] sm:grid-cols-3">
                {ff.trustItems.map((label, idx) => {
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
                    src={MEDIA_ASSETS.farmerEditorialPortrait.src}
                    alt={MEDIA_ASSETS.farmerEditorialPortrait.alt}
                    loading="eager"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1B14]/90 via-[#0B1B14]/45 to-transparent px-6 pt-12 pb-5">
                  <p className="font-display text-lg font-medium text-[#FAF9F6]">
                    {ff.imageCaptionTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#CFE0D6]">{ff.imageCaptionSub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Farmer Guarantees */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
            {ff.guaranteesEyebrow}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
            {ff.guaranteesTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {ff.guarantees.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E6E2D8] bg-white p-6 shadow-xs dark:border-[#28322B] dark:bg-[#181E1A]"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3F8F5] text-[#1B4332] dark:bg-[#162920] dark:text-[#74C69D]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                    {item.detail}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Three-Step Onboarding */}
      <section className="border-t border-[#E6E2D8] bg-[#F2EFE9]/70 dark:border-[#28322B] dark:bg-[#141915]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#74C69D]">
              {ff.onboardingEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-4xl">
              {ff.onboardingTitle}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {ff.steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]"
              >
                <span className="font-mono text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                  {item.step}.
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom CTA Banner */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#24382C] bg-[#0F241B] px-7 py-10 text-[#FAF9F6] shadow-sm sm:px-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h3 className="font-display text-2xl font-semibold text-white">
                {ff.ctaTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D8E5DD]">
                {ff.ctaDescription}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                to="/register?role=FARMER"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#40916C] px-6 text-sm font-semibold text-[#0D2219] whitespace-nowrap transition-colors hover:bg-[#52B788]"
              >
                <span>{ff.ctaButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login/farmer"
                className="text-sm font-semibold text-[#D8F3DC] underline underline-offset-4 hover:text-white"
              >
                {ff.ctaLoginLink}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
