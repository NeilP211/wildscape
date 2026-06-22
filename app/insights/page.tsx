import { getParks } from "@/lib/catalog";
import { InsightsView } from "@/components/insights/insights-view";

export const metadata = {
  title: "Insights",
  description: "Interactive visualizations of park visitation, regions, unit types, and fees from real data.",
};

export default function InsightsPage() {
  const parks = getParks();
  return <InsightsView parks={parks} />;
}
