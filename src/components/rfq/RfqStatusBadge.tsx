import { useLanguage } from '../../context/LanguageContext';
import type { RfqStatus } from '../../types';

const STATUS_STYLES: Record<RfqStatus, string> = {
  OPEN: 'border-[#B7E4C7] bg-[#F3F8F5] text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]',
  QUOTED:
    'border-[#E9C46A] bg-[#FDF8EA] text-[#7A4F01] dark:border-[#8A6D29] dark:bg-[#2B2415] dark:text-[#F3D27A]',
  ACCEPTED:
    'border-[#95D5B2] bg-[#E8F5EE] text-[#143326] dark:border-[#40916C]/70 dark:bg-[#143326] dark:text-[#95D5B2]',
  CLOSED:
    'border-[#D5CFC2] bg-[#F2EFE9] text-[#4B524B] dark:border-[#344038] dark:bg-[#1C231E] dark:text-[#A8B0A8]',
  CANCELLED:
    'border-[#E2B8B8] bg-[#FAF0F0] text-[#8B2E2E] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]',
};

const LABELS: Record<RfqStatus, { en: string; te: string }> = {
  OPEN: { en: 'Open', te: 'తెరిచి ఉంది' },
  QUOTED: { en: 'Quoted', te: 'కొటేషన్లు వచ్చాయి' },
  ACCEPTED: { en: 'Accepted', te: 'ఆమోదించబడింది' },
  CLOSED: { en: 'Closed', te: 'మూసివేయబడింది' },
  CANCELLED: { en: 'Cancelled', te: 'రద్దు చేయబడింది' },
};

export function RfqStatusBadge({ status }: { status: RfqStatus }) {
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
