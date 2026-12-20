import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StaySection } from "@/components/park/stay-section";
import { makePark } from "./helpers";

describe("StaySection fees", () => {
  it("renders fees that share a title without duplicate key warnings", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const park = makePark({
      parkCode: "yell",
      fullName: "Yellowstone National Park",
      entranceFees: [
        { cost: "35.00", title: "Private Vehicle", description: "Summer" },
        { cost: "20.00", title: "Private Vehicle", description: "Winter" },
      ],
    });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <StaySection park={park} />
      </QueryClientProvider>,
    );

    expect(screen.getAllByText("Private Vehicle")).toHaveLength(2);
    expect(errors.mock.calls.flat().join(" ")).not.toMatch(/same key/);
    errors.mockRestore();
    vi.unstubAllGlobals();
  });
});
