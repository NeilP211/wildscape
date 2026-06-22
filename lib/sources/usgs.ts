import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import { haversineKm } from "@/lib/geo";
import type { QuakeItem } from "@/types/conditions";

interface UsgsResp {
  features: {
    id: string;
    properties: { mag: number | null; place: string; time: number; url: string; title: string };
    geometry: { coordinates: [number, number, number] };
  }[];
}

export async function getQuakes(
  lat: number,
  lng: number,
  radiusKm = 300,
  minMag = 2.5,
): Promise<Cached<QuakeItem[]>> {
  return cached<QuakeItem[]>({
    key: `usgs:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusKm}:${minMag}`,
    ttlMs: 10 * 60_000,
    attribution: "Earthquake data by USGS",
    fallback: [],
    fetcher: async () => {
      const url =
        `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson` +
        `&latitude=${lat}&longitude=${lng}&maxradiuskm=${radiusKm}&minmagnitude=${minMag}` +
        `&orderby=time&limit=20`;
      const r = await resilientFetch<UsgsResp>(url, { timeoutMs: 8000 });
      return (r.features || []).map((f) => {
        const [qlng, qlat, depth] = f.geometry.coordinates;
        return {
          id: f.id,
          mag: f.properties.mag,
          place: f.properties.place || f.properties.title,
          time: f.properties.time,
          url: f.properties.url,
          depthKm: depth ?? null,
          distanceKm: haversineKm({ lat, lng }, { lat: qlat, lng: qlng }),
        };
      });
    },
  });
}
