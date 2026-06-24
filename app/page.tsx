import Link from "next/link";
import { getParks, loadCatalog } from "@/lib/catalog";
import { ParkCard } from "@/components/park-card";
import { Reveal } from "@/components/reveal";
import { Mountains } from "@/components/mountains";
import { buttonClasses } from "@/components/ui/button";

const MODULES = [
  { href: "/parks", emoji: "🧭", title: "Park Atlas", body: "Search and filter every wild unit, synced between a card grid and a clustered map." },
  { href: "/map", emoji: "🗺️", title: "Interactive Map", body: "Every unit clustered, with live fire, air-quality, and drive-time layers." },
  { href: "/finder", emoji: "✨", title: "Smart Finder", body: "A transparent, rule-based engine ranks parks for your trip. No black boxes." },
  { href: "/trip", emoji: "🚗", title: "Trip Planner", body: "Build a multi-park route with real driving times and date-aware forecasts." },
  { href: "/insights", emoji: "📊", title: "Insights", body: "Visitation trends, fees, and best-time-to-visit, all interactive." },
];

const LIVE_DATA = [
  { label: "Current weather & 7-day forecast", source: "Open-Meteo" },
  { label: "Alerts, closures & warnings", source: "NPS + NWS" },
  { label: "Active wildfires nearby", source: "NASA FIRMS" },
  { label: "Recent earthquakes", source: "USGS" },
  { label: "Air quality & UV index", source: "Open-Meteo" },
  { label: "Wildlife & recent sightings", source: "GBIF + iNaturalist" },
  { label: "Sunrise, sunset & moon phase", source: "Computed + sunrise-sunset" },
  { label: "Trails, peaks & water", source: "OpenStreetMap" },
];

export default function HomePage() {
  const parks = getParks();
  const meta = loadCatalog().meta;
  const stateCount = new Set(parks.flatMap((p) => p.states)).size;
  const featured = parks.filter((p) => p.unitType === "National Park").slice(0, 8);

  return (
    <div>
      {/* Hero */}
      <section className="grain relative overflow-hidden bg-pine-700">
        <Mountains className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] w-full" />
        <div className="container-page relative pb-52 pt-20 md:pb-64 md:pt-28">
          <Reveal>
            <p className="eyebrow text-sm text-gold-300">
              Est. Wildscape &middot; {meta.count} wild units
            </p>
            <h1 className="font-poster mt-5 max-w-4xl text-[clamp(3rem,9vw,7.5rem)] uppercase text-sand-50">
              Explore every<br />wild place
            </h1>
            <p className="mt-6 max-w-xl text-lg text-sand-100/90">
              The National Park Service&apos;s wild side, woven together with live
              weather, alerts, wildlife, and trails. Find it, understand it, plan
              the trip.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/parks" className={buttonClasses("secondary", "lg")}>
                Explore the Atlas
              </Link>
              <Link href="/finder" className={buttonClasses("outline", "lg")}>
                Find my park
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stat band */}
      <section className="border-y-2 border-ink bg-gold">
        <div className="container-page grid grid-cols-3 divide-x-2 divide-ink/30">
          {[
            { n: meta.count, l: "Wild units" },
            { n: stateCount, l: "States & territories" },
            { n: "10+", l: "Live data feeds" },
          ].map((s) => (
            <div key={s.l} className="px-4 py-7 text-center">
              <p className="font-poster text-4xl text-ink md:text-6xl">{s.n}</p>
              <p className="eyebrow mt-1 text-[10px] text-ink/70 md:text-xs">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section className="container-page py-20">
        <Reveal>
          <h2 className="font-poster text-4xl uppercase text-ink md:text-6xl">
            Built for the<br />whole journey
          </h2>
          <div className="mt-3 h-1 w-24 bg-accent" />
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => (
            <Reveal key={m.href} delay={i * 60}>
              <Link
                href={m.href}
                className="poster poster-hover flex h-full flex-col rounded-sm bg-surface p-6"
              >
                <span className="text-3xl">{m.emoji}</span>
                <h3 className="font-display mt-4 text-xl font-bold uppercase tracking-wide text-ink">{m.title}</h3>
                <p className="mt-2 flex-1 text-sm text-ink-soft">{m.body}</p>
                <span className="eyebrow mt-4 text-[11px] text-accent">Open &rarr;</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured parks */}
      {featured.length > 0 ? (
        <section className="container-page py-10">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-poster text-4xl uppercase text-ink md:text-6xl">The icons</h2>
              <Link href="/parks" className="eyebrow shrink-0 text-xs text-accent hover:underline">
                View all &rarr;
              </Link>
            </div>
            <div className="mt-3 h-1 w-24 bg-accent" />
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.parkCode} delay={i * 40}>
                <ParkCard park={p} priority={i < 4} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* Live data */}
      <section className="container-page py-20">
        <div className="grain relative overflow-hidden border-2 border-ink bg-pine-700 p-8 md:p-12">
          <Reveal>
            <h2 className="font-poster relative text-4xl uppercase text-sand-50 md:text-5xl">
              Real data, live
            </h2>
            <p className="relative mt-3 max-w-2xl text-sand-100/85">
              Every park page synthesizes live feeds into one &ldquo;good to
              visit?&rdquo; read. When a source is down, Wildscape degrades
              gracefully and says so. It never goes dark.
            </p>
          </Reveal>
          <div className="relative mt-8 grid gap-px border-2 border-sand-50/20 bg-sand-50/20 sm:grid-cols-2 lg:grid-cols-4">
            {LIVE_DATA.map((d, i) => (
              <Reveal key={d.label} delay={i * 30}>
                <div className="h-full bg-pine-700 p-4">
                  <p className="text-sm font-semibold text-sand-50">{d.label}</p>
                  <p className="eyebrow mt-1 text-[10px] text-gold-300">{d.source}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
