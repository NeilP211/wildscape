# Wildscape - Backlog

Tracks remaining work toward the Definition of Done, then ongoing quality.

## Modules (Definition of Done)

- [x] Phase 0: scaffold, design tokens, source/cache architecture, catalog ingestion, runnable shell
- [x] Module 1: Park Atlas (card grid + clustered map, fuzzy search, filters, near-me)
- [x] Module 2: Park Detail (hero, live conditions strip, good-to-visit badge, webcams, gallery, things to do/trails, wildlife, stay & fees, getting there, best time)
- [x] Module 3: Interactive full-screen Map (layers, drive-time, shareable URL state)
- [x] Module 4: Trip Planner (multi-park itinerary, OSRM legs, route draw, gap suggestions, persist + export)
- [x] Module 5: Smart Finder & Recommendations (rule-based scoring, "why ranked", compare view)
- [x] Module 6: Parks Passport (visited/wishlist, ratings, notes, stats, badges, personal map)
- [x] Module 7: Insights / Data Viz (visitation, fees, unit type, regions, beat-the-crowds)

## Source modules (one normalized module per API)

- [x] NPS (alerts, campgrounds, thingstodo, visitorcenters, webcams; catalog via ingest)
- [x] Open-Meteo forecast + air quality
- [x] NWS weather.gov (forecast + alerts)
- [x] USGS earthquakes
- [x] GBIF biodiversity + species richness
- [x] iNaturalist recent observations
- [x] OSRM routing (route + table matrix) with haversine fallback
- [x] sunrise-sunset + local moon phase
- [x] Wikipedia summary + media gallery
- [x] Overpass trails/peaks/water
- [x] NASA FIRMS active fires (key-gated)
- [x] eBird recent birds (key-gated)
- [x] RIDB campgrounds + booking links (key-gated)

## Cross-cutting / DoD checklist

- [x] Loading/empty/error states on every live-data section
- [x] Responsive + dark mode across all pages
- [x] WCAG-AA foundations: alt text, focus states, keyboard nav, ARIA on map/menus, skip link
- [x] No console errors (verified across all routes)
- [x] Vitest unit tests (40) + Playwright e2e (4) on key flows
- [x] GitHub Actions CI: typecheck + lint + tests + build + e2e
- [x] PWA: installable manifest, offline shell, cached catalog (service worker)
- [x] README, DECISIONS, BACKLOG complete and accurate
- [ ] Lighthouse 90+ perf & a11y (verify with a real Lighthouse run on deploy)
- [ ] Full 474-unit NPS catalog (run `npm run ingest` with a key; ships with the 63 National Parks + key units seed)

## Stretch backlog (pull from here when DoD is met)

- [x] Per-park "tonight's stargazing score" (moon + cloud + air quality; light pollution not modeled)
- [x] OG share-cards for parks (dynamic ImageResponse)
- [x] Keyboard command palette (Cmd/Ctrl+K)
- [x] Comparison view (2-3 parks side by side from the Finder)
- [ ] Trail elevation profiles
- [ ] Offline map tiles for a saved trip
- [ ] Light-pollution dataset for the stargazing score
- [ ] Alert subscriptions
- [ ] Multi-language
- [ ] Trip photo links
- [ ] Generated "ranger recommendations" guide per park from real data
- [ ] Accessibility/wheelchair-route info
- [ ] Seasonal wildlife calendars
- [ ] OG share-cards for trips
- [ ] Theming presets
- [ ] More e2e coverage
- [ ] Performance budget in CI
- [ ] Caching analytics page
- [ ] Server-proxied MapTiler vector style (keep key server-side)
