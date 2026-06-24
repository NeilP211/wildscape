/** Flat WPA-poster wildlife + trees, drawn as simple silhouettes. Each renders
 *  a <g> meant to live inside an <svg>; pass x/y/scale/color to place it. */

interface CritterProps {
  x: number;
  y: number;
  s?: number;
  color: string;
}

export function PineTree({ x, y, s = 1, color }: CritterProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} aria-hidden="true">
      <rect x="-1.6" y="-7" width="3.2" height="7" fill="#56371f" />
      <path d="M0,-34 L13,-7 L-13,-7 Z" />
      <path d="M0,-46 L10.5,-22 L-10.5,-22 Z" />
      <path d="M0,-56 L8,-37 L-8,-37 Z" />
    </g>
  );
}

export function Bird({ x, y, s = 1, color }: CritterProps) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-11,0 Q-5.5,-7 0,-1 Q5.5,-7 11,0"
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      aria-hidden="true"
    />
  );
}

export function Bear({ x, y, s = 1, color }: CritterProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} aria-hidden="true">
      <rect x="-15" y="-9" width="6" height="9" rx="2" />
      <rect x="-6" y="-9" width="6" height="9" rx="2" />
      <rect x="4" y="-9" width="6" height="9" rx="2" />
      <rect x="11" y="-9" width="6" height="9" rx="2" />
      <rect x="-18" y="-24" width="34" height="17" rx="9" />
      <circle cx="21" cy="-22" r="8.5" />
      <circle cx="17" cy="-30" r="3" />
      <circle cx="25" cy="-30" r="3" />
      <ellipse cx="28" cy="-19" rx="3.5" ry="2.6" />
    </g>
  );
}

export function Deer({ x, y, s = 1, color }: CritterProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden="true">
      <g fill={color}>
        <rect x="-13" y="-15" width="2.6" height="15" />
        <rect x="-7" y="-15" width="2.6" height="15" />
        <rect x="6" y="-15" width="2.6" height="15" />
        <rect x="11.5" y="-15" width="2.6" height="15" />
        <rect x="-15" y="-28" width="29" height="13" rx="6" />
        <path d="M-15,-26 l-4,-3 l1,6 z" />
        <path d="M8,-27 L15,-27 L20,-43 L14,-43 Z" />
        <ellipse cx="20" cy="-45" rx="6.5" ry="4" transform="rotate(-20 20 -45)" />
        <path d="M15,-48 l-3,-6 l4.5,2 z" />
      </g>
      <path
        d="M22,-49 l1,-9 M23,-54 l5,-1 M23,-58 l3,-3 M21,-49 l-3,-7"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Fish({ x, y, s = 1, color }: CritterProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-22)`} fill={color} aria-hidden="true">
      <ellipse cx="0" cy="0" rx="9" ry="4.4" />
      <path d="M7,-3 l7,-4.5 l-1,9 z" />
    </g>
  );
}

export function Duck({ x, y, s = 1, color }: CritterProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} aria-hidden="true">
      <ellipse cx="0" cy="0" rx="9" ry="4" />
      <circle cx="7.5" cy="-5" r="3.6" />
      <path d="M10.5,-5 l4.5,1.2 l-4.5,1.2 z" />
    </g>
  );
}
