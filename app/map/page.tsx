import { Suspense } from "react";
import { getParks, catalogFacets } from "@/lib/catalog";
import { MapExplorer } from "@/components/map/map-explorer";

export const metadata = {
  title: "Interactive Map",
  description: "Every National Park Service unit on one clustered, filterable map.",
};

export default function MapPage() {
  const parks = getParks();
  const { unitTypes } = catalogFacets();
  return (
    <>
      <h1 className="sr-only">Interactive map of all national park units</h1>
      <Suspense fallback={<div className="h-[calc(100vh-4rem)] w-full bg-surface-2" />}>
        <MapExplorer parks={parks} unitTypes={unitTypes} />
      </Suspense>
    </>
  );
}
