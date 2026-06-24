import Link from "next/link";

const DATA_SOURCES = [
  { label: "National Park Service", href: "https://www.nps.gov/subjects/developer/index.htm" },
  { label: "Open-Meteo", href: "https://open-meteo.com/" },
  { label: "NWS", href: "https://www.weather.gov/documentation/services-web-api" },
  { label: "USGS", href: "https://earthquake.usgs.gov/" },
  { label: "GBIF", href: "https://www.gbif.org/" },
  { label: "iNaturalist", href: "https://www.inaturalist.org/" },
  { label: "OpenStreetMap", href: "https://www.openstreetmap.org/copyright" },
  { label: "Wikipedia", href: "https://www.wikipedia.org/" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="container-page grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold text-ink">Wildscape</p>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Discover, understand, and plan trips to all of America&apos;s national
            park units, with live conditions and real data woven together.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Explore</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link href="/parks" className="hover:text-ink">Park Atlas</Link></li>
            <li><Link href="/map" className="hover:text-ink">Interactive Map</Link></li>
            <li><Link href="/finder" className="hover:text-ink">Smart Finder</Link></li>
            <li><Link href="/trip" className="hover:text-ink">Trip Planner</Link></li>
            <li><Link href="/insights" className="hover:text-ink">Insights</Link></li>
            <li><Link href="/finder" className="hover:text-ink">Smart Finder</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink">Data sources</p>
          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-soft">
            {DATA_SOURCES.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-faint sm:flex-row">
          <p>Built with public open data. Not affiliated with the National Park Service.</p>
          <p>Map data &copy; OpenStreetMap contributors</p>
        </div>
      </div>
    </footer>
  );
}
