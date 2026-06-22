import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import { haversineDriveEstimate, haversineKm, type LatLng } from "@/lib/geo";

export interface RouteLeg {
  distanceKm: number;
  durationMin: number;
}
export interface RouteResult {
  distanceKm: number;
  durationMin: number;
  estimated: boolean;
  /** GeoJSON-style [lng, lat] pairs for drawing. */
  geometry: [number, number][];
  legs: RouteLeg[];
}

interface OsrmRouteResp {
  code: string;
  routes: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: { distance: number; duration: number }[];
  }[];
}

function fallbackRoute(coords: LatLng[]): RouteResult {
  const legs: RouteLeg[] = [];
  let distanceKm = 0;
  let durationMin = 0;
  for (let i = 1; i < coords.length; i++) {
    const est = haversineDriveEstimate(coords[i - 1], coords[i]);
    legs.push({ distanceKm: est.distanceKm, durationMin: est.durationMin });
    distanceKm += est.distanceKm;
    durationMin += est.durationMin;
  }
  return {
    distanceKm,
    durationMin,
    estimated: true,
    geometry: coords.map((c) => [c.lng, c.lat]),
    legs,
  };
}

function key(coords: LatLng[]): string {
  return coords.map((c) => `${c.lat.toFixed(3)},${c.lng.toFixed(3)}`).join(";");
}

export async function getRoute(coords: LatLng[]): Promise<Cached<RouteResult>> {
  if (coords.length < 2) {
    return {
      data: { distanceKm: 0, durationMin: 0, estimated: true, geometry: [], legs: [] },
      status: "fallback",
      fetchedAt: new Date().toISOString(),
      ageMs: 0,
      stale: false,
    };
  }

  return cached<RouteResult>({
    key: `osrm:route:${key(coords)}`,
    ttlMs: 7 * 24 * 3600_000,
    attribution: "Routing by OSRM / OpenStreetMap",
    fallback: () => fallbackRoute(coords),
    note: "Showing a straight-line driving estimate (live routing was unavailable).",
    fetcher: async () => {
      const path = coords.map((c) => `${c.lng},${c.lat}`).join(";");
      const url = `https://router.project-osrm.org/route/v1/driving/${path}?overview=full&geometries=geojson&annotations=false`;
      const r = await resilientFetch<OsrmRouteResp>(url, { timeoutMs: 9000 });
      if (r.code !== "Ok" || !r.routes?.[0]) throw new Error(`OSRM ${r.code}`);
      const route = r.routes[0];
      return {
        distanceKm: route.distance / 1000,
        durationMin: route.duration / 60,
        estimated: false,
        geometry: route.geometry.coordinates,
        legs: (route.legs || []).map((l) => ({
          distanceKm: l.distance / 1000,
          durationMin: l.duration / 60,
        })),
      };
    },
  });
}

export interface MatrixResult {
  durationsMin: number[][];
  distancesKm: number[][];
  estimated: boolean;
}

interface OsrmTableResp {
  code: string;
  durations: number[][];
  distances: number[][];
}

function fallbackMatrix(coords: LatLng[]): MatrixResult {
  const n = coords.length;
  const durationsMin: number[][] = [];
  const distancesKm: number[][] = [];
  for (let i = 0; i < n; i++) {
    durationsMin[i] = [];
    distancesKm[i] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) {
        durationsMin[i][j] = 0;
        distancesKm[i][j] = 0;
      } else {
        const est = haversineDriveEstimate(coords[i], coords[j]);
        durationsMin[i][j] = est.durationMin;
        distancesKm[i][j] = est.distanceKm;
      }
    }
  }
  return { durationsMin, distancesKm, estimated: true };
}

export async function getMatrix(coords: LatLng[]): Promise<Cached<MatrixResult>> {
  if (coords.length < 2) {
    return {
      data: fallbackMatrix(coords),
      status: "fallback",
      fetchedAt: new Date().toISOString(),
      ageMs: 0,
      stale: false,
    };
  }
  return cached<MatrixResult>({
    key: `osrm:table:${key(coords)}`,
    ttlMs: 7 * 24 * 3600_000,
    attribution: "Routing by OSRM / OpenStreetMap",
    fallback: () => fallbackMatrix(coords),
    fetcher: async () => {
      const path = coords.map((c) => `${c.lng},${c.lat}`).join(";");
      const url = `https://router.project-osrm.org/table/v1/driving/${path}?annotations=duration,distance`;
      const r = await resilientFetch<OsrmTableResp>(url, { timeoutMs: 9000 });
      if (r.code !== "Ok" || !r.durations) throw new Error(`OSRM ${r.code}`);
      return {
        durationsMin: r.durations.map((row) => row.map((s) => s / 60)),
        distancesKm: (r.distances || []).map((row) => row.map((m) => m / 1000)),
        estimated: false,
      };
    },
  });
}
