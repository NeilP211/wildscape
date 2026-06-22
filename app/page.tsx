import Link from "next/link";
import { getParks, loadCatalog } from "@/lib/catalog";
import { ParkCard } from "@/components/park-card";
import { Reveal } from "@/components/reveal";
import { buttonClasses } from "@/components/ui/button";

const MODULES = [
  { href: "/parks", emoji: "🧭", title: "Park Atlas", body: "Search and filter every NPS unit, synced between a card grid and a clustered map." },
  { href: "/map", emoji: "🗺️", title: "Interactive Map", body: "All units clustered, with live fire, air-quality, and drive-time layers." },
  { href: "/finder", emoji: "✨", title: "Smart Finder", body: "A transparent, rule-based engine ranks parks for your trip. No black boxes." },
  { href: "/trip", emoji: "🚗", title: "Trip Planner", body: "Build a multi-park route with real driving times and date-aware forecasts." },
  { href: "/passport", emoji: "📔", title: "Parks Passport", body: "Track visits and wishlists, earn badges, and watch your personal map fill in." },
  { href: "/insights", emoji: "📊", title: "Insights", body: "Visitation trends, fees, biodiversity, and best-time-to-visit, all interactive." },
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
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-pine-900 via-pine-800 to-pine-950" />
        <div
          className="absolute inset-0 -z-10 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, rgba(231,211,173,0.4) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(199,93,44,0.35) 0, transparent 45%)",
          }}
        />
        <div className="container-page relative py-24 md:py-32">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-canyon-300">
              {meta.count} national park units, one place
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[1.02] tracking-tight text-sand-50">
              Every wild place, woven into one living map.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-sand-100/80">
              Wildscape brings together the National Park Service catalog with
              live weather, alerts, wildlife sightings, and trails, so you can
              find, understand, and plan your next trip with confidence.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/parks" className={buttonClasses("primary", "lg", "bg-canyon-500 text-white hover:bg-canyon-600")}>
                Explore the Atlas
              </Link>
              <Link href="/finder" className={buttonClasses("outline", "lg", "border-sand-100/30 text-sand-50 hover:bg-white/10")}>
                Find my park
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <dl className="mt-16 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/15 pt-8">
              <div>
                <dt className="text-sm text-sand-100/70">Park units</dt>
                <dd className="font-display text-3xl font-semibold text-sand-50">{meta.count}</dd>
              </div>
              <div>
                <dt className="text-sm text-sand-100/70">States & territories</dt>
                <dd className="font-display text-3xl font-semibold text-sand-50">{stateCount}</dd>
              </div>
              <div>
                <dt className="text-sm text-sand-100/70">Live data feeds</dt>
                <dd className="font-display text-3xl font-semibold text-sand-50">10+</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Modules */}
      <section className="container-page py-20">
        <Reveal>
          <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
            Built for the whole journey
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Seven connected tools, from first spark of inspiration to the drive home.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => (
            <Reveal key={m.href} delay={i * 60}>
              <Link
                href={m.href}
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-surface-2 text-2xl">
                  {m.emoji}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink">{m.title}</h3>
                <p className="mt-2 flex-1 text-sm text-ink-soft">{m.body}</p>
                <span className="mt-4 text-sm font-medium text-primary group-hover:underline">
                  Open {m.title} &rarr;
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured parks */}
      {featured.length > 0 ? (
        <section className="container-page py-12">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
                Start with the icons
              </h2>
              <Link href="/parks" className="shrink-0 text-sm font-medium text-primary hover:underline">
                View all units &rarr;
              </Link>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="rounded-3xl border border-border bg-surface p-8 md:p-12">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl">
              Real data, updating as the world does
            </h2>
            <p className="mt-3 max-w-2xl text-ink-soft">
              Every park page synthesizes live feeds into a single &ldquo;good to
              visit?&rdquo; read. When a source is down, Wildscape degrades
              gracefully and tells you so, it never goes dark.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LIVE_DATA.map((d, i) => (
              <Reveal key={d.label} delay={i * 40}>
                <div className="rounded-xl border border-border bg-bg p-4">
                  <p className="text-sm font-medium text-ink">{d.label}</p>
                  <p className="mt-1 text-xs text-ink-faint">{d.source}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
