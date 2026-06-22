import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";

export interface Observation {
  id: number;
  name: string;
  scientificName: string;
  group: string;
  photoUrl: string | null;
  thumbUrl: string | null;
  observedOn: string | null;
  placeGuess: string | null;
  uri: string;
  attribution: string;
  user: string | null;
}

interface InatResp {
  total_results: number;
  results: {
    id: number;
    species_guess: string | null;
    observed_on: string | null;
    uri: string;
    place_guess: string | null;
    user: { login: string } | null;
    taxon: {
      name: string;
      preferred_common_name: string | null;
      iconic_taxon_name: string | null;
    } | null;
    photos: { url: string; attribution: string }[];
  }[];
}

function sized(url: string, size: "thumb" | "medium"): string {
  // iNat photo URLs end in /square.jpg; swap the size token.
  return url.replace(/\/square\./, `/${size === "thumb" ? "small" : "medium"}.`);
}

export async function getObservations(
  lat: number,
  lng: number,
  radiusKm = 30,
): Promise<Cached<Observation[]>> {
  return cached<Observation[]>({
    key: `inat:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusKm}`,
    ttlMs: 60 * 60_000,
    attribution: "Recent observations from iNaturalist",
    fallback: [],
    fetcher: async () => {
      const url =
        `https://api.inaturalist.org/v1/observations?lat=${lat}&lng=${lng}&radius=${radiusKm}` +
        `&order=desc&order_by=created_at&photos=true&per_page=40&quality_grade=research&locale=en`;
      const r = await resilientFetch<InatResp>(url, { timeoutMs: 9000 });
      return (r.results || [])
        .map((o) => {
          const photo = o.photos?.[0];
          return {
            id: o.id,
            name: o.taxon?.preferred_common_name || o.taxon?.name || o.species_guess || "Unknown",
            scientificName: o.taxon?.name || o.species_guess || "",
            group: o.taxon?.iconic_taxon_name || "Other",
            photoUrl: photo ? sized(photo.url, "medium") : null,
            thumbUrl: photo ? sized(photo.url, "thumb") : null,
            observedOn: o.observed_on,
            placeGuess: o.place_guess,
            uri: o.uri,
            attribution: photo?.attribution || "iNaturalist",
            user: o.user?.login ?? null,
          };
        })
        .filter((o) => o.photoUrl);
    },
  });
}
