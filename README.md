# Wildscape

### Live: [wildscape-phi.vercel.app](https://wildscape-phi.vercel.app)

A beautiful, data-rich platform for discovering, understanding, and planning
trips to America's national parks, monuments, seashores, and preserves.
Wildscape aggregates many free public APIs into one cohesive, fast experience
with live weather, alerts, wildlife sightings, trails, and more, updating as the
world does. Styled as a vintage WPA national-park poster.

![Wildscape home](docs/screenshots/home.png)

> Graceful degradation is the prime directive: every external API can be down,
> rate-limited, or missing a key, and the app stays up. A missing key disables
> exactly one feature with a friendly note.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/atlas.png" alt="Park Atlas: searchable grid synced with a clustered map" /></td>
    <td width="50%"><img src="docs/screenshots/park-detail.png" alt="Park detail with the live good-to-visit conditions strip" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/finder.png" alt="Smart Finder with transparent rule-based ranking" /></td>
    <td width="50%"><img src="docs/screenshots/map.png" alt="Full-screen clustered interactive map" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/insights.png" alt="Insights: visitation and data visualizations" /></td>
    <td width="50%"></td>
  </tr>
</table>

<sub>Atlas &middot; Park detail &middot; Smart Finder &middot; Interactive Map &middot; Insights</sub>

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: add an NPS key for the full catalog
npm run dev                  # http://localhost:3000
```

The app runs with **zero configuration** thanks to the bundled park catalog and
the many keyless data sources. Add keys (below) to unlock more.

### Load the full catalog

```bash
# With your own free NPS key (recommended):
NPS_API_KEY=xxxxx npm run ingest

# Or with the shared DEMO_KEY (rate-limited, fine for a one-off):
npm run ingest
```

This writes `data/catalog.json` with all ~474 NPS units. The repo already ships
that full catalog (474 units, each with a photo), so you only need this to refresh it.

`npm run seed` is an offline fallback only: it builds `data/catalog.json` from
`data/seed-parks.json` (67 iconic units, no photos) and **overwrites the full
catalog**. Run `npm run ingest` (or `git checkout data/catalog.json`) to get the
full catalog back.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright e2e tests |
| `npm run ingest` | Fetch the full NPS catalog into `data/catalog.json` |
| `npm run seed` | Overwrite `data/catalog.json` with the 67-unit, photo-free offline seed |

## API keys

Only `NPS_API_KEY` matters for core data, and even that has a seed fallback.
Everything else is optional; a missing optional key hides exactly one feature.

| Variable | Required? | Enables | Get it free at |
| --- | --- | --- | --- |
| `NPS_API_KEY` | Recommended | Full live park catalog + alerts/fees/etc. | nps.gov/subjects/developer/get-started.htm |
| `MAPTILER_KEY` | Optional | Crisp vector map tiles (else OSM raster) | maptiler.com/cloud |
| `FIRMS_MAP_KEY` | Optional | NASA active-wildfire layer | firms.modaps.eosdis.nasa.gov/api/map_key |
| `EBIRD_API_KEY` | Optional | Recent bird sightings | ebird.org/api/keygen |
| `RIDB_API_KEY` | Optional | Recreation.gov campgrounds + booking | ridb.recreation.gov |

**Keyless sources** (no setup): Open-Meteo, api.weather.gov, USGS, GBIF,
iNaturalist, OSRM, sunrise-sunset, Wikipedia/Wikimedia, Overpass.

## Architecture

```
app/
  api/*           Server-side aggregation + proxy layer (keys stay secret)
  (routes)        atlas, park detail, map, trip, finder, passport, insights
components/*       UI: cards, nav, map, park sections, charts, primitives
lib/
  sources/*       One normalized module per external API
  cache/          SQLite (better-sqlite3) cache + degradation ladder
  fetcher.ts      Resilient fetch (timeout, retry, User-Agent)
  catalog.ts      Loads + filters the local catalog snapshot
  geo / moon / weather-codes / aqi / scoring   Pure helpers
data/catalog.json Normalized NPS unit catalog (generated)
scripts/          ingest-catalog, build-seed
types/            Shared types
docs/             api-research.json (verified live API shapes)
```

- **Every external call is server-side.** Keys never reach the browser; the
  client only learns which features are enabled via `/api/health`.
- **Caching.** Each source does `real call -> SQLite cache (TTL) -> on failure a
  labeled fallback` (stale cache, then synthetic/empty). TanStack Query layers
  client-side caching, retries, and loading/error states on top.
- **Catalog.** A normalized local snapshot keeps the app fast and resilient to
  NPS slowness.

## Data sources & attribution

Wildscape is built entirely on public open data. Map data is
&copy; OpenStreetMap contributors (ODbL). Wikipedia text is CC BY-SA; image and
observation licenses are shown per item. Wildscape is not affiliated with the
National Park Service.

## License

MIT (code). Data remains under each provider's terms.
