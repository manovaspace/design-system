import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Slider } from "./slider.js";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

describe("Slider", () => {
  it("forwards aria-label to the single slider thumb", () => {
    render(<Slider defaultValue={[40]} aria-label="Volume" />);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb.getAttribute("aria-valuenow")).toBe("40");
  });

  it("labels each thumb distinctly for range sliders", () => {
    render(<Slider defaultValue={[20, 75]} aria-label="Price range" />);
    expect(
      screen.getByRole("slider", { name: "Price range (1)" }),
    ).toBeDefined();
    expect(
      screen.getByRole("slider", { name: "Price range (2)" }),
    ).toBeDefined();
  });

  it("forwards aria-labelledby to slider thumbs", () => {
    render(
      <>
        <span id="slider-heading">Opacity</span>
        <Slider defaultValue={[50]} aria-labelledby="slider-heading" />
      </>,
    );
    expect(screen.getByRole("slider", { name: "Opacity" })).toBeDefined();
  });
});
