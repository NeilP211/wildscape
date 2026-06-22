import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import { bboxAround, polylineKm } from "@/lib/geo";

export interface Trail {
  id: number;
  name: string;
  lengthKm: number;
  difficulty: string;
  kind: string;
}
export interface Peak {
  name: string;
  eleM: number | null;
  lat: number;
  lng: number;
}
export interface TrailsBundle {
  trails: Trail[];
  peaks: Peak[];
  viewpoints: { name: string; lat: number; lng: number }[];
  waterCount: number;
}

interface OverpassEl {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
  geometry?: { lat: number; lon: number }[];
}
interface OverpassResp {
  elements: OverpassEl[];
}

const SAC_DIFFICULTY: Record<string, string> = {
  hiking: "Easy",
  mountain_hiking: "Moderate",
  demanding_mountain_hiking: "Hard",
  alpine_hiking: "Very hard",
  demanding_alpine_hiking: "Expert",
  difficult_alpine_hiking: "Expert",
};

export async function getTrails(
  lat: number,
  lng: number,
  radiusKm = 12,
): Promise<Cached<TrailsBundle>> {
  const b = bboxAround({ lat, lng }, radiusKm);
  // Overpass bbox order is (south,west,north,east).
  const bbox = `(${b.south},${b.west},${b.north},${b.east})`;
  const ql =
    `[out:json][timeout:25];(` +
    `way["highway"="path"]${bbox};` +
    `way["highway"="footway"]${bbox};` +
    `relation["route"="hiking"]${bbox};` +
    `node["natural"="peak"]${bbox};` +
    `way["natural"="water"]${bbox};` +
    `node["tourism"="viewpoint"]${bbox};` +
    `);out geom;`;

  return cached<TrailsBundle>({
    key: `osm:trails:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusKm}`,
    ttlMs: 7 * 24 * 3600_000,
    attribution: "Trail data © OpenStreetMap contributors (ODbL)",
    fallback: { trails: [], peaks: [], viewpoints: [], waterCount: 0 },
    fetcher: async () => {
      const r = await resilientFetch<OverpassResp>("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: `data=${encodeURIComponent(ql)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        timeoutMs: 25000,
      });
      const trails: Trail[] = [];
      const peaks: Peak[] = [];
      const viewpoints: { name: string; lat: number; lng: number }[] = [];
      let waterCount = 0;

      for (const el of r.elements || []) {
        const t = el.tags || {};
        if ((el.type === "way" && (t.highway === "path" || t.highway === "footway")) || (el.type === "relation" && t.route === "hiking")) {
          const pts = (el.geometry || []).map((g) => ({ lat: g.lat, lng: g.lon }));
          const lengthKm = pts.length > 1 ? polylineKm(pts) : 0;
          if (!t.name && lengthKm < 0.3) continue; // skip tiny unnamed fragments
          trails.push({
            id: el.id,
            name: t.name || (t.route === "hiking" ? "Hiking route" : "Unnamed path"),
            lengthKm,
            difficulty: SAC_DIFFICULTY[t.sac_scale] || "Easy",
            kind: t.route === "hiking" ? "route" : t.highway || "path",
          });
        } else if (el.type === "node" && t.natural === "peak" && el.lat != null && el.lon != null) {
          peaks.push({ name: t.name || "Peak", eleM: t.ele ? parseFloat(t.ele) : null, lat: el.lat, lng: el.lon });
        } else if (el.type === "node" && t.tourism === "viewpoint" && el.lat != null && el.lon != null) {
          viewpoints.push({ name: t.name || "Viewpoint", lat: el.lat, lng: el.lon });
        } else if (el.type === "way" && t.natural === "water") {
          waterCount++;
        }
      }

      trails.sort((a, b2) => {
        const an = a.name !== "Unnamed path" ? 0 : 1;
        const bn = b2.name !== "Unnamed path" ? 0 : 1;
        if (an !== bn) return an - bn;
        return b2.lengthKm - a.lengthKm;
      });
      peaks.sort((a, b2) => (b2.eleM ?? 0) - (a.eleM ?? 0));

      return {
        trails: trails.slice(0, 80),
        peaks: peaks.slice(0, 25),
        viewpoints: viewpoints.slice(0, 25),
        waterCount,
      };
    },
  });
}
