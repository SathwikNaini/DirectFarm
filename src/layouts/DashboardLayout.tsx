import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, LayoutDashboard, LogOut, Menu, Sprout, X } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { ThemeToggle } from '../components/ThemeToggle';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { UserRole } from '../types';

interface DashboardLayoutProps {
  role: UserRole;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function DashboardLayout({
  role,
  title,
  subtitle,
  children,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardPath = getDashboardPathForRole(role);
  const signOutLabel = language === 'te' ? 'సైన్ అవుట్' : 'Sign Out';
  const dashboardLabel = language === 'te' ? 'డ్యాష్‌బోర్డ్' : 'Dashboard';
  const workspaceLabel = language === 'te' ? `${role} వర్క్‌స్పేస్` : `${role} Workspace`;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF9F6] text-[#1A1D1A] dark:bg-[#111512] dark:text-[#F3F1EB]">
      {/* Consistent Responsive Dashboard Header */}
      <header className="sticky top-0 z-30 border-b border-[#24382C] bg-[#0F241B] text-[#FAF9F6] dark:border-[#28322B] dark:bg-[#0B1913]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Brand & Role Workspace */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex shrink-0 items-center gap-2 font-display text-base font-semibold text-[#FAF9F6] sm:text-lg"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#40916C] text-[#0D2219]">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap">DirectFarm</span>
            </Link>
            <span className="hidden rounded-full border border-[#52B788]/30 bg-[#1B4332]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#B7E4C7] md:inline whitespace-nowrap">
              {workspaceLabel}
            </span>
          </div>

          {/* Desktop Controls (md+) */}
          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-white/15"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.home}</span>
            </Link>
            <Link
              to="/marketplace"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.marketplace}</span>
            </Link>
            <LanguageSelector />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-semibold text-[#FAF9F6] whitespace-nowrap transition-colors hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{signOutLabel}</span>
            </button>
          </div>

          {/* Mobile Controls (320px–767px): Keep Language Switch + Theme + Hamburger */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <LanguageSelector />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="dashboard-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[#FAF9F6] transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74C69D]"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <nav
            id="dashboard-mobile-menu"
            aria-label="Dashboard mobile navigation"
            className="border-t border-white/10 bg-[#142C22] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#95D5B2]">
                {workspaceLabel}
              </p>
              <Link
                to={dashboardPath}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center gap-2.5 rounded-lg bg-white/10 px-3 text-sm font-medium text-[#FAF9F6] hover:bg-white/15"
              >
                <LayoutDashboard className="h-4 w-4 text-[#74C69D]" aria-hidden="true" />
                <span>{dashboardLabel}</span>
              </Link>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-[#D8E5DD] hover:bg-white/10 hover:text-white"
              >
                <Home className="h-4 w-4 text-[#74C69D]" aria-hidden="true" />
                <span>{t.nav.home}</span>
              </Link>
              <Link
                to="/marketplace"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-[#D8E5DD] hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4 text-[#74C69D]" aria-hidden="true" />
                <span>{t.nav.marketplace}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="mt-1 flex h-10 w-full items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3 text-left text-sm font-semibold text-[#FAF9F6] hover:bg-white/15"
              >
                <LogOut className="h-4 w-4 text-[#E69F9F]" aria-hidden="true" />
                <span>{signOutLabel}</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Container: 16px mobile, 24px tablet, 32px desktop */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Authenticated Account Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E6E2D8] pb-6 dark:border-[#28322B] md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
              {role} Session · Verified via MySQL + JWT
            </p>
            <h1 className="mt-1.5 break-words font-display text-2xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 break-words text-sm text-[#545B54] dark:text-[#A8B0A8]">
              {subtitle}
            </p>
          </div>

          {user && (
            <div className="min-w-0 text-left md:text-right">
              <p className="break-words text-sm font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                {user.fullName}
              </p>
              <p className="break-all text-xs text-[#6B726B] dark:text-[#8E988E]">
                {user.email} · {user.mobileNumber}
              </p>
            </div>
          )}
        </div>

        {children}
      </main>
    </div>
  );
}
