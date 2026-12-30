import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../services/api';
import type { UserRole } from '../../types';
import { SafeImage } from '../SafeImage';

export type LoginPortalRole = 'FARMER' | 'CUSTOMER' | 'BUSINESS';

export interface PortalLinkOption {
  role: LoginPortalRole;
  label: string;
  to: string;
}

export interface RoleLoginFormProps {
  expectedRole: LoginPortalRole;
  portalLabel: string;
  headline: string;
  description: string;
  buttonLabel: string;
  registerLink: string;
  registerLabel: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  accentPanelClass: string;
  accentBadgeClass: string;
  accentButtonClass: string;
  otherPortals: PortalLinkOption[];
  icon: React.ReactNode;
}

function getLoginPathForRole(role: UserRole): string {
  switch (role) {
    case 'FARMER':
      return '/login/farmer';
    case 'BUSINESS':
      return '/login/business';
    case 'CUSTOMER':
      return '/login/customer';
    case 'ADMIN':
    default:
      return '/login';
  }
}

function getRoleDisplayName(role: UserRole): string {
  switch (role) {
    case 'FARMER':
      return 'Farmer';
    case 'BUSINESS':
      return 'Business Buyer';
    case 'ADMIN':
      return 'Admin';
    case 'CUSTOMER':
    default:
      return 'Customer';
  }
}

export function RoleLoginForm({
  expectedRole,
  portalLabel,
  headline,
  description,
  buttonLabel,
  registerLink,
  registerLabel,
  highlights,
  imageUrl,
  imageAlt,
  imageCaption,
  accentPanelClass,
  accentBadgeClass,
  accentButtonClass,
  otherPortals,
  icon,
}: RoleLoginFormProps) {
  const { login, logout, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const checkingRoleRef = useRef(false);

  const returnPathRaw = (location.state as { from?: string } | null)?.from;
  const safeReturnPath =
    typeof returnPathRaw === 'string' &&
    returnPathRaw.startsWith('/') &&
    !returnPathRaw.startsWith('//')
      ? returnPathRaw
      : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [roleMismatch, setRoleMismatch] = useState<{
    actualRole: UserRole;
    targetPortal: string;
  } | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (checkingRoleRef.current || roleMismatch) return;
    if (isAuthenticated && user) {
      const target =
        (expectedRole === 'CUSTOMER' || expectedRole === 'BUSINESS') &&
        safeReturnPath === '/checkout' &&
        (user.role === 'CUSTOMER' || user.role === 'BUSINESS')
          ? '/checkout'
          : getDashboardPathForRole(user.role);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, expectedRole, safeReturnPath, roleMismatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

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
    setRoleMismatch(null);

    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    checkingRoleRef.current = true;
    try {
      // Never send expectedRole to backend — authentication uses email + password only
      const session = await login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (session.user.role !== expectedRole) {
        await logout();
        setRoleMismatch({
          actualRole: session.user.role,
          targetPortal: getLoginPathForRole(session.user.role),
        });
        return;
      }

      const target =
        (expectedRole === 'CUSTOMER' || expectedRole === 'BUSINESS') &&
        safeReturnPath === '/checkout'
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
      checkingRoleRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#E6E2D8] bg-white shadow-sm dark:border-[#28322B] dark:bg-[#181E1A] lg:grid-cols-12">
        {/* Left: Visual & Portal Identity Panel */}
        <aside className={`relative flex flex-col justify-between p-7 sm:p-10 lg:col-span-5 ${accentPanelClass}`}>
          <div>
            <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${accentBadgeClass}`}>
              {icon}
              <span>{portalLabel}</span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              {headline}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/85">
              {description}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-white/90">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#95D5B2]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-black/20">
            <div className="aspect-[16/9] w-full overflow-hidden">
              <SafeImage
                src={imageUrl}
                alt={imageAlt}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="px-3.5 py-2 text-[11px] font-medium text-white/80">
              {imageCaption}
            </p>
          </div>
        </aside>

        {/* Right: Authentication Form */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <p className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
              DirectFarm Secure Sign In
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB] sm:text-3xl">
              Sign in to {portalLabel}
            </h2>
            <p className="mt-1.5 text-sm text-[#545B54] dark:text-[#A8B0A8]">
              Enter your registered email and password to continue.
            </p>

            {roleMismatch && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-[#E9C46A] bg-[#FDF8EA] p-4 text-xs leading-relaxed text-[#7A4F01] dark:border-[#8A6D29] dark:bg-[#2B2415] dark:text-[#F3D27A]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Wrong login portal</p>
                    <p className="mt-1">
                      This account is registered as a{' '}
                      <strong>{getRoleDisplayName(roleMismatch.actualRole)}</strong>. Please sign
                      in through the matching portal to access your workspace.
                    </p>
                    <Link
                      to={roleMismatch.targetPortal}
                      onClick={() => setRoleMismatch(null)}
                      className="mt-2.5 inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:opacity-80"
                    >
                      Go to {getRoleDisplayName(roleMismatch.actualRole)} Login
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{serverError}</p>
              </div>
            )}

            {forgotNotice && (
              <div className="mt-5 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] p-4 text-xs leading-relaxed text-[#4B524B] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#B2BCB2]">
                Email and SMS OTP password recovery require a configured provider. Contact your
                DirectFarm administrator for manual resets during development.
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor={`${expectedRole.toLowerCase()}-login-email`}
                  className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                >
                  Email Address
                </label>
                <input
                  id={`${expectedRole.toLowerCase()}-login-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.email}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`${expectedRole.toLowerCase()}-login-password`}
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotNotice(true)}
                    className="text-xs font-medium text-[#1B4332] hover:underline dark:text-[#74C69D]"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id={`${expectedRole.toLowerCase()}-login-password`}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${accentButtonClass}`}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{submitting ? 'Signing in...' : buttonLabel}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#545B54] dark:text-[#A8B0A8]">
              New to DirectFarm?{' '}
              <Link
                to={registerLink}
                className="font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
              >
                {registerLabel}
              </Link>
            </p>

            {/* Switch to other portals */}
            <div className="mt-7 border-t border-[#E6E2D8] pt-5 dark:border-[#28322B]">
              <p className="text-center text-xs font-medium text-[#6B726B] dark:text-[#8E988E]">
                Looking for a different portal?
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {otherPortals.map((portal) => (
                  <Link
                    key={portal.role}
                    to={portal.to}
                    state={location.state}
                    className="inline-flex h-9 items-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-xs font-semibold text-[#1A1D1A] transition-colors hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#141915] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
                  >
                    {portal.label}
                  </Link>
                ))}
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-lg px-3 text-xs font-medium text-[#6B726B] hover:text-[#1B4332] hover:underline dark:text-[#8E988E] dark:hover:text-[#74C69D]"
                >
                  All Portals
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
