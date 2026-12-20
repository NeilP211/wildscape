import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TripPlanner } from "@/components/trip/trip-planner";
import { ToastProvider } from "@/components/ui/toast";
import { makePark } from "./helpers";

// A shared two-stop trip, so the planner starts a route request on mount.
const payload = { name: "Utah", stops: [{ parkCode: "zion" }, { parkCode: "arch" }] };

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams({ t: btoa(JSON.stringify(payload)) }),
}));
vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("next/link", () => ({ default: (props: { href: string }) => createElement("a", props) }));
vi.mock("@/components/trip/stop-weather", () => ({ StopWeather: () => null }));

describe("TripPlanner route loading", () => {
  it("clears the loading note when stops drop below two mid-request", async () => {
    // A route request that never answers.
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(
      <ToastProvider>
        <TripPlanner
          parks={[
            makePark({ parkCode: "zion", fullName: "Zion National Park", lat: 37.3, lng: -113 }),
            makePark({ parkCode: "arch", fullName: "Arches National Park", lat: 38.7, lng: -109.6 }),
          ]}
        />
      </ToastProvider>,
    );

    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.getByText("Calculating route...")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Remove Arches National Park"));
    await waitFor(() => expect(screen.queryByText("Calculating route...")).not.toBeInTheDocument());
    vi.unstubAllGlobals();
  });
});
