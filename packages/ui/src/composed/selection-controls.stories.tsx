import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent, within } from "storybook/test";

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
import {
  ArrowUpTrayIcon,
  CameraIcon,
  PlusIcon,
  ReceiptIcon,
  TagIcon,
  TruckIcon,
} from "../icons.js";

const SWATCH_OPTIONS: ColorSwatchPickerOption[] = [
  { value: "primary", color: "var(--primary)", label: "Primary" },
  { value: "cobalt", color: "var(--chart-1)", label: "Cobalt" },
  { value: "amber", color: "var(--chart-2)", label: "Amber" },
  { value: "emerald", color: "var(--chart-3)", label: "Emerald" },
  { value: "plum", color: "var(--chart-4)", label: "Plum", disabled: true },
  { value: "crimson", color: "var(--chart-5)", label: "Crimson" },
];

const THUMB_BLUE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="hsl(220 75% 52%)"/><circle cx="60" cy="60" r="28" fill="hsl(220 90% 88%)"/></svg>',
  );
const THUMB_TEAL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="hsl(162 72% 38%)"/><rect x="34" y="34" width="52" height="52" rx="12" fill="hsl(162 80% 85%)"/></svg>',
  );
const THUMB_AMBER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="hsl(28 85% 48%)"/><polygon points="60,26 94,90 26,90" fill="hsl(36 95% 88%)"/></svg>',
  );

const meta = {
  title: "Components/Selection/Selection Controls",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SelectablePills: Story = {
  render: () => {
    const [selected, setSelected] = React.useState<string[]>(["express"]);
    const toggle = (id: string, next: boolean) => {
      setSelected((prev) =>
        next ? [...prev, id] : prev.filter((item) => item !== id),
      );
    };

    return (
      <div className="flex flex-wrap items-center gap-2">
        <SelectablePill
          selected={selected.includes("express")}
          onSelectedChange={(next) => toggle("express", next)}
          icon={<TruckIcon />}
        >
          Express delivery
        </SelectablePill>
        <SelectablePill
          selected={selected.includes("tagged")}
          onSelectedChange={(next) => toggle("tagged", next)}
          icon={<TagIcon />}
        >
          Discounted
        </SelectablePill>
        <SelectablePill
          selected={selected.includes("gift")}
          onSelectedChange={(next) => toggle("gift", next)}
        >
          Gift wrap
        </SelectablePill>
        <SelectablePill selected={false} disabled>
          Unavailable
        </SelectablePill>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const giftPill = canvas.getByRole("button", { name: "Gift wrap" });
    expect(giftPill.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(giftPill);
    expect(giftPill.getAttribute("aria-pressed")).toBe("true");
  },
};

export const SelectableImageTiles: Story = {
  render: () => {
    const [active, setActive] = React.useState("blue");
    const items = [
      { id: "blue", src: THUMB_BLUE, alt: "Ocean theme", label: "Ocean" },
      { id: "teal", src: THUMB_TEAL, alt: "Emerald theme", label: "Emerald" },
      { id: "amber", src: THUMB_AMBER, alt: "Sunset theme", label: "Sunset" },
    ];

    return (
      <div className="grid max-w-md grid-cols-3 gap-3">
        {items.map((item) => (
          <SelectableImageTile
            key={item.id}
            src={item.src}
            alt={item.alt}
            label={item.label}
            selected={active === item.id}
            onSelectedChange={() => setActive(item.id)}
          />
        ))}
      </div>
    );
  },
};

export const ColorSwatchPickers: Story = {
  render: () => {
    const [value, setValue] = React.useState("cobalt");
    return (
      <div className="flex flex-col gap-3">
        <ColorSwatchPicker
          options={SWATCH_OPTIONS}
          value={value}
          onValueChange={setValue}
          aria-label="Theme accent color"
        />
        <p className="text-xs text-muted-foreground">Selected: {value}</p>
      </div>
    );
  },
};

export const FilePickerTriggers: Story = {
  render: () => {
    const onFilesChange = fn();
    return (
      <div className="flex max-w-md flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <FilePickerTrigger
            accept="image/*"
            capture="environment"
            icon={<CameraIcon />}
            label="Take photo"
            onFilesChange={onFilesChange}
          />
          <FilePickerTrigger
            disabled
            icon={<ArrowUpTrayIcon />}
            label="Disabled upload"
            onFilesChange={onFilesChange}
          />
        </div>
        <FilePickerTrigger
          variant="tile"
          multiple
          accept="image/*,.pdf"
          icon={<ArrowUpTrayIcon />}
          label="Upload invoice attachments"
          description="PNG, JPG, or PDF up to 10 MB"
          onFilesChange={onFilesChange}
        />
      </div>
    );
  },
};

export const ActionTiles: Story = {
  render: () => (
    <div className="grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
      <ActionTile
        icon={<PlusIcon />}
        label="New order"
        description="Start a point-of-sale ticket"
        badge={<Badge variant="secondary">Fast</Badge>}
        onClick={fn()}
      />
      <ActionTile
        asChild
        icon={<ReceiptIcon />}
        label="Invoices"
        description="Review pending settlements"
        badge={<Badge>4 due</Badge>}
      >
        {/* biome-ignore lint/a11y/useAnchorContent: ActionTile populates link content via Slot */}
        <a href="#invoices" />
      </ActionTile>
      <ActionTile
        disabled
        icon={<TruckIcon />}
        label="Dispatch courier"
        description="Connect a fleet account first"
      />
    </div>
  ),
};

export const RtlLayout: Story = {
  render: () => {
    const [pillOn, setPillOn] = React.useState(true);
    const [color, setColor] = React.useState("primary");
    const [tileOn, setTileOn] = React.useState(true);

    return (
      <DirectionProvider direction="rtl">
        <div dir="rtl" className="flex max-w-lg flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <SelectablePill
              selected={pillOn}
              onSelectedChange={setPillOn}
              icon={<TagIcon />}
            >
              ارسال فوری
            </SelectablePill>
            <SelectablePill defaultSelected={false}>
              بسته‌بندی هدیه
            </SelectablePill>
          </div>
          <ColorSwatchPicker
            options={SWATCH_OPTIONS}
            value={color}
            onValueChange={setColor}
            aria-label="انتخاب رنگ"
          />
          <div className="grid grid-cols-2 gap-3">
            <SelectableImageTile
              src={THUMB_BLUE}
              alt="پیش‌نمایش آبی"
              label="قالب آبی"
              selected={tileOn}
              onSelectedChange={setTileOn}
            />
            <ActionTile
              icon={<PlusIcon />}
              label="سفارش جدید"
              description="ثبت سریع فاکتور"
              badge={<Badge variant="secondary">جدید</Badge>}
              onClick={fn()}
            />
          </div>
          <FilePickerTrigger
            variant="tile"
            icon={<ArrowUpTrayIcon />}
            label="بارگذاری تصویر محصول"
            description="حداکثر ۵ مگابایت"
            onFilesChange={fn()}
          />
        </div>
      </DirectionProvider>
    );
  },
};
