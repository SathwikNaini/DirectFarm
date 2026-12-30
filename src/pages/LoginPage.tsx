import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBasket,
  Sprout,
} from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';

export function LoginPage() {
  const { login, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnPathRaw = (location.state as { from?: string } | null)?.from;
  const safeReturnPath =
    typeof returnPathRaw === 'string' &&
    returnPathRaw.startsWith('/') &&
    !returnPathRaw.startsWith('//')
      ? returnPathRaw
      : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      const target =
        safeReturnPath === '/checkout' &&
        (user.role === 'CUSTOMER' || user.role === 'BUSINESS')
          ? '/checkout'
          : getDashboardPathForRole(user.role);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, safeReturnPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 1) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    setForgotNotice(false);
    setServerError(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const session = await login({
        email: email.trim().toLowerCase(),
        password,
      });
      const target =
        safeReturnPath === '/checkout' &&
        (session.user.role === 'CUSTOMER' || session.user.role === 'BUSINESS')
          ? '/checkout'
          : session.redirectPath;
      navigate(target, { replace: true });
    } catch (err) {
      const apiErr = extractApiError(err);
      setServerError(apiErr.message);
      if (Object.keys(apiErr.fieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...apiErr.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-72px)] flex-col items-center justify-center overflow-hidden bg-[#0F241B] px-4 py-10 sm:px-6 sm:py-14">
      {/* Subtle forest-green ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-1/4 h-72 w-72 rounded-full bg-[#40916C]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#52B788]/15 blur-3xl"
      />

      <div className="relative w-full max-w-[420px] rounded-3xl border border-[#E6E2D8] bg-[#FAF9F6] p-7 shadow-2xl dark:border-[#28322B] dark:bg-[#181E1A] sm:p-9">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B4332] text-[#FAF9F6] shadow-sm dark:bg-[#40916C] dark:text-[#0D2219]">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="mt-2.5 font-display text-sm font-semibold tracking-tight text-[#1B4332] dark:text-[#74C69D]">
            DirectFarm
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
            Sign in to continue to DirectFarm.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{serverError}</p>
          </div>
        )}

        {forgotNotice && (
          <div className="mt-5 rounded-xl border border-[#E6E2D8] bg-white p-3.5 text-xs leading-relaxed text-[#4B524B] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#B2BCB2]">
            Email and SMS OTP password recovery require a configured provider. Contact your
            DirectFarm administrator for manual resets during development.
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 h-12 w-full rounded-xl border border-[#E6E2D8] bg-white px-4 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.email}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice(true)}
                className="text-xs font-medium text-[#1B4332] hover:underline dark:text-[#74C69D]"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-12 w-full rounded-xl border border-[#E6E2D8] bg-white pl-4 pr-11 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#6B726B] hover:bg-[#F2EFE9] hover:text-[#1A1D1A] dark:text-[#8E988E] dark:hover:bg-[#202822] dark:hover:text-[#F3F1EB]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
          >
            Create Account
          </Link>
        </p>
      </div>

      {/* Separate Compact Portal Section */}
      <section
        aria-labelledby="choose-portal-heading"
        className="relative mt-10 w-full max-w-3xl"
      >
        <div className="text-center">
          <h2
            id="choose-portal-heading"
            className="font-display text-xl font-semibold tracking-tight text-[#FAF9F6] sm:text-2xl"
          >
            Choose Your Portal
          </h2>
          <p className="mt-1 text-xs text-[#CFE0D6] sm:text-sm">
            Access your dedicated DirectFarm workspace.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Link
            to="/login/farmer"
            state={location.state}
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#52B788] hover:shadow-md dark:border-[#28322B] dark:bg-[#181E1A] dark:hover:border-[#52B788]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B4332] text-[#FAF9F6] dark:bg-[#40916C] dark:text-[#0D2219]">
                  <Sprout className="h-4 w-4" aria-hidden="true" />
                </span>
                <ArrowRight
                  className="h-4 w-4 text-[#6B726B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] dark:text-[#8E988E] dark:group-hover:text-[#74C69D]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Farmer Portal
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#545B54] dark:text-[#A8B0A8]">
                Manage crop listings, stock, and incoming farm orders.
              </p>
            </div>
          </Link>

          <Link
            to="/login/customer"
            state={location.state}
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#52B788] hover:shadow-md dark:border-[#28322B] dark:bg-[#181E1A] dark:hover:border-[#52B788]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#235741] text-[#FAF9F6] dark:bg-[#52B788] dark:text-[#0D2219]">
                  <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                </span>
                <ArrowRight
                  className="h-4 w-4 text-[#6B726B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] dark:text-[#8E988E] dark:group-hover:text-[#74C69D]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Customer Portal
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#545B54] dark:text-[#A8B0A8]">
                Shop fresh Telangana harvests and track your orders.
              </p>
            </div>
          </Link>

          <Link
            to="/login/business"
            state={location.state}
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#52B788] hover:shadow-md dark:border-[#28322B] dark:bg-[#181E1A] dark:hover:border-[#52B788]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#162C22] text-[#F5D996] dark:bg-[#234334] dark:text-[#F5D996]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <ArrowRight
                  className="h-4 w-4 text-[#6B726B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] dark:text-[#8E988E] dark:group-hover:text-[#74C69D]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                Business Portal
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#545B54] dark:text-[#A8B0A8]">
                Manage bulk purchases and business orders.
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
