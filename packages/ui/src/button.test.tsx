import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, buttonVariants } from "./button.js";

describe("buttonVariants", () => {
  it("supports solid variant with border, background, and state layer", () => {
    const classes = buttonVariants({ variant: "solid" });
    expect(classes).toContain("bg-secondary");
    expect(classes).toContain("text-secondary-foreground");
    expect(classes).toContain("border-border");
    expect(classes).toContain("ui-state-layer");
    expect(classes).not.toContain("hover:bg-secondary-hover");
  });

  it("supports secondary variant with border and background", () => {
    const classes = buttonVariants({ variant: "secondary" });
    expect(classes).toContain("bg-secondary");
    expect(classes).toContain("border-border");
  });

  it("supports default variant as primary solid", () => {
    const classes = buttonVariants({ variant: "default" });
    expect(classes).toContain("bg-primary");
    expect(classes).toContain("text-primary-foreground");
    expect(classes).toContain("ui-state-layer");
    expect(classes).not.toContain("hover:bg-primary-hover");
  });

  it("supports brand variant with brand tokens, state layer, and shadows", () => {
    const classes = buttonVariants({ variant: "brand" });
    expect(classes).toContain("bg-[var(--color-brand)]");
    expect(classes).toContain("text-[var(--color-brand-foreground)]");
    expect(classes).toContain("ui-state-layer");
    expect(classes).not.toContain("hover:bg-[var(--color-brand)]/90");
    expect(classes).toContain("shadow-[var(--shadow-control)]");
    expect(classes).toContain("active:shadow-[var(--shadow-press)]");
  });

  it("includes active press scale styling in base button classes", () => {
    const classes = buttonVariants();
    expect(classes).toContain("active:[transform:var(--press)]");
  });

  it("renders with brand variant", () => {
    render(<Button variant="brand">Action</Button>);
    const button = screen.getByRole("button", { name: "Action" });
    expect(button.getAttribute("data-variant")).toBe("brand");
    expect(button.className).toContain("bg-[var(--color-brand)]");
  });

  it("touch size is 44 px tall and icon-touch is 44 px square", () => {
    expect(buttonVariants({ size: "touch" })).toContain("h-11");
    expect(buttonVariants({ size: "icon-touch" })).toContain("size-11");
  });

  it("renders size touch with h-11 and data-size", () => {
    render(<Button size="touch">Tap</Button>);
    const button = screen.getByRole("button", { name: "Tap" });
    expect(button.getAttribute("data-size")).toBe("touch");
    expect(button.className).toContain("h-11");
  });

  it("renders size icon-touch with size-11", () => {
    render(
      <Button size="icon-touch" aria-label="Add">
        +
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Add" });
    expect(button.getAttribute("data-size")).toBe("icon-touch");
    expect(button.className).toContain("size-11");
  });

  it.each([
    ["default", "h-9"],
    ["sm", "h-8"],
    ["lg", "h-10"],
  ] as const)(
    "size=%s keeps desktop height (%s) and enforces 44 px min-height below lg",
    (size, desktopHeight) => {
      const classes = buttonVariants({ size });
      expect(classes).toContain(desktopHeight);
      expect(classes).toContain("max-lg:min-h-11");
    },
  );

  it.each([
    ["icon", "size-9"],
    ["icon-sm", "size-8"],
    ["icon-lg", "size-10"],
  ] as const)(
    "size=%s keeps desktop size (%s) and enforces 44 px min-height and min-width below lg",
    (size, desktopSize) => {
      const classes = buttonVariants({ size });
      expect(classes).toContain(desktopSize);
      expect(classes).toContain("max-lg:min-h-11");
      expect(classes).toContain("max-lg:min-w-11");
    },
  );

  it.each([
    ["xs", "h-6"],
    ["icon-xs", "size-6"],
  ] as const)(
    "size=%s stays compact without responsive 44 px touch override",
    (size, compactClass) => {
      const classes = buttonVariants({ size });
      expect(classes).toContain(compactClass);
      expect(classes).not.toContain("max-lg:min-h-11");
      expect(classes).not.toContain("max-lg:min-w-11");
    },
  );

  it.each(["touch", "icon-touch"] as const)(
    "size=%s is always 44 px without max-lg override",
    (size) => {
      const classes = buttonVariants({ size });
      expect(classes).not.toContain("max-lg:min-h-11");
      expect(classes).not.toContain("max-lg:min-w-11");
    },
  );

  it("uses M3 neutral disabled tokens (12% container, 38% content) instead of opacity dimming", () => {
    const def = buttonVariants({ variant: "default" });
    expect(def).toContain("disabled:bg-foreground/12");
    expect(def).toContain("disabled:text-foreground/38");
    expect(def).toContain("disabled:border-foreground/12");
    expect(def).toContain("disabled:opacity-100");
    expect(def).toContain("disabled:shadow-none");
    expect(def).not.toContain("disabled:opacity-50");

    const ghost = buttonVariants({ variant: "ghost" });
    expect(ghost).toContain("disabled:bg-transparent");
    expect(ghost).toContain("disabled:border-transparent");
    expect(ghost).toContain("disabled:text-foreground/38");

    const link = buttonVariants({ variant: "link" });
    expect(link).toContain("disabled:bg-transparent");
    expect(link).toContain("disabled:border-transparent");
    expect(link).toContain("disabled:text-foreground/38");

    render(
      <Button disabled variant="default">
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", {
      name: "Save",
    }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.className).toContain("disabled:bg-foreground/12");
    expect(btn.className).toContain("disabled:text-foreground/38");
  });
});

