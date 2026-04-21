/**
 * Isometric-style room illustration in blue tones (SVG, no external asset).
 */
export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 400 280"
      className="h-auto w-full max-w-md drop-shadow-lg"
      aria-hidden
    >
      <defs>
        <linearGradient id="gFloor" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
        <linearGradient id="gWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
      </defs>
      <path
        d="M40 200 L200 120 L360 200 L200 280 Z"
        fill="url(#gFloor)"
        stroke="#3b82f6"
        strokeWidth="2"
      />
      <path d="M40 200 L40 80 L200 20 L200 120 Z" fill="url(#gWall)" opacity="0.9" />
      <path d="M360 200 L360 80 L200 20 L200 120 Z" fill="#1e40af" opacity="0.85" />
      <rect
        x="120"
        y="175"
        width="80"
        height="45"
        rx="6"
        transform="skewX(-20)"
        fill="#1d4ed8"
      />
      <rect x="210" y="195" width="50" height="35" rx="4" fill="#2563eb" />
      <rect x="95" y="210" width="40" height="30" rx="4" fill="#3b82f6" />
      <rect x="250" y="215" width="35" height="28" rx="4" fill="#60a5fa" />
      <circle cx="280" cy="175" r="12" fill="#22c55e" opacity="0.7" />
      <path d="M175 95 L185 75 L195 95 Z" fill="#fbbf24" />
    </svg>
  );
}
