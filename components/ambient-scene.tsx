import { Bear, Bird, Deer, Fish, PineTree } from "./critters";

const TREE = "#2c8a80";
const ANIMAL = "#1f7a70";

/** A faint forest + wildlife pattern tiled across the whole background, behind
 *  all content, so every bare area feels alive. pointer-events-none. */
export function AmbientScene() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 select-none opacity-[0.16] dark:opacity-[0.3]"
    >
      <svg className="h-full w-full">
        <defs>
          {/* One 460x460 tile = a little forest scene with wildlife. */}
          <pattern id="ws-forest" width="460" height="460" patternUnits="userSpaceOnUse">
            <PineTree x={50} y={150} s={1.1} color={TREE} />
            <PineTree x={92} y={160} s={1.5} color={TREE} />
            <PineTree x={130} y={152} s={1} color={TREE} />
            <PineTree x={360} y={120} s={1.3} color={TREE} />
            <PineTree x={400} y={128} s={1} color={TREE} />
            <PineTree x={210} y={420} s={1.2} color={TREE} />
            <PineTree x={250} y={430} s={0.95} color={TREE} />
            <PineTree x={420} y={420} s={1.1} color={TREE} />

            <Deer x={280} y={300} s={1.1} color={ANIMAL} />
            <Bear x={70} y={350} s={1.1} color={ANIMAL} />
            <Bird x={150} y={70} s={1.1} color={ANIMAL} />
            <Bird x={195} y={56} s={1.4} color={ANIMAL} />
            <Bird x={245} y={74} s={1} color={ANIMAL} />
            <Fish x={400} y={300} s={1.1} color={ANIMAL} />

            {/* animal tracks */}
            <g fill={ANIMAL}>
              <circle cx="330" cy="370" r="3.4" />
              <circle cx="323" cy="363" r="1.8" />
              <circle cx="330" cy="360" r="1.8" />
              <circle cx="337" cy="363" r="1.8" />
              <circle cx="350" cy="385" r="3.4" />
              <circle cx="343" cy="378" r="1.8" />
              <circle cx="350" cy="375" r="1.8" />
              <circle cx="357" cy="378" r="1.8" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ws-forest)" />
      </svg>
    </div>
  );
}
