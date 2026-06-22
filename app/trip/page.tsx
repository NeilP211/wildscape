import { Suspense } from "react";
import { getParks } from "@/lib/catalog";
import { TripPlanner } from "@/components/trip/trip-planner";

export const metadata = {
  title: "Trip Planner",
  description: "Build a multi-park itinerary with real driving times, forecasts, and smart suggestions.",
};

export default function TripPage() {
  const parks = getParks();
  return (
    <Suspense fallback={<div className="container-page py-16 text-ink-soft">Loading planner...</div>}>
      <TripPlanner parks={parks} />
    </Suspense>
  );
}
