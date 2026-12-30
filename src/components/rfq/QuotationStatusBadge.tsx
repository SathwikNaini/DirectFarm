import { useLanguage } from '../../context/LanguageContext';
import type { QuotationStatus } from '../../types';

const STATUS_STYLES: Record<QuotationStatus, string> = {
  SUBMITTED:
    'border-[#E9C46A] bg-[#FDF8EA] text-[#7A4F01] dark:border-[#8A6D29] dark:bg-[#2B2415] dark:text-[#F3D27A]',
  ACCEPTED:
    'border-[#B7E4C7] bg-[#F3F8F5] text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]',
  REJECTED:
    'border-[#E2B8B8] bg-[#FAF0F0] text-[#8B2E2E] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]',
  WITHDRAWN:
    'border-[#D5CFC2] bg-[#F2EFE9] text-[#4B524B] dark:border-[#344038] dark:bg-[#1C231E] dark:text-[#A8B0A8]',
};

const LABELS: Record<QuotationStatus, { en: string; te: string }> = {
  SUBMITTED: { en: 'Submitted', te: 'సమర్పించబడింది' },
  ACCEPTED: { en: 'Accepted', te: 'ఆమోదించబడింది' },
  REJECTED: { en: 'Rejected', te: 'తిరస్కరించబడింది' },
  WITHDRAWN: { en: 'Withdrawn', te: 'ఉపసంహరించబడింది' },
};

export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  const { language } = useLanguage();
  const label = LABELS[status]?.[language] ?? status;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {label}
    </span>
  );
}
