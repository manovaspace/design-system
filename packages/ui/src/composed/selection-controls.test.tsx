import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

function RouterLink(props: React.ComponentProps<"a">) {
  return <a {...props} />;
}

import { Badge } from "../badge.js";
import { DirectionProvider } from "../direction-provider.js";
import {
  ActionTile,
  ColorSwatchPicker,
  type ColorSwatchPickerOption,
  FilePickerTrigger,
  SelectableImageTile,
  SelectablePill,
} from "../experimental.js";
import { ArrowUpTrayIcon, PlusIcon, TagIcon } from "../icons.js";

afterEach(() => {
  cleanup();
});

describe("SelectablePill", () => {
  it("renders pressed state, touch target, state layer, focus ring, and optional icon", () => {
    render(
      <SelectablePill
        selected={false}
        icon={<TagIcon data-testid="pill-icon" />}
      >
        Featured
      </SelectablePill>,
    );

    const pill = screen.getByRole("button", { name: "Featured" });
    expect(pill.getAttribute("type")).toBe("button");
    expect(pill.getAttribute("aria-pressed")).toBe("false");
    expect(pill.getAttribute("data-slot")).toBe("selectable-pill");
    expect(pill.getAttribute("data-state")).toBe("off");
    expect(pill.className).toContain("min-h-11");
    expect(pill.className).toContain("ui-state-layer");
    expect(pill.className).toContain("focus-visible:ring-[3px]");
    expect(pill.className).toContain("focus-visible:ring-ring/50");
    expect(pill.className).toContain("text-start");

    const icon = screen.getByTestId("pill-icon");
    expect(icon.parentElement?.getAttribute("aria-hidden")).toBe("true");
  });

  it("toggles controlled and uncontrolled states and respects disabled", () => {
    const onSelectedChange = vi.fn();
    const { rerender } = render(
      <SelectablePill selected={false} onSelectedChange={onSelectedChange}>
        Express
      </SelectablePill>,
    );

    const pill = screen.getByRole("button", { name: "Express" });
    fireEvent.click(pill);
    expect(onSelectedChange).toHaveBeenCalledWith(true);

    rerender(
      <SelectablePill selected={true} onSelectedChange={onSelectedChange}>
        Express
      </SelectablePill>,
    );
    expect(pill.getAttribute("aria-pressed")).toBe("true");
    expect(pill.getAttribute("data-state")).toBe("on");

    fireEvent.click(pill);
    expect(onSelectedChange).toHaveBeenCalledWith(false);

    rerender(
      <SelectablePill
        selected={false}
        disabled
        onSelectedChange={onSelectedChange}
      >
        Express
      </SelectablePill>,
    );
    fireEvent.click(pill);
    expect(onSelectedChange).toHaveBeenCalledTimes(2);
  });

  it("supports uncontrolled defaultSelected toggling", () => {
    const onSelectedChange = vi.fn();
    render(
      <SelectablePill defaultSelected onSelectedChange={onSelectedChange}>
        Vegan
      </SelectablePill>,
    );

    const pill = screen.getByRole("button", { name: "Vegan" });
    expect(pill.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(pill);
    expect(pill.getAttribute("aria-pressed")).toBe("false");
    expect(onSelectedChange).toHaveBeenCalledWith(false);
  });
});

describe("SelectableImageTile", () => {
  it("renders thumbnail, optional label, pressed state, selected ring, checkmark, and 44px minimum target", () => {
    const { container, rerender } = render(
      <SelectableImageTile
        src="/thumb.png"
        alt="Sunset theme"
        label="Sunset"
        selected={false}
        onSelectedChange={() => {}}
      />,
    );

    const tile = screen.getByRole("button", { name: /Sunset/ });
    expect(tile.getAttribute("aria-pressed")).toBe("false");
    expect(tile.className).toContain("min-h-11");
    expect(tile.className).toContain("min-w-11");
    expect(tile.className).toContain("ui-state-layer");
    expect(tile.className).toContain("focus-visible:ring-[3px]");
    expect(tile.className).not.toContain("ring-2");

    const img = screen.getByAltText("Sunset theme") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe("/thumb.png");
    expect(
      container.querySelector('[data-slot="selectable-image-tile-check"]'),
    ).toBeNull();

    rerender(
      <SelectableImageTile
        src="/thumb.png"
        alt="Sunset theme"
        label="Sunset"
        selected={true}
        onSelectedChange={() => {}}
      />,
    );

    expect(tile.getAttribute("aria-pressed")).toBe("true");
    expect(tile.className).toContain("ring-2");
    expect(tile.className).toContain("border-primary");
    const check = container.querySelector(
      '[data-slot="selectable-image-tile-check"]',
    );
    expect(check).not.toBeNull();
    expect(check?.className).toContain("end-1.5");
  });

  it("toggles selection and respects disabled", () => {
    const onSelectedChange = vi.fn();
    render(
      <>
        <SelectableImageTile
          src="/a.png"
          alt="Option A"
          defaultSelected={false}
          onSelectedChange={onSelectedChange}
        />
        <SelectableImageTile
          src="/b.png"
          alt="Option B"
          selected={false}
          disabled
          onSelectedChange={onSelectedChange}
        />
      </>,
    );

    const tileA = screen.getByRole("button", { name: "Option A" });
    fireEvent.click(tileA);
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    expect(tileA.getAttribute("aria-pressed")).toBe("true");

    const tileB = screen.getByRole("button", { name: "Option B" });
    fireEvent.click(tileB);
    expect(onSelectedChange).toHaveBeenCalledTimes(1);
  });
});

describe("ColorSwatchPicker", () => {
  const options: ColorSwatchPickerOption[] = [
    { value: "cobalt", color: "var(--primary)", label: "Cobalt" },
    { value: "amber", color: "var(--chart-2)", label: "Amber", disabled: true },
    { value: "emerald", color: "var(--chart-3)", label: "Emerald" },
    { value: "plum", color: "var(--chart-4)", label: "Plum" },
  ];

  it("renders radiogroup with radio buttons, 44px targets, and selected ring", () => {
    const { container } = render(
      <ColorSwatchPicker
        options={options}
        value="cobalt"
        onValueChange={() => {}}
        aria-label="Brand color"
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "Brand color" });
    expect(group.getAttribute("data-slot")).toBe("color-swatch-picker");

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(4);

    const cobalt = screen.getByRole("radio", { name: "Cobalt" });
    expect(cobalt.getAttribute("aria-checked")).toBe("true");
    expect(cobalt.getAttribute("tabindex")).toBe("0");
    expect(cobalt.className).toContain("min-h-11");
    expect(cobalt.className).toContain("min-w-11");
    expect(cobalt.className).toContain("ring-2");
    expect(cobalt.className).toContain("border-primary");
    expect(
      cobalt.querySelector('[data-slot="color-swatch-picker-check"]'),
    ).not.toBeNull();
    expect(
      container.querySelectorAll('[data-slot="color-swatch"]'),
    ).toHaveLength(4);

    const emerald = screen.getByRole("radio", { name: "Emerald" });
    expect(emerald.getAttribute("aria-checked")).toBe("false");
    expect(emerald.getAttribute("tabindex")).toBe("-1");
    expect(emerald.className).toContain("min-h-11");
    expect(emerald.className).toContain("min-w-11");
  });

  it("navigates with ArrowRight/ArrowLeft/ArrowUp/ArrowDown in LTR and skips disabled options", () => {
    const onValueChange = vi.fn();
    render(
      <ColorSwatchPicker
        options={options}
        defaultValue="cobalt"
        onValueChange={onValueChange}
        aria-label="Brand color"
      />,
    );

    const cobalt = screen.getByRole("radio", { name: "Cobalt" });
    const emerald = screen.getByRole("radio", { name: "Emerald" });
    const plum = screen.getByRole("radio", { name: "Plum" });

    cobalt.focus();
    fireEvent.keyDown(cobalt, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("emerald");
    expect(document.activeElement).toBe(emerald);
    expect(emerald.getAttribute("aria-checked")).toBe("true");

    fireEvent.keyDown(emerald, { key: "ArrowDown" });
    expect(onValueChange).toHaveBeenCalledWith("plum");
    expect(document.activeElement).toBe(plum);

    fireEvent.keyDown(plum, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenCalledWith("emerald");
    expect(document.activeElement).toBe(emerald);

    fireEvent.keyDown(emerald, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenCalledWith("cobalt");
    expect(document.activeElement).toBe(cobalt);

    // Clicking disabled option does not emit change
    fireEvent.click(screen.getByRole("radio", { name: "Amber" }));
    expect(onValueChange).toHaveBeenCalledTimes(4);
  });

  it("reverses ArrowLeft/ArrowRight in RTL via DirectionProvider or dir attribute", () => {
    const onValueChange = vi.fn();
    const { unmount } = render(
      <DirectionProvider direction="rtl">
        <ColorSwatchPicker
          options={options}
          defaultValue="cobalt"
          onValueChange={onValueChange}
          aria-label="رنگ برند"
        />
      </DirectionProvider>,
    );

    const cobalt = screen.getByRole("radio", { name: "Cobalt" });
    const emerald = screen.getByRole("radio", { name: "Emerald" });
    const plum = screen.getByRole("radio", { name: "Plum" });

    cobalt.focus();
    fireEvent.keyDown(cobalt, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenCalledWith("emerald");
    expect(document.activeElement).toBe(emerald);

    fireEvent.keyDown(emerald, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("cobalt");
    expect(document.activeElement).toBe(cobalt);

    // Wraps backward on ArrowRight in RTL
    fireEvent.keyDown(cobalt, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("plum");
    expect(document.activeElement).toBe(plum);
    unmount();

    // Also respects ancestor dir="rtl" without DirectionProvider
    const onDirChange = vi.fn();
    render(
      <div dir="rtl">
        <ColorSwatchPicker
          options={options}
          defaultValue="cobalt"
          onValueChange={onDirChange}
          aria-label="رنگ"
        />
      </div>,
    );
    const rtlCobalt = screen.getByRole("radio", { name: "Cobalt" });
    fireEvent.keyDown(rtlCobalt, { key: "ArrowLeft" });
    expect(onDirChange).toHaveBeenCalledWith("emerald");
  });
});

describe("FilePickerTrigger", () => {
  it("renders visible button and tile variants driving a hidden file input", () => {
    const onFilesChange = vi.fn();
    const { container, rerender } = render(
      <FilePickerTrigger
        accept="image/*"
        capture="environment"
        multiple
        icon={<ArrowUpTrayIcon />}
        label="Upload photos"
        onFilesChange={onFilesChange}
      />,
    );

    const button = screen.getByRole("button", { name: "Upload photos" });
    expect(button.className).toContain("min-h-11");
    expect(button.className).toContain("focus-visible:ring-[3px]");
    expect(button.getAttribute("data-variant")).toBe("button");

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.getAttribute("accept")).toBe("image/*");
    expect(input.getAttribute("capture")).toBe("environment");
    expect(input.multiple).toBe(true);
    expect(input.tabIndex).toBe(-1);
    expect(input.getAttribute("aria-hidden")).toBe("true");

    const clickSpy = vi.spyOn(input, "click").mockImplementation(() => {});
    fireEvent.click(button);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const file = new File(["hello"], "photo.png", { type: "image/png" });
    const fileList = {
      0: file,
      length: 1,
      item: (index: number) => (index === 0 ? file : null),
    } as unknown as FileList;
    fireEvent.change(input, { target: { files: fileList } });
    expect(onFilesChange).toHaveBeenCalledTimes(1);
    expect(onFilesChange.mock.calls[0]?.[0]?.length).toBe(1);

    rerender(
      <FilePickerTrigger
        variant="tile"
        icon={<ArrowUpTrayIcon />}
        label="Drop receipt"
        description="PNG or PDF up to 5 MB"
        onFilesChange={onFilesChange}
      />,
    );
    const tileBtn = screen.getByRole("button", { name: /Drop receipt/ });
    expect(tileBtn.getAttribute("data-variant")).toBe("tile");
    expect(tileBtn.className).toContain("border-dashed");
    expect(screen.getByText("PNG or PDF up to 5 MB")).toBeDefined();
  });

  it("respects disabled state", () => {
    const onFilesChange = vi.fn();
    const { container } = render(
      <FilePickerTrigger
        disabled
        label="Upload"
        onFilesChange={onFilesChange}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Upload",
    }) as HTMLButtonElement;
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(button.disabled).toBe(true);
    expect(input.disabled).toBe(true);

    const clickSpy = vi.spyOn(input, "click").mockImplementation(() => {});
    fireEvent.click(button);
    expect(clickSpy).not.toHaveBeenCalled();
  });
});

describe("ActionTile", () => {
  it("renders large icon, label, description, badge, focus ring, and state layer as button", () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <ActionTile
        ref={ref}
        icon={<PlusIcon data-testid="action-icon" />}
        label="New invoice"
        description="Create and send a customer invoice"
        badge={<Badge variant="secondary">Quick</Badge>}
        onClick={onClick}
      />,
    );

    const button = screen.getByRole("button", { name: /New invoice/ });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("data-slot")).toBe("action-tile");
    expect(button.className).toContain("min-h-11");
    expect(button.className).toContain("ui-state-layer");
    expect(button.className).toContain("focus-visible:ring-[3px]");
    expect(button.className).toContain("text-start");
    expect(ref.current).toBe(button);

    expect(screen.getByText("New invoice")).toBeDefined();
    expect(
      screen.getByText("Create and send a customer invoice"),
    ).toBeDefined();
    expect(screen.getByText("Quick")).toBeDefined();
    expect(
      screen
        .getByTestId("action-icon")
        .parentElement?.getAttribute("aria-hidden"),
    ).toBe("true");

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("supports asChild composition with anchor or router links and handles disabled", () => {
    const onDisabledClick = vi.fn();

    render(
      <>
        <ActionTile
          asChild
          icon={<PlusIcon />}
          label="View orders"
          description="Open order queue"
          badge={<Badge>12</Badge>}
        >
          {/* biome-ignore lint/a11y/useAnchorContent: ActionTile populates link content via Slot */}
          <a href="/orders" />
        </ActionTile>
        <ActionTile
          asChild
          icon={<PlusIcon />}
          label="Team settings"
          description="Manage workspace members"
        >
          <RouterLink href="/settings" />
        </ActionTile>
        <ActionTile
          asChild
          disabled
          icon={<PlusIcon />}
          label="Archived"
          onClick={onDisabledClick}
        >
          {/* biome-ignore lint/a11y/useAnchorContent: ActionTile populates link content via Slot */}
          <a href="/archived" />
        </ActionTile>
      </>,
    );

    const link = screen.getByRole("link", { name: /View orders/ });
    expect(link.getAttribute("href")).toBe("/orders");
    expect(link.getAttribute("data-slot")).toBe("action-tile");
    expect(link.className).toContain("min-h-11");
    expect(link.className).toContain("ui-state-layer");
    expect(screen.getByText("Open order queue")).toBeDefined();
    expect(screen.getByText("12")).toBeDefined();

    const routerLink = screen.getByRole("link", {
      name: /Team settings/,
    });
    expect(routerLink.getAttribute("href")).toBe("/settings");
    expect(routerLink.getAttribute("data-slot")).toBe("action-tile");

    const disabledLink = screen.getByRole("link", { name: /Archived/ });
    expect(disabledLink.getAttribute("aria-disabled")).toBe("true");
    expect(disabledLink.getAttribute("tabindex")).toBe("-1");
    fireEvent.click(disabledLink);
    expect(onDisabledClick).not.toHaveBeenCalled();
  });
});
