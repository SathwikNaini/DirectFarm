import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';
import type { ProduceArtworkKey } from '../types';

interface SafeImageProps {
  src?: string;
  alt: string;
  artworkKey?: ProduceArtworkKey;
  title?: string;
  subtitle?: string;
  className?: string;
  objectPosition?: string;
  loading?: 'lazy' | 'eager';
}

function BotanicalProduceArtwork({
  artworkKey,
  title,
  subtitle,
}: {
  artworkKey: ProduceArtworkKey;
  title?: string;
  subtitle?: string;
}) {
  const isTomato = artworkKey === 'tomatoes';

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#EFECE3] p-6 text-[#1B4332] dark:bg-[#1E2620] dark:text-[#CFE5D8]">
      <svg
        viewBox="0 0 240 160"
        className="h-32 w-48 max-w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="120"
          cy="82"
          r="56"
          className="fill-[#E5DFD0] dark:fill-[#263129]"
        />
        {isTomato ? (
          <>
            <path
              d="M95 58C80 58 68 72 68 90C68 110 83 125 103 125C113 125 120 120 120 120C120 120 127 125 137 125C157 125 172 110 172 90C172 72 160 58 145 58C134 58 125 63 120 67C115 63 106 58 95 58Z"
              className="fill-[#B84A39] stroke-[#1B4332] dark:fill-[#C75B49] dark:stroke-[#A8C9B6]"
              strokeWidth="2.5"
            />
            <path
              d="M120 66V44M120 56L104 49M120 56L136 49M120 60L109 66M120 60L131 66"
              className="stroke-[#1B4332] dark:stroke-[#74C69D]"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M84 82C84 74 90 69 96 68"
              stroke="white"
              strokeOpacity="0.45"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M128 45C102 45 80 68 82 97C84 120 103 130 124 126C149 121 164 96 161 72C159 55 145 45 128 45Z"
              className="fill-[#D4A03C] stroke-[#1B4332] dark:fill-[#DDA948] dark:stroke-[#A8C9B6]"
              strokeWidth="2.5"
            />
            <path
              d="M128 45C131 35 139 30 148 31"
              className="stroke-[#1B4332] dark:stroke-[#74C69D]"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M129 44C121 35 107 34 98 42C109 47 120 48 129 44Z"
              className="fill-[#2D6A4F] stroke-[#1B4332] dark:fill-[#52B788] dark:stroke-[#A8C9B6]"
              strokeWidth="2"
            />
            <path
              d="M100 80C102 68 111 60 120 58"
              stroke="white"
              strokeOpacity="0.45"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      {(title || subtitle) && (
        <div className="mt-2 text-center">
          {title && (
            <p className="font-display text-sm font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
              {title}
            </p>
          )}
          {subtitle && (
            <p className="text-xs text-[#545B54] dark:text-[#A8B0A8]">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  artworkKey,
  title,
  subtitle,
  className = 'h-full w-full object-cover',
  objectPosition = 'center',
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (artworkKey && !src) {
    return (
      <BotanicalProduceArtwork
        artworkKey={artworkKey}
        title={title}
        subtitle={subtitle}
      />
    );
  }

  if (!src || hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFECE3] p-6 text-center text-[#1B4332] dark:bg-[#1E2620] dark:text-[#95D5B2]">
        <Sprout className="mb-2 h-7 w-7 opacity-75" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={{ objectPosition }}
      className={className}
    />
  );
}
