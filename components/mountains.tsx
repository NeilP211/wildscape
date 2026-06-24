/** Layered flat WPA-poster mountain ranges with a setting sun. Fixed poster
 *  palette (its own color world) so it reads the same in light and dark. */
export function Mountains({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 500"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      role="presentation"
    >
      {/* Sun */}
      <circle cx="880" cy="170" r="92" fill="#e0a52e" />
      {/* Sun rays bands (subtle) */}
      <g fill="#e0a52e" opacity="0.55">
        <rect x="600" y="120" width="560" height="10" />
        <rect x="600" y="150" width="560" height="10" />
        <rect x="600" y="200" width="560" height="10" />
      </g>
      {/* Back range - teal */}
      <path d="M0,300 L150,180 L300,265 L470,150 L660,255 L860,165 L1060,245 L1200,205 L1200,500 L0,500 Z" fill="#1a6b63" />
      {/* Mid range - burnt orange */}
      <path d="M0,365 L200,285 L410,355 L610,270 L820,345 L1010,290 L1200,355 L1200,500 L0,500 Z" fill="#cf5b27" />
      {/* Front range - dark teal */}
      <path d="M0,435 L260,372 L520,425 L770,360 L1010,425 L1200,385 L1200,500 L0,500 Z" fill="#0d2e2c" />
    </svg>
  );
}
