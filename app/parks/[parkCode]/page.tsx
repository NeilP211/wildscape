import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getPark, getParks } from "@/lib/catalog";
import { ParkHero } from "@/components/park/park-hero";
import { ConditionsStrip } from "@/components/park/conditions-strip";
import { OverviewSection } from "@/components/park/overview-section";
import { GallerySection } from "@/components/park/gallery-section";
import { ActivitiesSection } from "@/components/park/activities-section";
import { WildlifeSection } from "@/components/park/wildlife-section";
import { StaySection } from "@/components/park/stay-section";
import { GettingThereSection } from "@/components/park/getting-there-section";
import { BestTimeSection } from "@/components/park/best-time-section";
import { ParkCard } from "@/components/park-card";

export function generateStaticParams() {
  return getParks().map((p) => ({ parkCode: p.parkCode }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ parkCode: string }> },
): Promise<Metadata> {
  const { parkCode } = await params;
  const park = getPark(parkCode);
  if (!park) return { title: "Park not found" };
  return {
    title: park.fullName,
    description: park.description?.slice(0, 160) || `Plan your visit to ${park.fullName}.`,
    openGraph: {
      title: park.fullName,
      description: park.description?.slice(0, 200),
      images: park.images[0]?.url ? [{ url: park.images[0].url }] : undefined,
    },
  };
}

const NAV = [
  ["conditions", "Conditions"],
  ["overview", "Overview"],
  ["gallery", "Gallery"],
  ["activities", "Things to do"],
  ["wildlife", "Wildlife"],
  ["stay", "Stay & fees"],
  ["getting-there", "Getting there"],
  ["best-time", "Best time"],
];

export default async function ParkDetailPage(
  { params }: { params: Promise<{ parkCode: string }> },
) {
  const { parkCode } = await params;
  const park = getPark(parkCode);
  if (!park) notFound();

  const related = getParks()
    .filter((p) => p.parkCode !== park.parkCode && p.states.some((s) => park.states.includes(s)))
    .slice(0, 4);

  return (
    <div>
      <ParkHero park={park} />

      {/* In-page section nav */}
      <nav className="sticky top-16 z-30 border-b border-border bg-bg/85 backdrop-blur">
        <div className="container-page flex gap-1 overflow-x-auto py-2">
          {NAV.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm text-ink-soft hover:bg-surface-2 hover:text-ink"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      <div className="container-page space-y-14 py-10">
        <section id="conditions" className="scroll-mt-28">
          <h2 className="mb-4 font-display text-2xl font-semibold text-ink md:text-3xl">Today&apos;s conditions</h2>
          <ConditionsStrip parkCode={park.parkCode} />
        </section>

        <OverviewSection parkCode={park.parkCode} description={park.description} />
        <GallerySection parkCode={park.parkCode} />
        <ActivitiesSection parkCode={park.parkCode} />
        <WildlifeSection parkCode={park.parkCode} />
        <StaySection park={park} />
        <GettingThereSection park={park} />
        <BestTimeSection park={park} />

        {related.length > 0 ? (
          <section>
            <h2 className="mb-4 font-display text-2xl font-semibold text-ink md:text-3xl">Nearby units</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ParkCard key={p.parkCode} park={p} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="border-t border-border pt-6">
          <Link href="/parks" className="text-sm font-medium text-primary hover:underline">
            &larr; Back to the Atlas
          </Link>
        </div>
      </div>
    </div>
  );
}
