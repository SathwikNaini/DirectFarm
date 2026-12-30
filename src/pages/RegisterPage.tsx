import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '../context/AuthContext';
import { TELANGANA_DISTRICTS } from '../data/categories';
import { extractApiError } from '../services/api';
import type { RegisterRequestPayload, TelanganaDistrict } from '../types';

type RegisterRole = 'FARMER' | 'CUSTOMER' | 'BUSINESS';

interface RegisterFormState {
  role: RegisterRole;
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
  village: string;
  district: TelanganaDistrict;
  farmName: string;
  farmSize: string;
  businessName: string;
  businessType: string;
  GSTIN: string;
}

const BUSINESS_TYPES = [
  'Restaurant / Hotel Kitchen',
  'Retail / Kirana Store',
  'Wholesale Trader',
  'Food Processor / Mill',
  'Institutional Buyer',
];

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, user, isAuthenticated } = useAuth();

  const initialRoleParam = (searchParams.get('role') || '').toUpperCase();
  const initialRole: RegisterRole =
    initialRoleParam === 'FARMER' || initialRoleParam === 'BUSINESS'
      ? initialRoleParam
      : 'CUSTOMER';

  const [form, setForm] = useState<RegisterFormState>({
    role: initialRole,
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    village: '',
    district: 'Nizamabad',
    farmName: '',
    farmSize: '5',
    businessName: '',
    businessType: BUSINESS_TYPES[0],
    GSTIN: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormState, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPathForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof RegisterFormState, string>> = {};

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const cleanMobile = form.mobileNumber.replace(/[\s-]/g, '').replace(/^\+91/, '');
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      nextErrors.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (form.role === 'FARMER') {
      if (!form.village.trim()) nextErrors.village = 'Village or mandal name is required.';
      if (form.farmName.trim().length < 2) {
        nextErrors.farmName = 'Please enter your farm name or description.';
      }
      const acres = Number(form.farmSize);
      if (!Number.isFinite(acres) || acres <= 0) {
        nextErrors.farmSize = 'Enter a valid farm size in acres.';
      }
    }

    if (form.role === 'BUSINESS') {
      if (!form.businessName.trim()) {
        nextErrors.businessName = 'Registered business or restaurant name is required.';
      }
      if (!form.businessType.trim()) {
        nextErrors.businessType = 'Please select a business type.';
      }
      if (
        form.GSTIN.trim() &&
        !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
          form.GSTIN.trim().toUpperCase()
        )
      ) {
        nextErrors.GSTIN = 'GSTIN must follow the 15-character Indian format.';
      }
    }

    setErrors(nextErrors);
    setServerError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    let payload: RegisterRequestPayload;
    if (form.role === 'FARMER') {
      payload = {
        role: 'FARMER',
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        mobileNumber: cleanMobile,
        password: form.password,
        village: form.village.trim(),
        district: form.district,
        state: 'Telangana',
        farmName: form.farmName.trim(),
        farmSize: form.farmSize,
      };
    } else if (form.role === 'BUSINESS') {
      payload = {
        role: 'BUSINESS',
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        mobileNumber: cleanMobile,
        password: form.password,
        businessName: form.businessName.trim(),
        businessType: form.businessType.trim(),
        district: form.district,
        state: 'Telangana',
        ...(form.GSTIN.trim() ? { GSTIN: form.GSTIN.trim().toUpperCase() } : {}),
      };
    } else {
      payload = {
        role: 'CUSTOMER',
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        mobileNumber: cleanMobile,
        password: form.password,
        preferredLanguage: 'en',
      };
    }

    setSubmitting(true);
    try {
      const session = await register(payload);
      navigate(session.redirectPath, { replace: true });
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
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#E6E2D8] bg-white p-7 dark:border-[#28322B] dark:bg-[#181E1A] sm:p-9">
        <p className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D]">
          DirectFarm Onboarding · Telangana Launch
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
          Create Your DirectFarm Account
        </h1>
        <p className="mt-2 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Choose whether you are joining as a Telangana farmer, an individual household buyer, or a
          business buyer. Your account details are saved to power your DirectFarm workspace.
        </p>

        {/* User Type Selection */}
        <div className="mt-6">
          <span className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]">
            Select Account Type
          </span>
          <div
            role="radiogroup"
            aria-label="Account registration role"
            className="mt-2 grid grid-cols-1 gap-2 rounded-xl border border-[#E6E2D8] bg-[#F2EFE9] p-1 sm:grid-cols-3 dark:border-[#28322B] dark:bg-[#111512]"
          >
            {(
              [
                { value: 'FARMER', label: 'Farmer' },
                { value: 'CUSTOMER', label: 'Individual Customer' },
                { value: 'BUSINESS', label: 'Business Buyer' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={form.role === option.value}
                onClick={() => {
                  setForm((prev) => ({ ...prev, role: option.value }));
                  setErrors({});
                  setServerError(null);
                }}
                className={`h-10 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  form.role === option.value
                    ? 'bg-white text-[#1B4332] shadow-xs dark:bg-[#235741] dark:text-white'
                    : 'text-[#545B54] hover:text-[#1A1D1A] dark:text-[#A8B0A8] dark:hover:text-[#F3F1EB]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="text-xs leading-relaxed">{serverError}</p>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
          {/* Shared Fields */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Enter full name"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-mobile"
                className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
              >
                Mobile Number (India)
              </label>
              <input
                id="reg-mobile"
                type="tel"
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                placeholder="10-digit mobile number"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm tabular-nums text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
              />
              {errors.mobileNumber && (
                <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                  {errors.mobileNumber}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.password}</p>
              )}
            </div>
          </div>

          {/* Conditional Farmer Fields */}
          {form.role === 'FARMER' && (
            <div className="space-y-5 border-t border-[#E6E2D8] pt-5 dark:border-[#28322B]">
              <p className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
                Farmer & Telangana Origin Details
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-village"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Village / Mandal
                  </label>
                  <input
                    id="reg-village"
                    type="text"
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                    placeholder="e.g. Bodhan Mandal"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.village && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.village}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-district"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Telangana District
                  </label>
                  <select
                    id="reg-district"
                    value={form.district}
                    onChange={(e) =>
                      setForm({ ...form, district: e.target.value as TelanganaDistrict })
                    }
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  >
                    {TELANGANA_DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="reg-farm-name"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Farm Name / Primary Crops
                  </label>
                  <input
                    id="reg-farm-name"
                    type="text"
                    value={form.farmName}
                    onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                    placeholder="e.g. Bodhan Canal Paddy Farms"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.farmName && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.farmName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-farm-size"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Farm Size (Acres)
                  </label>
                  <input
                    id="reg-farm-size"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={form.farmSize}
                    onChange={(e) => setForm({ ...form, farmSize: e.target.value })}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 font-mono text-sm tabular-nums text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.farmSize && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.farmSize}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Conditional Business Fields */}
          {form.role === 'BUSINESS' && (
            <div className="space-y-5 border-t border-[#E6E2D8] pt-5 dark:border-[#28322B]">
              <p className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
                Business Buyer Details
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-business-name"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Business Name
                  </label>
                  <input
                    id="reg-business-name"
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="e.g. Deccan Spice Kitchens"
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
                    htmlFor="reg-business-type"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Business Type
                  </label>
                  <select
                    id="reg-business-type"
                    value={form.businessType}
                    onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  >
                    {BUSINESS_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-business-district"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    Telangana District
                  </label>
                  <select
                    id="reg-business-district"
                    value={form.district}
                    onChange={(e) =>
                      setForm({ ...form, district: e.target.value as TelanganaDistrict })
                    }
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  >
                    {TELANGANA_DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reg-gstin"
                    className="block text-xs font-semibold text-[#3A403A] dark:text-[#CBD3CB]"
                  >
                    GSTIN (Optional)
                  </label>
                  <input
                    id="reg-gstin"
                    type="text"
                    value={form.GSTIN}
                    onChange={(e) => setForm({ ...form, GSTIN: e.target.value.toUpperCase() })}
                    placeholder="15-character GSTIN"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 font-mono text-sm text-[#1A1D1A] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB]"
                  />
                  {errors.GSTIN && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.GSTIN}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#545B54] dark:text-[#A8B0A8]">
          Already have an account?{' '}
          <Link
            to={`/login/${form.role.toLowerCase()}`}
            className="font-semibold text-[#1B4332] hover:underline dark:text-[#74C69D]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
