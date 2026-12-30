import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { LanguageCode } from '../types';

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  const handleChange = (next: LanguageCode) => {
    setLanguage(next);
  };

  return (
    <div
      className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#E6E2D8] bg-white px-1.5 text-[11px] font-medium text-[#1A1D1A] sm:h-10 sm:px-2 sm:text-xs dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB]"
      role="group"
      aria-label="Language selection"
    >
      <Globe className="mr-1 hidden h-3.5 w-3.5 text-[#545B54] sm:inline dark:text-[#A8B0A8]" aria-hidden="true" />
      <button
        type="button"
        onClick={() => handleChange('en')}
        aria-pressed={language === 'en'}
        className={`rounded px-1.5 py-1 whitespace-nowrap transition-colors ${
          language === 'en'
            ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
            : 'text-[#545B54] hover:text-[#1A1D1A] dark:text-[#A8B0A8] dark:hover:text-[#F3F1EB]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => handleChange('te')}
        aria-pressed={language === 'te'}
        title="Telugu localization"
        className={`ml-0.5 rounded px-1.5 py-1 whitespace-nowrap transition-colors ${
          language === 'te'
            ? 'bg-[#1B4332] text-white dark:bg-[#40916C] dark:text-[#0D2219]'
            : 'text-[#545B54] hover:text-[#1A1D1A] dark:text-[#A8B0A8] dark:hover:text-[#F3F1EB]'
        }`}
      >
        తెలుగు
      </button>
    </div>
  );
}
