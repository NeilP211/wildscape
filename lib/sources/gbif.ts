import { resilientFetch } from "@/lib/fetcher";
import { cached, type Cached } from "@/lib/cache";
import { bboxAround, bboxToWkt } from "@/lib/geo";

export interface SpeciesRecord {
  speciesKey: number;
  scientificName: string;
  species: string;
  group: string;
  photoUrl?: string;
  gbifUrl: string;
}

export interface BiodiversityBundle {
  totalOccurrences: number;
  kingdoms: { name: string; count: number }[];
  species: SpeciesRecord[];
}

interface OccResp {
  count: number;
  results: {
    speciesKey?: number;
    scientificName: string;
    species?: string;
    kingdom?: string;
    class?: string;
    media?: { type: string; identifier?: string }[];
  }[];
}

interface FacetResp {
  facets?: { field: string; counts: { name: string; count: number }[] }[];
}

// GBIF backbone kingdom keys (see api.gbif.org/v1/species/{key}).
const KINGDOM_BY_KEY: Record<string, string> = {
  "0": "incertae sedis",
  "1": "Animals",
  "2": "Archaea",
  "3": "Bacteria",
  "4": "Chromista",
  "5": "Fungi",
  "6": "Plants",
  "7": "Protozoa",
  "8": "Viruses",
};

const CLASS_GROUP: Record<string, string> = {
  Aves: "Birds",
  Mammalia: "Mammals",
  Reptilia: "Reptiles",
  Amphibia: "Amphibians",
  Insecta: "Insects",
  Arachnida: "Arachnids",
  Actinopterygii: "Fish",
  Chondrichthyes: "Fish",
  Mollusca: "Mollusks",
};

function groupFor(kingdom?: string, klass?: string): string {
  if (kingdom === "Plantae") return "Plants";
  if (kingdom === "Fungi") return "Fungi";
  if (klass && CLASS_GROUP[klass]) return CLASS_GROUP[klass];
  if (kingdom === "Animalia") return "Other Animals";
  return kingdom || "Other";
}

export async function getBiodiversity(
  lat: number,
  lng: number,
  radiusKm = 20,
): Promise<Cached<BiodiversityBundle>> {
  const wkt = bboxToWkt(bboxAround({ lat, lng }, radiusKm));
  return cached<BiodiversityBundle>({
    key: `gbif:${lat.toFixed(2)}:${lng.toFixed(2)}:${radiusKm}`,
    ttlMs: 24 * 3600_000,
    attribution: "Biodiversity data from GBIF.org",
    fallback: { totalOccurrences: 0, kingdoms: [], species: [] },
    fetcher: async () => {
      const geom = encodeURIComponent(wkt);
      const occUrl = `https://api.gbif.org/v1/occurrence/search?geometry=${geom}&hasCoordinate=true&limit=200`;
      const facetUrl = `https://api.gbif.org/v1/occurrence/search?geometry=${geom}&hasCoordinate=true&limit=0&facet=kingdomKey&facetLimit=8`;

      const [occ, facet] = await Promise.all([
        resilientFetch<OccResp>(occUrl, { timeoutMs: 10000 }),
        resilientFetch<FacetResp>(facetUrl, { timeoutMs: 10000 }).catch(() => ({}) as FacetResp),
      ]);

      const byKey = new Map<number, SpeciesRecord>();
      for (const rec of occ.results || []) {
        if (!rec.speciesKey) continue;
        const photo = rec.media?.find((m) => m.type === "StillImage" && m.identifier)?.identifier;
        const existing = byKey.get(rec.speciesKey);
        if (existing) {
          if (!existing.photoUrl && photo) existing.photoUrl = photo;
          continue;
        }
        byKey.set(rec.speciesKey, {
          speciesKey: rec.speciesKey,
          scientificName: rec.scientificName,
          species: rec.species || rec.scientificName,
          group: groupFor(rec.kingdom, rec.class),
          photoUrl: photo,
          gbifUrl: `https://www.gbif.org/species/${rec.speciesKey}`,
        });
      }

      const species = [...byKey.values()]
        .sort((a, b) => (b.photoUrl ? 1 : 0) - (a.photoUrl ? 1 : 0))
        .slice(0, 80);

      const kingdoms =
        facet.facets
          ?.find((f) => f.field === "KINGDOM_KEY")
          ?.counts.map((c) => ({ name: KINGDOM_BY_KEY[c.name] || c.name, count: c.count }))
          .filter((k) => k.name !== "incertae sedis") ?? [];

      return { totalOccurrences: occ.count || 0, kingdoms, species };
    },
  });
}
