import { Bear, Bird, Deer, Duck, Fish, PineTree } from "./critters";

const DARK = "#0d2e2c";
const CREAM = "#f1e7cb";

/** Layered WPA-poster scene: mountains, a blue lake, pine forest, and wildlife.
 *  Fixed poster palette (its own color world) so it reads the same in any theme. */
export function Mountains({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      role="presentation"
    >
      {/* Sun */}
      <circle cx="900" cy="150" r="82" fill="#e0a52e" />
      <g fill="#e0a52e" opacity="0.5">
        <rect x="640" y="108" width="540" height="9" />
        <rect x="640" y="135" width="540" height="9" />
        <rect x="640" y="182" width="540" height="9" />
      </g>

      {/* Birds */}
      <Bird x={300} y={112} s={1.1} color={CREAM} />
      <Bird x={345} y={96} s={1.4} color={CREAM} />
      <Bird x={392} y={116} s={1} color={CREAM} />

      {/* Back range - teal */}
      <path d="M0,300 L150,170 L300,260 L470,150 L660,250 L860,160 L1060,240 L1200,200 L1200,520 L0,520 Z" fill="#1a6b63" />

      {/* Mid range - wood brown */}
      <path d="M0,360 L200,290 L410,352 L610,275 L820,345 L1010,295 L1200,352 L1200,520 L0,520 Z" fill="#8a5a34" />

      {/* Pine forest + a deer on the brown ridge */}
      <PineTree x={86} y={372} s={1.15} color={DARK} />
      <PineTree x={120} y={378} s={1.45} color={DARK} />
      <PineTree x={156} y={373} s={1.1} color={DARK} />
      <PineTree x={1040} y={360} s={1.2} color={DARK} />
      <PineTree x={1078} y={366} s={1.5} color={DARK} />
      <PineTree x={1118} y={360} s={1.1} color={DARK} />
      <Deer x={470} y={352} s={1.5} color={DARK} />

      {/* Far shore - dark teal */}
      <path d="M0,448 L300,406 L620,448 L900,410 L1200,446 L1200,520 L0,520 Z" fill={DARK} />

      {/* A bear + trees on the shore */}
      <Bear x={235} y={452} s={1.5} color={DARK} />
      <PineTree x={690} y={452} s={1.25} color={DARK} />
      <PineTree x={724} y={456} s={1} color={DARK} />

      {/* Lake */}
      <rect x="0" y="462" width="1200" height="58" fill="#3a7ca5" />
      <rect x="0" y="476" width="1200" height="6" fill="#5a9cc0" opacity="0.8" />
      <rect x="0" y="496" width="1200" height="4" fill="#5a9cc0" opacity="0.6" />

      {/* Fish + duck in the lake */}
      <Fish x={520} y={486} s={1.15} color={DARK} />
      <Duck x={960} y={478} s={1.25} color={DARK} />
    </svg>
  );
}
