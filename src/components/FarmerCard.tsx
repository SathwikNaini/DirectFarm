import { Link } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { FarmerProfile } from '../types';
import { SafeImage } from './SafeImage';

interface FarmerCardProps {
  farmer: FarmerProfile;
}

export function FarmerCard({ farmer }: FarmerCardProps) {
  const { t } = useLanguage();

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3] dark:bg-[#1E2620]">
        <SafeImage
          src={farmer.imageUrl}
          alt={`${farmer.name}, farmer from ${farmer.district}, Telangana`}
          title={farmer.name}
          className="h-full w-full object-cover object-top"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B726B] dark:text-[#9AA59A]">
          <span>
            {farmer.village}, {farmer.district}
          </span>
          {farmer.verified && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#1B4332] dark:text-[#74C69D]">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.farmerCard.verified}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          {farmer.name}
        </h3>

        <p className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
          {farmer.farmingMethod} · {farmer.acres} {t.farmerCard.acres} · {farmer.yearsFarming}{' '}
          {t.farmerCard.yearsFarming}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
          {farmer.bio}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#F0ECE3] pt-4 text-xs dark:border-[#242D27]">
          <span className="min-w-0 truncate text-[#6B726B] dark:text-[#9AA59A]">
            {t.farmerCard.grows} {farmer.primaryCrops.join(', ')}
          </span>
          <Link
            to={`/marketplace?district=${encodeURIComponent(farmer.district)}`}
            className="shrink-0 whitespace-nowrap font-medium text-[#1B4332] hover:underline dark:text-[#74C69D]"
          >
            {t.farmerCard.viewDistrictLots}
          </Link>
        </div>
      </div>
    </article>
  );
}
