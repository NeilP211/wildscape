# Wildscape - Decisions & Assumptions

A running log of product, design, data, and architecture decisions, with the
reasoning behind each. Newest sections appended as the build progresses.

## Process

- **No brainstorming/clarifying questions.** The brief explicitly says to build
  autonomously and never ask. User instructions outrank the default
  "brainstorm first" skill, so every product/design/data choice is made here
  with a bias toward the more capable, robust, beautiful option.
- **Graceful degradation is the prime directive.** Every external source follows
  `real call -> cache -> labeled fallback`. A missing key disables exactly one
  feature with a friendly note; it never breaks the build or the app. This even
  extends to our own infra: if `better-sqlite3` fails to load, the cache falls
  back to an in-memory store.
- **Verify real API shapes at build time.** Before writing source modules, a
  14-agent research pass fetched live responses from every API and recorded the
  exact field names, auth, and gotchas in `docs/api-research.json`. Source
  modules are written against those verified shapes, not from memory.

## Stack

- **Next.js 16.2.9 (App Router) + React 19 + TypeScript.** Scaffolded via
  create-next-app. Next 16 makes `params`/`searchParams`/`headers()`/`cookies()`
  async (must await), GET route handlers are uncached by default, and Turbopack
  is the default bundler. We did NOT enable Cache Components, so we manage all
  caching ourselves in SQLite.
- **Tailwind CSS v4** (CSS-first `@theme` config in `globals.css`, no JS config
  file). Class-based dark mode via `@custom-variant`. Design tokens are CSS
  variables so light/dark switch cleanly.
- **TanStack Query v5** on the client for caching, retries, and loading/error
  states on every live-data section.
- **better-sqlite3** server cache with TTLs (static park data: days; weather:
  ~15 min; alerts/fires: ~10 min). Falls back to in-memory if native build is
  unavailable.
- **MapLibre GL JS 5.24** with keyless OpenStreetMap raster tiles by default;
  MapTiler vector tiles when a key is present (served via a server proxy so the
  key never reaches the browser). Keyless demotiles glyphs are added to the OSM
  style so cluster-count labels still render.
- **Recharts 3** for interactive charts.

## Architecture

- **All external calls go through server-side Route Handlers** (`app/api/*`).
  Keys stay server-only; responses are normalized and cached. The browser only
  ever sees booleans about which features are enabled (`/api/health`).
- **`lib/sources/*`**: one normalized module per external API.
- **`lib/cache`**: `cached()` wrapper implementing the degradation ladder, plus a
  pluggable SQLite/memory backend.
- **`lib/fetcher.ts`**: resilient fetch (timeout via AbortController, bounded
  retries with backoff, polite default User-Agent required by NWS/Wikimedia/
  Overpass).
- **Catalog**: a normalized snapshot persisted to `data/catalog.json` so the app
  is fast and works even when NPS is slow. `npm run ingest` refreshes it from
  NPS; `npm run seed` rebuilds the bundled iconic-units seed.

## Data decisions

- **Full NPS units, not just the 63 headline parks.** Verified there are 474
  units total. `unitType` is derived from the NPS `designation`/`fullName` into
  buckets (National Park, National Monument, Historic Site, Recreation Area,
  Seashore, Preserve, Battlefield, Parkway, River & Trail, Heritage Area, etc.).
- **`region`** is derived from the first state code for Insights/filters.
- **NPS quirks handled**: envelope `total`/`limit`/`start` are strings; `images`
  is an array (no scalar imageUrl); `states` is a comma string; `latLong` is a
  formatted string while `latitude`/`longitude` are separate strings.
- **Catalog seed.** The shared NPS DEMO_KEY stayed rate-saturated during the
  build, so the shipped catalog is a research-sourced seed of all 63 National
  Parks plus 6 other iconic units (67 total; accurate codes, designations,
  states, coordinates; concise factual descriptions; no photos). The full
  474-unit catalog with photos is produced by `npm run ingest` once any NPS key
  is available. We did NOT auto-register an NPS account against the user's email
  (an outward, account-creating action).

## Design

- Editorial, outdoorsy-premium: deep pine greens, warm sand neutrals, off-white
  surfaces, charcoal (not pure black) text, canyon-orange accent. Full dark mode.
- Fraunces (serif display) + Inter (sans body) + JetBrains Mono, via next/font.
- Soft-shadowed cards, image hover-zoom, sticky translucent nav, shimmer
  skeletons, scroll-reveal honoring `prefers-reduced-motion`, a11y skip link.

## Module build notes

- **Images.** Hero and card images (NPS/known hosts) use the Next image
  optimizer; gallery/wildlife images (Wikimedia, iNaturalist, GBIF) are served
  `unoptimized` because Wikimedia rejects the optimizer's server-side
  User-Agent (returns 400). `<SmartImage>` falls back to a gradient on any error.
- **Map.** MapLibre with keyless OSM raster tiles plus the keyless MapLibre
  demotiles glyph endpoint so cluster-count labels render without a key. A
  server-proxied MapTiler vector style is on the backlog.
- **Finder scoring.** Deterministic weighted blend of distance, activity match,
  seasonal fit, region, and crowd. Crowd comes from real NPS visitation; drive
  times are refined for the ~45 nearest candidates via OSRM, with a haversine
  estimate fallback. Every result exposes its component breakdown.
- **Trip planner / passport** persist to localStorage via `useSyncExternalStore`
  stores (multiple trips; visited/wishlist with ratings/notes/dates). Gap
  suggestions use an ellipse heuristic (detour distance) and prefer National
  Parks, fully deterministic.
- **Real data sourcing.** Visitation figures and the 63-National-Park seed
  (codes, states, coordinates, descriptions) were produced by research
  subagents from Wikipedia/NPS and bundled, so the app is rich out of the box.
- **Catalog.** The shared NPS DEMO_KEY stayed rate-saturated during the build,
  so the shipped catalog is the bundled 63-NP-plus-key-units seed (67 units, all
  with coordinates, 62 with visitation). `npm run ingest` with any NPS key
  swaps in the full ~474-unit catalog with photos.
- **Lint.** Next 16's `react-hooks/set-state-in-effect` and `react-hooks/refs`
  rules were satisfied by refactoring (callback ref updated in an effect, menu
  closed on click rather than in an effect) or scoped disables on legitimate
  derived-state resets.
