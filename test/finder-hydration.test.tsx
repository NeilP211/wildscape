import { describe, it, expect, afterEach, vi } from "vitest";
import { act } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { FinderView } from "@/components/finder/finder-view";
import { makePark } from "./helpers";

// A plain anchor keeps next/link's prefetch bookkeeping out of this test.
vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return { default: (props: { href: string }) => createElement("a", props) };
});

const parks = [
  makePark({ parkCode: "zion", fullName: "Zion National Park", region: "Southwest" }),
  makePark({ parkCode: "glac", fullName: "Glacier National Park", region: "Mountain West" }),
];
const finder = <FinderView parks={parks} activities={[]} regions={[]} />;

describe("FinderView", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("hydrates without a mismatch when the visitor's month differs from the build's", async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers({ toFake: ["Date"] });

    // The page is prerendered at build time (June) ...
    vi.setSystemTime(new Date("2026-06-15T12:00:00Z"));
    const container = document.createElement("div");
    container.innerHTML = renderToString(finder);
    document.body.appendChild(container);

    // ... and hydrated in the visitor's browser months later.
    vi.setSystemTime(new Date("2026-12-15T12:00:00Z"));
    const onRecoverableError = vi.fn();
    await act(async () => {
      hydrateRoot(container, finder, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.querySelector("select")?.value).toBe("11");
  });
});
