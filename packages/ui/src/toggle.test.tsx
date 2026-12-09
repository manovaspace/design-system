import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Toggle, toggleVariants } from "./primitives/toggle.js";

describe("toggleVariants", () => {
  it.each(["default", "outline"] as const)(
    "%s uses ui-state-layer instead of opaque *-hover classes",
    (variant) => {
      const classes = toggleVariants({ variant });
      expect(classes).toContain("ui-state-layer");
      expect(classes).not.toContain("hover:not-data-[state=on]:bg-muted-hover");
      expect(classes).not.toContain(
        "hover:not-data-[state=on]:bg-accent-hover",
      );
      expect(classes).not.toContain("data-[state=on]:hover:bg-accent-hover");
    },
  );

  it("renders Toggle with ui-state-layer and data-disabled when disabled", () => {
    render(
      <Toggle disabled aria-label="Mute">
        Mute
      </Toggle>,
    );
    const toggle = screen.getByRole("button", {
      name: "Mute",
    }) as HTMLButtonElement;
    expect(toggle.disabled).toBe(true);
    expect(toggle.hasAttribute("data-disabled")).toBe(true);
    expect(toggle.className).toContain("ui-state-layer");
  });
});