describe("buttonVariants disabled styling per variant", () => {
  const variants = [
    "default",
    "destructive",
    "outline",
    "secondary",
    "solid",
    "ghost",
    "link",
    "brand",
  ] as const;
  const containerVariants = [
    "default",
    "destructive",
    "outline",
    "secondary",
    "solid",
    "brand",
  ] as const;
  const transparentVariants = ["ghost", "link"] as const;

  it.each(variants)(
    "%s keeps the shared disabled text, press and shadow rules",
    (variant) => {
      const classes = buttonVariants({ variant });
      expect(classes).toContain("disabled:pointer-events-none");
      expect(classes).toContain("disabled:opacity-100");
      expect(classes).toContain("disabled:text-foreground/38");
      expect(classes).toContain("disabled:shadow-none");
    },
  );

  it.each(containerVariants)(
    "%s fills a disabled container with foreground/12",
    (variant) => {
      const classes = buttonVariants({ variant });
      expect(classes).toContain("disabled:bg-foreground/12");
      expect(classes).toContain("disabled:border-foreground/12");
      expect(classes).not.toContain("disabled:bg-transparent");
    },
  );

  it.each(transparentVariants)(
    "%s keeps a transparent disabled container",
    (variant) => {
      const classes = buttonVariants({ variant });
      expect(classes).toContain("disabled:bg-transparent");
      expect(classes).toContain("disabled:border-transparent");
      expect(classes).not.toContain("disabled:bg-foreground/12");
      expect(classes).not.toContain("disabled:border-foreground/12");
    },
  );

  it("does not repeat disabled container classes in the shared base or dark: duplicates", () => {
    const base = buttonVariants({ variant: "default" });
    expect(base).not.toContain("dark:disabled:bg-foreground/12");
    expect(base).not.toContain("dark:disabled:border-foreground/12");
    expect(base).not.toContain("dark:disabled:bg-transparent");
  });
});

describe("Button variant shadow", () => {
  it("applies shadow-sm to solid/default variants", () => {
    render(<Button variant="default">Default</Button>);
    const button = screen.getByRole("button", { name: "Default" });
    expect(button.className).toContain("shadow-[var(--shadow-sm)]");
  });

  it("does not apply shadow-sm to ghost variant", () => {
    render(<Button variant="ghost">Ghost</Button>);
    const button = screen.getByRole("button", { name: "Ghost" });
    expect(button.className).not.toContain("shadow-[var(--shadow-sm)]");
  });

  it("does not apply shadow-sm to link variant", () => {
    render(<Button variant="link">Link</Button>);
    const button = screen.getByRole("button", { name: "Link" });
    expect(button.className).not.toContain("shadow-[var(--shadow-sm)]");
  });

  it.each(["outline", "secondary", "solid", "brand"] as const)(
    "does not stack shadow-sm onto %s variant",
    (variant) => {
      render(<Button variant={variant}>{variant}</Button>);
      const button = screen.getByRole("button", { name: variant });
      expect(button.className).not.toContain("shadow-[var(--shadow-sm)]");
    },
  );

  it("uses semantic destructive foreground on destructive Button", () => {
    render(<Button variant="destructive">Delete</Button>);
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button.className).toContain("text-destructive-foreground");
    expect(button.className).not.toContain("text-white");
  });
});

describe("buttonVariants M3 state layers", () => {
  const stateLayerVariants = [
    "default",
    "destructive",
    "outline",
    "secondary",
    "solid",
    "ghost",
    "brand",
  ] as const;
  const legacyHoverClasses = [
    "hover:bg-primary-hover",
    "hover:bg-secondary-hover",
    "hover:bg-destructive-hover",
    "hover:bg-accent-hover",
    "hover:bg-muted-hover",
  ] as const;

  it.each(stateLayerVariants)(
    "%s applies ui-state-layer instead of opaque *-hover tone shifts",
    (variant) => {
      const classes = buttonVariants({ variant });
      expect(classes).toContain("ui-state-layer");
      for (const legacy of legacyHoverClasses) {
        expect(classes).not.toContain(legacy);
      }
    },
  );

  it("keeps link variant free of container state-layer overlay", () => {
    const classes = buttonVariants({ variant: "link" });
    expect(classes).toContain("hover:underline");
    expect(classes).not.toContain("ui-state-layer");
  });

  it("defines .ui-state-layer in styles.css driven by M3 state opacity tokens", () => {
    const stylesCss = fs.readFileSync(
      path.resolve(import.meta.dirname, "styles.css"),
      "utf8",
    );
    expect(stylesCss).toContain(".ui-state-layer");
    expect(stylesCss).toContain("color-mix(");
    expect(stylesCss).toContain("--md-sys-state-hover-opacity");
    expect(stylesCss).toContain("--md-sys-state-focus-opacity");
    expect(stylesCss).toContain("--md-sys-state-pressed-opacity");
    expect(stylesCss).toContain(":disabled");
    expect(stylesCss).toContain("@deprecated");
  });
});
