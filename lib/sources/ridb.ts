import { resilientFetch } from "@/lib/fetcher";
import { cached, disabled, type Cached } from "@/lib/cache";
import { env, hasKey, DISABLED_NOTES } from "@/lib/env";
import { kmToMiles } from "@/lib/geo";

export interface RecCampground {
  id: string;
  name: string;
  type: string;
  description: string;
  lat: number | null;
  lng: number | null;
  reservable: boolean;
  bookingUrl: string | null;
}

interface RidbResp {
  RECDATA: {
    FacilityID: string | number;
    FacilityName: string;
    FacilityTypeDescription: string;
    FacilityDescription: string;
    FacilityLatitude: number;
    FacilityLongitude: number;
    Reservable: boolean;
  }[];
}

function stripHtml(s: string): string {
  return (s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export async function getCampgrounds(
  lat: number,
  lng: number,
  radiusKm = 40,
): Promise<Cached<RecCampground[]>> {
  if (!hasKey("RIDB_API_KEY")) {
    return disabled<RecCampground[]>([], DISABLED_NOTES.RIDB_API_KEY);
  }
  const radiusMiles = Math.round(kmToMiles(radiusKm));
  return cached<RecCampground[]>({
    key: `ridb:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusMiles}`,
    ttlMs: 24 * 3600_000,
    attribution: "Campground data from Recreation.gov (RIDB)",
    fallback: [],
    fetcher: async () => {
      const url = `https://ridb.recreation.gov/api/v1/facilities?latitude=${lat}&longitude=${lng}&radius=${radiusMiles}&limit=50&activity=9`;
      const r = await resilientFetch<RidbResp>(url, {
        timeoutMs: 9000,
        headers: { apikey: env.RIDB_API_KEY },
      });
      return (r.RECDATA || []).map((f) => {
        const id = String(f.FacilityID);
        return {
          id,
          name: f.FacilityName,
          type: f.FacilityTypeDescription,
          description: stripHtml(f.FacilityDescription).slice(0, 280),
          lat: f.FacilityLatitude || null,
          lng: f.FacilityLongitude || null,
          reservable: Boolean(f.Reservable),
          bookingUrl: f.Reservable
            ? `https://www.recreation.gov/camping/campgrounds/${id}`
            : null,
        };
      });
    },
  });
}
