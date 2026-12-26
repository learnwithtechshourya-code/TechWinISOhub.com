import { useId } from 'react';

interface WindowsArtworkProps {
  variant: string;
  className?: string;
}

export function WindowsArtwork({ variant, className = 'w-11 h-11' }: WindowsArtworkProps) {
  const uid = useId().replace(/:/g, '');

  if (variant === 'win11' || (variant !== 'win10' && variant !== 'win81' && variant !== 'win7')) {
    const gA = `w11a-${uid}`;
    const gB = `w11b-${uid}`;
    return (
      <svg
        width="44"
        height="44"
        viewBox="0 0 64 64"
        fill="none"
        className={`block shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gA} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D4FF" />
            <stop offset="100%" stopColor="#1677FF" />
          </linearGradient>
          <linearGradient id={gB} x1="10" y1="56" x2="56" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1677FF" />
            <stop offset="100%" stopColor="#60EFFF" />
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="22" height="22" rx="4" fill="#1677FF" />
        <rect x="8" y="8" width="22" height="22" rx="4" fill={`url(#${gA})`} />
        <rect x="34" y="8" width="22" height="22" rx="4" fill="#00D4FF" fillOpacity="0.85" />
        <rect x="34" y="8" width="22" height="22" rx="4" fill={`url(#${gB})`} />
        <rect x="8" y="34" width="22" height="22" rx="4" fill="#00D4FF" fillOpacity="0.8" />
        <rect x="8" y="34" width="22" height="22" rx="4" fill={`url(#${gB})`} />
        <rect x="34" y="34" width="22" height="22" rx="4" fill="#1677FF" />
        <rect x="34" y="34" width="22" height="22" rx="4" fill={`url(#${gA})`} />
        <rect x="8.5" y="8.5" width="21" height="21" rx="3.5" stroke="#ffffff" strokeOpacity="0.38" />
        <rect x="34.5" y="8.5" width="21" height="21" rx="3.5" stroke="#ffffff" strokeOpacity="0.3" />
        <rect x="8.5" y="34.5" width="21" height="21" rx="3.5" stroke="#ffffff" strokeOpacity="0.28" />
        <rect x="34.5" y="34.5" width="21" height="21" rx="3.5" stroke="#ffffff" strokeOpacity="0.35" />
      </svg>
    );
  }

  if (variant === 'win10') {
    const g10 = `w10-${uid}`;
    return (
      <svg
        width="44"
        height="44"
        viewBox="0 0 64 64"
        fill="none"
        className={`block shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={g10} x1="8" y1="14" x2="56" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#00D4FF" />
          </linearGradient>
        </defs>
        <path d="M8 16.5L28.5 13.7V30.5H8V16.5Z" fill="#2563EB" />
        <path d="M8 16.5L28.5 13.7V30.5H8V16.5Z" fill={`url(#${g10})`} />
        <path d="M32 13.2L56 10V30.5H32V13.2Z" fill="#00D4FF" />
        <path d="M32 13.2L56 10V30.5H32V13.2Z" fill={`url(#${g10})`} fillOpacity="0.88" />
        <path d="M8 33.5H28.5V50.3L8 47.5V33.5Z" fill="#1677FF" fillOpacity="0.86" />
        <path d="M8 33.5H28.5V50.3L8 47.5V33.5Z" fill={`url(#${g10})`} fillOpacity="0.85" />
        <path d="M32 33.5H56V54L32 50.8V33.5Z" fill="#0EA5E9" />
        <path d="M32 33.5H56V54L32 50.8V33.5Z" fill={`url(#${g10})`} />
      </svg>
    );
  }

  if (variant === 'win81') {
    const g81 = `w81-${uid}`;
    return (
      <svg
        width="44"
        height="44"
        viewBox="0 0 64 64"
        fill="none"
        className={`block shrink-0 ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={g81} x1="10" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D4FF" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        <path d="M9 19L29 16V30.5H9V19Z" stroke={`url(#${g81})`} strokeWidth="2.6" fill="#00D4FF" fillOpacity="0.24" />
        <path d="M33 15.3L55 12V30.5H33V15.3Z" stroke={`url(#${g81})`} strokeWidth="2.6" fill="#1677FF" fillOpacity="0.28" />
        <path d="M9 33.5H29V48L9 45V33.5Z" stroke={`url(#${g81})`} strokeWidth="2.6" fill="#1677FF" fillOpacity="0.24" />
        <path d="M33 33.5H55V52L33 48.7V33.5Z" stroke={`url(#${g81})`} strokeWidth="2.6" fill="#00D4FF" fillOpacity="0.28" />
      </svg>
    );
  }

  const g7a = `w7a-${uid}`;
  const g7b = `w7b-${uid}`;
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 64 64"
      fill="none"
      className={`block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={g7a} x1="8" y1="10" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60EFFF" />
          <stop offset="100%" stopColor="#1677FF" />
        </linearGradient>
        <linearGradient id={g7b} x1="32" y1="12" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#00A6E0" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="24" stroke="#00D4FF" strokeOpacity="0.34" strokeWidth="1.6" />
      <path d="M16 20.5C21 17 26.5 17 31 19.5V31.5C26.5 29 21 29 16 32.5V20.5Z" fill="#00D4FF" />
      <path d="M16 20.5C21 17 26.5 17 31 19.5V31.5C26.5 29 21 29 16 32.5V20.5Z" fill={`url(#${g7a})`} />
      <path d="M33.5 20.5C38 23 43.5 23 48 19.5V31.5C43.5 35 38 35 33.5 32.5V20.5Z" fill="#1677FF" />
      <path d="M33.5 20.5C38 23 43.5 23 48 19.5V31.5C43.5 35 38 35 33.5 32.5V20.5Z" fill={`url(#${g7b})`} />
      <path d="M16 35C21 31.5 26.5 31.5 31 34V46C26.5 43.5 21 43.5 16 47V35Z" fill="#1677FF" />
      <path d="M16 35C21 31.5 26.5 31.5 31 34V46C26.5 43.5 21 43.5 16 47V35Z" fill={`url(#${g7b})`} />
      <path d="M33.5 35C38 37.5 43.5 37.5 48 34V46C43.5 49.5 38 49.5 33.5 47V35Z" fill="#00D4FF" />
      <path d="M33.5 35C38 37.5 43.5 37.5 48 34V46C43.5 49.5 38 49.5 33.5 47V35Z" fill={`url(#${g7a})`} />
    </svg>
  );
}

export function BrandLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const g1 = `hb1-${uid}`;
  const g2 = `hb2-${uid}`;
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 36 36"
      fill="none"
      className={`block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={g1} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="100%" stopColor="#1677FF" />
        </linearGradient>
        <linearGradient id={g2} x1="16" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1677FF" />
          <stop offset="100%" stopColor="#0A4AC2" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="32" height="32" rx="9" fill="#061229" stroke="#00D4FF" strokeOpacity="0.45" strokeWidth="1.25" />
      <rect x="8.5" y="8.5" width="8.5" height="8.5" rx="2.2" fill={`url(#${g1})`} />
      <rect x="19" y="8.5" width="8.5" height="8.5" rx="2.2" fill={`url(#${g2})`} fillOpacity="0.92" />
      <rect x="8.5" y="19" width="8.5" height="8.5" rx="2.2" fill={`url(#${g2})`} fillOpacity="0.88" />
      <rect x="19" y="19" width="8.5" height="8.5" rx="2.2" fill={`url(#${g1})`} fillOpacity="0.95" />
    </svg>
  );
}
