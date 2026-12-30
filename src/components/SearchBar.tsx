import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search Sona Masoori, Jowar, Toor Dal, Nizamabad...',
}: SearchBarProps) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B726B] dark:text-[#8E988E]"
        aria-hidden="true"
      />
      <input
        id="marketplace-search"
        name="q"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search agricultural products"
        className="h-11 w-full rounded-lg border border-[#E6E2D8] bg-white pr-10 pl-10 text-sm text-[#1A1D1A] placeholder:text-[#7A827A] transition-colors focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:placeholder:text-[#7E897E] dark:focus:border-[#52B788]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#6B726B] hover:bg-[#F2EFE9] hover:text-[#1A1D1A] dark:text-[#8E988E] dark:hover:bg-[#202822] dark:hover:text-[#F3F1EB]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
