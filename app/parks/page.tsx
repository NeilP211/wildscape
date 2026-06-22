import { getParks, catalogFacets } from "@/lib/catalog";
import { AtlasView } from "@/components/atlas/atlas-view";

export const metadata = {
  title: "Park Atlas",
  description: "Search and filter every U.S. National Park Service unit, synced with a clustered map.",
};

export default function ParksPage() {
  const parks = getParks();
  const facets = catalogFacets();
  return <AtlasView parks={parks} facets={facets} />;
}
