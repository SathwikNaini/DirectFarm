import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShoppingBag, Sprout, User, X } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const { t } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/marketplace', label: t.nav.marketplace },
    { to: '/for-farmers', label: t.nav.forFarmers },
    { to: '/for-businesses', label: t.nav.forBusinesses },
    { to: '/about', label: t.nav.aboutUs },
  ];

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  const dashboardPath = user ? getDashboardPathForRole(user.role) : '/login';

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'text-[#1B4332] underline decoration-[#1B4332] decoration-2 underline-offset-8 dark:text-[#74C69D] dark:decoration-[#74C69D]'
        : 'text-[#4B524B] hover:text-[#1A1D1A] dark:text-[#B2BCB2] dark:hover:text-[#F3F1EB]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E2D8] bg-[#FAF9F6]/95 backdrop-blur-sm dark:border-[#28322B] dark:bg-[#111512]/95">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-6 xl:gap-6 xl:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4332]"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B4332] text-[#FAF9F6] dark:bg-[#40916C] dark:text-[#0D2219]">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
            DirectFarm
          </span>
        </Link>

        {/* Zone 2: Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-7"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClasses}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Utilities & Account Actions */}
        <div className="hidden items-center gap-2 lg:flex xl:gap-3 shrink-0">
          <LanguageSelector />
          <ThemeToggle />

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${totalItems} items`}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#E6E2D8] bg-white px-3 text-sm font-medium text-[#1A1D1A] whitespace-nowrap transition-colors hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
          >
            <ShoppingBag className="h-4 w-4 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
            <span className="tabular-nums">{totalItems}</span>
          </Link>

          {isAuthenticated && user ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex h-10 max-w-[160px] shrink-0 items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
              >
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{user.fullName.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E6E2D8] bg-white text-[#1A1D1A] transition-colors hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="whitespace-nowrap shrink-0 px-3 py-2 text-sm font-medium text-[#1A1D1A] transition-colors hover:text-[#1B4332] dark:text-[#F3F1EB] dark:hover:text-[#74C69D]"
              >
                {t.nav.login}
              </Link>

              <Link
                to="/register"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#1B4332] px-4 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
              >
                {t.nav.getStarted}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/cart"
            aria-label={`Shopping cart with ${totalItems} items`}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#E6E2D8] bg-white px-3 text-sm font-medium text-[#1A1D1A] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
          >
            <ShoppingBag className="h-4 w-4 text-[#1B4332] dark:text-[#74C69D]" aria-hidden="true" />
            <span className="tabular-nums">{totalItems}</span>
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E6E2D8] bg-white text-[#1A1D1A] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6E2D8] bg-[#FAF9F6] px-4 py-5 dark:border-[#28322B] dark:bg-[#111512] lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E7F1EC] text-[#1B4332] dark:bg-[#1B2B22] dark:text-[#74C69D]'
                      : 'text-[#1A1D1A] hover:bg-[#F2EFE9] dark:text-[#F3F1EB] dark:hover:bg-[#181E1A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2D8] pt-4 dark:border-[#28322B]">
            <LanguageSelector />
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center rounded-lg bg-[#1B4332] px-4 text-sm font-medium text-white dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  Dashboard ({user.role})
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] px-4 text-sm font-medium text-[#1A1D1A] dark:border-[#28322B] dark:text-[#F3F1EB]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] px-4 text-sm font-medium text-[#1A1D1A] dark:border-[#28322B] dark:text-[#F3F1EB]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center rounded-lg bg-[#1B4332] px-4 text-sm font-medium text-white dark:bg-[#40916C] dark:text-[#0D2219]"
                >
                  {t.nav.getStarted}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
