import { resilientFetch } from "@/lib/fetcher";
import { cached, disabled, type Cached } from "@/lib/cache";
import { env, hasKey, DISABLED_NOTES } from "@/lib/env";

export interface BirdSighting {
  speciesCode: string;
  comName: string;
  sciName: string;
  locName: string;
  obsDt: string;
  howMany: number | null;
  lat: number;
  lng: number;
}

export async function getBirds(
  lat: number,
  lng: number,
  radiusKm = 25,
): Promise<Cached<BirdSighting[]>> {
  if (!hasKey("EBIRD_API_KEY")) {
    return disabled<BirdSighting[]>([], DISABLED_NOTES.EBIRD_API_KEY);
  }
  return cached<BirdSighting[]>({
    key: `ebird:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusKm}`,
    ttlMs: 60 * 60_000,
    attribution: "Bird sightings from eBird (Cornell Lab of Ornithology)",
    fallback: [],
    fetcher: async () => {
      const url = `https://api.ebird.org/v2/data/obs/geo/recent?lat=${lat.toFixed(2)}&lng=${lng.toFixed(2)}&dist=${Math.min(radiusKm, 50)}&maxResults=60`;
      const r = await resilientFetch<BirdSighting[]>(url, {
        timeoutMs: 8000,
        headers: { "X-eBirdApiToken": env.EBIRD_API_KEY },
      });
      return (Array.isArray(r) ? r : []).map((b) => ({
        speciesCode: b.speciesCode,
        comName: b.comName,
        sciName: b.sciName,
        locName: b.locName,
        obsDt: b.obsDt,
        howMany: b.howMany ?? null,
        lat: b.lat,
        lng: b.lng,
      }));
    },
  });
}
