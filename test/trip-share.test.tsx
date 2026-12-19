import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { TripPlanner } from "@/components/trip/trip-planner";
import { ToastProvider } from "@/components/ui/toast";
import { makePark } from "./helpers";

// A share link whose payload would otherwise be saved as the active trip.
const payload = { name: { bad: true }, stops: [null, 7, { parkCode: 3 }, { parkCode: "zion", days: "x" }, { parkCode: "zion" }] };

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams({ t: btoa(JSON.stringify(payload)) }),
}));
vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("next/link", () => ({ default: (props: { href: string }) => createElement("a", props) }));
vi.mock("@/components/trip/stop-weather", () => ({ StopWeather: () => null }));

describe("TripPlanner shared links", () => {
  it("imports only well-formed fields from a malformed share link", () => {
    render(
      <ToastProvider>
        <TripPlanner parks={[makePark({ parkCode: "zion", fullName: "Zion National Park" })]} />
      </ToastProvider>,
    );

    expect(screen.getByLabelText("Trip name")).toHaveValue("Shared trip");
    expect(screen.getAllByRole("link", { name: "Zion National Park" })).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem("wildscape-trips")!).trips[0].stops).toEqual([{ parkCode: "zion" }]);
  });
});
