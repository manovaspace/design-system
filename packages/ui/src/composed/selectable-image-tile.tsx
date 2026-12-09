"use client";

import * as React from "react";

import { CheckIcon } from "../icons.js";
import { cn } from "../lib/utils.js";

/** @experimental */
export type SelectableImageTileProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onChange"
> & {
  /** Thumbnail image source URL. */
  src: string;
  /** Accessible alt text for the thumbnail image. */
  alt: string;
  /** Optional caption label displayed below the thumbnail. */
  label?: React.ReactNode;
  /** Controlled selected state. */
  selected?: boolean;
  /** Initial selected state when uncontrolled. Defaults to `false`. */
  defaultSelected?: boolean;
  /** Called when the tile is pressed and selection changes. */
  onSelectedChange?: (selected: boolean) => void;
};

/**
 * Pressed-state thumbnail tile with selected ring, corner checkmark, and 44px minimum target.
 * @experimental
 */
export function SelectableImageTile({
  src,
  alt,
  label,
  selected,
  defaultSelected = false,
  onSelectedChange,
  disabled,
  type = "button",
  className,
  onClick,
  ...props
}: SelectableImageTileProps) {
  const isControlled = selected !== undefined;
  const [uncontrolledSelected, setUncontrolledSelected] =
    React.useState(defaultSelected);
  const isSelected = isControlled ? selected : uncontrolledSelected;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    const next = !isSelected;
    if (!isControlled) {
      setUncontrolledSelected(next);
    }
    onSelectedChange?.(next);
  };

  const hasLabel = label !== undefined && label !== null && label !== false;

  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={isSelected}
      aria-disabled={disabled || undefined}
      data-slot="selectable-image-tile"
      data-state={isSelected ? "on" : "off"}
      onClick={handleClick}
      className={cn(
        "ui-state-layer group relative flex min-h-11 min-w-11 cursor-pointer flex-col overflow-hidden rounded-[var(--radius-xl)] border-2 bg-card p-1.5 text-start transition-all outline-hidden select-none",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "active:[transform:var(--press)] motion-reduce:transition-none",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        isSelected
          ? "border-primary bg-primary/5 ring-2 ring-primary/30 shadow-sm"
          : "border-border hover:border-muted-foreground/30",
        className,
      )}
      {...props}
    >
      <span
        data-slot="selectable-image-tile-media"
        className="relative block aspect-square w-full overflow-hidden rounded-[var(--radius-lg)] bg-muted"
      >
        <img
          src={src}
          alt={alt}
          className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {isSelected ? (
          <span
            data-slot="selectable-image-tile-check"
            aria-hidden="true"
            className="absolute top-1.5 end-1.5 z-10 flex size-6 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm"
          >
            <CheckIcon className="size-3.5" />
          </span>
        ) : null}
      </span>
      {hasLabel ? (
        <span
          data-slot="selectable-image-tile-label"
          className="mt-1.5 block w-full truncate px-1 text-xs font-medium text-foreground"
        >
          {label}
        </span>
      ) : null}
    </button>
  );
}
