# Wildscape - Backlog

Tracks remaining work toward the Definition of Done, then ongoing quality.

## Modules (Definition of Done)

- [x] Phase 0: scaffold, design tokens, source/cache architecture, catalog ingestion, runnable shell
- [ ] Module 1: Park Atlas (card grid + clustered map, fuzzy search, filters, near-me)
- [ ] Module 2: Park Detail (hero, live conditions strip, good-to-visit badge, webcams, gallery, things to do/trails, wildlife, stay & fees, getting there, best time)
- [ ] Module 3: Interactive full-screen Map (layers, drive-time, shareable URL state)
- [ ] Module 4: Trip Planner (multi-park itinerary, OSRM legs, route draw, gap suggestions, persist + export)
- [ ] Module 5: Smart Finder & Recommendations (rule-based scoring, "why ranked", compare view)
- [ ] Module 6: Parks Passport (visited/wishlist, ratings, notes, stats, badges, personal map)
- [ ] Module 7: Insights / Data Viz (visitation, fees, area, elevation, climate, biodiversity)

## Source modules (one normalized module per API)

- [ ] NPS (parks, alerts, campgrounds, thingstodo, visitorcenters, fees, webcams, multimedia)
- [ ] Open-Meteo forecast + air quality
- [ ] NWS weather.gov (forecast + alerts)
- [ ] USGS earthquakes
- [ ] GBIF biodiversity + species richness
- [ ] iNaturalist recent observations
- [ ] OSRM routing (route + table matrix) with haversine fallback
- [ ] sunrise-sunset + local moon phase
- [ ] Wikipedia summary + media gallery (+ Commons license)
- [ ] Overpass trails/peaks/water
- [ ] NASA FIRMS active fires (key-gated)
- [ ] eBird recent birds (key-gated)
- [ ] RIDB campgrounds + booking links (key-gated)

## Cross-cutting / DoD checklist

- [ ] Loading/empty/error states on every live-data section
- [ ] Responsive + dark mode across all pages
- [ ] WCAG-AA: alt text, focus states, keyboard nav, ARIA on map/menus, contrast
- [ ] Lighthouse 90+ perf & a11y
- [ ] No console errors
- [ ] Vitest unit tests + Playwright e2e on key flows
- [ ] GitHub Actions CI: typecheck + lint + tests + build
- [ ] PWA: installable, offline shell, cached catalog
- [ ] README, DECISIONS, BACKLOG complete and accurate

## Stretch backlog (pull from here when DoD is met)

- Trail elevation profiles
- Offline map tiles for a saved trip
- Per-park "tonight's stargazing score" (moon + cloud + light-pollution + alerts)
- Alert subscriptions
- Multi-language
- Trip photo links
- Generated "ranger recommendations" guide per park from real data
- Accessibility/wheelchair-route info
- Seasonal wildlife calendars
- Comparison matrix view
- OG share-cards for parks and trips
- Keyboard command palette
- Theming presets
- More e2e coverage
- Performance budget in CI
- Caching analytics page
