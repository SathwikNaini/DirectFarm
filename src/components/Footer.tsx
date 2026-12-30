import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#E6E2D8] bg-[#F2EFE9] text-[#1A1D1A] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-semibold tracking-tight">
                DirectFarm
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#545B54] dark:text-[#A8B0A8]">
              {t.hero.tagline} {t.footer.taglineNote}
            </p>
            <p className="mt-4 text-xs text-[#6B726B] dark:text-[#8E988E]">
              {t.footer.corridorTag}
            </p>
          </div>

          {/* Marketplace & Platform */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.footer.marketplaceHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              <li>
                <Link to="/marketplace" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.browseAllCrops}
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=Rice" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.sonaMasooriRice}
                </Link>
              </li>
              <li>
                <Link to="/marketplace?category=Pulses" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.unpolishedPulses}
                </Link>
              </li>
              <li>
                <Link to="/for-businesses" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.wholesaleBulkLots}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.shoppingCart}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Onboarding */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.footer.companyHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              <li>
                <Link to="/for-farmers" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.sellAsFarmer}
                </Link>
              </li>
              <li>
                <Link to="/for-businesses" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.businessBuyers}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.aboutDirectFarm}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.createAccount}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.accountLogin}
                </Link>
              </li>
            </ul>
          </div>

          {/* Dashboards */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.footer.dashboardsHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              <li>
                <Link to="/dashboard/farmer" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.farmerDashboard}
                </Link>
              </li>
              <li>
                <Link to="/dashboard/customer" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.customerDashboard}
                </Link>
              </li>
              <li>
                <Link to="/dashboard/business" className="hover:text-[#1B4332] dark:hover:text-[#74C69D]">
                  {t.footer.businessDashboard}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.footer.officeHeading}
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              <p>{t.footer.officeHub}</p>
              <p>hello@directfarm.example</p>
              <p className="tabular-nums">+91 40 0000 0000</p>
              <p className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                {t.footer.officeCorridor}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E6E2D8] pt-6 text-xs text-[#6B726B] dark:border-[#28322B] dark:text-[#8E988E] sm:flex-row sm:items-center">
          <p>{t.footer.copyright.replace('{year}', String(new Date().getFullYear()))}</p>
          <p>{t.footer.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
