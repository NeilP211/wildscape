import { getParks, catalogFacets } from "@/lib/catalog";
import { FinderView } from "@/components/finder/finder-view";

export const metadata = {
  title: "Smart Finder",
  description: "A transparent, rule-based engine that ranks parks for your trip with an explainable score.",
};

export default function FinderPage() {
  const parks = getParks();
  const { activities, regions } = catalogFacets();
  return <FinderView parks={parks} activities={activities} regions={regions} />;
}
