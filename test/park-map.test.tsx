import { describe, it, expect, vi } from "vitest";
import { act, render } from "@testing-library/react";
import ParkMap from "@/components/map/park-map";
import { makePark } from "./helpers";

type Source = { data: { features?: { properties: { parkCode: string } }[]; geometry?: { coordinates: unknown[] } } };

// MapLibre needs WebGL, so a minimal stand-in records sources and lets the
// test decide when the map's async "load" event fires.
const maps = vi.hoisted(() => [] as { handlers: Record<string, () => void>; sources: Record<string, Source> }[]);
vi.mock("maplibre-gl", () => {
  class FakeMap {
    handlers: Record<string, () => void> = {};
    sources: Record<string, Source> = {};
    constructor() {
      maps.push(this);
    }
    on(event: string, layerOrHandler: unknown) {
      if (typeof layerOrHandler === "function") this.handlers[event] = layerOrHandler as () => void;
    }
    addSource(id: string, source: Source) {
      this.sources[id] = source;
    }
    getSource(id: string) {
      const source = this.sources[id];
      return source && { setData: (data: Source["data"]) => (source.data = data) };
    }
    getLayer() {
      return true;
    }
    addControl() {}
    addLayer() {}
    setFilter() {}
    fitBounds() {}
    setCenter() {}
    setZoom() {}
    remove() {}
  }
  class LngLatBounds {
    extend() {
      return this;
    }
  }
  return { default: { Map: FakeMap, LngLatBounds, NavigationControl: class {}, GeolocateControl: class {} } };
});

const zion = makePark({ parkCode: "zion", fullName: "Zion National Park", lat: 37.3, lng: -113.03 });
const yose = makePark({ parkCode: "yose", fullName: "Yosemite National Park", lat: 37.85, lng: -119.56 });

describe("ParkMap", () => {
  it("draws parks and routes that changed before the map finished loading", () => {
    const { rerender } = render(<ParkMap parks={[zion]} />);
    // e.g. "Add to trip" lands on /trip?add=yose and the stop is added right after mount.
    rerender(<ParkMap parks={[zion, yose]} routeGeometry={[[-113.03, 37.3], [-119.56, 37.85]]} />);
    act(() => maps[0].handlers.load());

    expect(maps[0].sources.parks.data.features?.map((f) => f.properties.parkCode)).toEqual(["zion", "yose"]);
    expect(maps[0].sources.route.data.geometry?.coordinates).toHaveLength(2);
  });
});
