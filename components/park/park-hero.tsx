import Link from "next/link";
import { SmartImage } from "@/components/ui/smart-image";
import { Badge } from "@/components/ui/badge";
import { PassportButton } from "@/components/passport/passport-button";
import { buttonClasses } from "@/components/ui/button";
import { stateNames } from "@/lib/us-states";
import type { Park } from "@/types/park";

export function ParkHero({ park }: { park: Park }) {
  const hero = park.images[0];
  return (
    <section className="relative h-[58vh] min-h-[420px] w-full overflow-hidden">
      <SmartImage
        src={hero?.url}
        alt={hero?.altText || park.fullName}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
      <div className="container-page absolute inset-x-0 bottom-0">
        <div className="max-w-3xl pb-8 text-white">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent" className="bg-white/15 text-white backdrop-blur">
              {park.designation || park.unitType}
            </Badge>
            <span className="text-sm text-white/80">{stateNames(park.states)}</span>
          </div>
          <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.75rem)] font-semibold leading-tight">
            {park.fullName}
          </h1>
          {park.description ? (
            <p className="mt-3 max-w-2xl text-base text-white/85 line-clamp-3">{park.description}</p>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-3">
            <PassportButton parkCode={park.parkCode} parkName={park.fullName} />
            <Link href={`/trip?add=${park.parkCode}`} className={buttonClasses("secondary", "md", "bg-white/15 text-white backdrop-blur hover:bg-white/25")}>
              Add to trip
            </Link>
            {park.url ? (
              <a
                href={park.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("ghost", "md", "text-white hover:bg-white/15")}
              >
                Official NPS site &rarr;
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
