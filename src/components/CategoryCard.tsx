import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { CategoryInfo } from '../types';
import { SafeImage } from './SafeImage';

interface CategoryCardProps {
  category: CategoryInfo;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const { t, language } = useLanguage();
  const localized = t.categories[category.id];

  return (
    <Link
      to={`/marketplace?category=${encodeURIComponent(category.id)}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E6E2D8] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B4332]/40 hover:shadow-sm dark:border-[#28322B] dark:bg-[#181E1A] dark:hover:border-[#52B788]/50"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE3] dark:bg-[#1E2620]">
        <SafeImage
          src={category.imageUrl}
          alt={`${category.name} harvest category`}
          artworkKey={category.artworkKey}
          title={category.name}
          subtitle={category.teluguName}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-[#1A1D1A] transition-colors group-hover:text-[#1B4332] dark:text-[#F3F1EB] dark:group-hover:text-[#74C69D]">
              {language === 'te' ? category.teluguName : category.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#6B726B] dark:text-[#9AA59A]">
              {language === 'te' ? category.name : category.teluguName}
            </p>
          </div>
          <ArrowUpRight
            className="mt-0.5 h-4 w-4 shrink-0 text-[#6B726B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1B4332] dark:text-[#8E988E] dark:group-hover:text-[#74C69D]"
            aria-hidden="true"
          />
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#545B54] dark:text-[#A8B0A8]">
          {localized ? localized.subtitle : category.subtitle}
        </p>

        <p className="mt-auto pt-3 text-[11px] text-[#7A827A] dark:text-[#849084]">
          {localized ? localized.keyDistricts : category.keyDistricts}
        </p>
      </div>
    </Link>
  );
}
