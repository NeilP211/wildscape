import { resilientFetch } from "@/lib/fetcher";
import { cached, disabled, type Cached } from "@/lib/cache";
import { env, hasKey, DISABLED_NOTES } from "@/lib/env";
import { bboxAround, haversineKm } from "@/lib/geo";
import type { FireItem } from "@/types/conditions";

export async function getFires(
  lat: number,
  lng: number,
  radiusKm = 120,
): Promise<Cached<FireItem[]>> {
  if (!hasKey("FIRMS_MAP_KEY")) {
    return disabled<FireItem[]>([], DISABLED_NOTES.FIRMS_MAP_KEY);
  }
  const b = bboxAround({ lat, lng }, radiusKm);
  const area = `${b.west.toFixed(3)},${b.south.toFixed(3)},${b.east.toFixed(3)},${b.north.toFixed(3)}`;

  return cached<FireItem[]>({
    key: `firms:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusKm}`,
    ttlMs: 10 * 60_000,
    attribution: "Active fire data: NASA FIRMS",
    fallback: [],
    fetcher: async () => {
      const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${env.FIRMS_MAP_KEY}/VIIRS_SNPP_NRT/${area}/2`;
      const csv = await resilientFetch<string>(url, { timeoutMs: 9000, accept: "text" });
      if (csv.includes("Invalid MAP_KEY") || csv.includes("exceeded")) {
        throw new Error("FIRMS key invalid or rate limited");
      }
      const lines = csv.trim().split(/\r?\n/);
      if (lines.length < 2) return [];
      const header = lines[0].split(",");
      const idx = (name: string) => header.indexOf(name);
      const iLat = idx("latitude");
      const iLng = idx("longitude");
      const iBright = idx("bright_ti4");
      const iFrp = idx("frp");
      const iConf = idx("confidence");
      const iDate = idx("acq_date");
      const iTime = idx("acq_time");

      return lines
        .slice(1)
        .map((line) => {
          const c = line.split(",");
          const flat = parseFloat(c[iLat]);
          const flng = parseFloat(c[iLng]);
          return {
            lat: flat,
            lng: flng,
            distanceKm: haversineKm({ lat, lng }, { lat: flat, lng: flng }),
            brightnessK: iBright >= 0 ? parseFloat(c[iBright]) : null,
            frpMw: iFrp >= 0 ? parseFloat(c[iFrp]) : null,
            confidence: iConf >= 0 ? c[iConf] : "n",
            acquiredAt: `${c[iDate]} ${c[iTime]} UTC`,
          };
        })
        .filter((f) => Number.isFinite(f.lat) && f.distanceKm <= radiusKm)
        .sort((a, b2) => a.distanceKm - b2.distanceKm)
        .slice(0, 100);
    },
  });
}
