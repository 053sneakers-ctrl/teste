import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  title: string;
  material?: string;
  className?: string;
}

export function ProductVisual({
  imageUrl,
  alt,
  title,
  material,
  className = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl === 'svg:organic-tee') {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#EFECE6] text-[#1B4332] overflow-hidden select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 320 240"
          className="w-4/5 h-4/5 max-w-[240px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="cotton-weave"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 4H8M4 0V8"
                stroke="#D6D1C7"
                strokeWidth="0.6"
                opacity="0.7"
              />
            </pattern>
          </defs>
          <rect x="20" y="16" width="280" height="208" rx="4" fill="url(#cotton-weave)" />
          <path
            d="M112 46C125 58 140 62 160 62C180 62 195 58 208 46L252 68L236 106L212 96V194H108V96L84 106L68 68L112 46Z"
            fill="#FAF9F6"
            stroke="#1B4332"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M120 51C131 64 144 69 160 69C176 69 189 64 200 51"
            stroke="#1B4332"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M108 184H212"
            stroke="#A39E93"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <rect
            x="146"
            y="72"
            width="28"
            height="10"
            rx="1"
            fill="#E5E4DF"
          />
        </svg>
        <span className="mt-1 text-[11px] tracking-wide text-[#52525B]">
          Malha 210g/m² · Algodão Não Tingido
        </span>
      </div>
    );
  }

  if (!imageUrl || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFECE6] text-[#52525B] px-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="w-8 h-8 text-[#1B4332] mb-2 stroke-[1.5]" />
        <p className="text-sm font-medium text-[#18181B] line-clamp-1">{title}</p>
        {material && <p className="text-xs text-[#71717A] mt-0.5">{material}</p>}
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
