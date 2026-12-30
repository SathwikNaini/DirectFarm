import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-[#545B54] dark:text-[#A8B0A8]">
        The DirectFarm page you requested does not exist. Return to the home page or browse
        Telangana harvests.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          to="/marketplace"
          className="inline-flex h-11 items-center rounded-lg border border-[#E6E2D8] bg-white px-5 text-sm font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
        >
          Open Marketplace
        </Link>
      </div>
    </div>
  );
}
