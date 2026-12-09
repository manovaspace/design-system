"use client";

import * as React from "react";

import { cn } from "../lib/utils.js";

/** @experimental */
export type SelectablePillProps = Omit<
  React.ComponentProps<"button">,
  "onChange"
> & {
  /** Controlled pressed/selected state. */
  selected?: boolean;
  /** Initial pressed state when uncontrolled. Defaults to `false`. */
  defaultSelected?: boolean;
  /** Called when the pill is pressed and its selected state changes. */
  onSelectedChange?: (selected: boolean) => void;
  /** Optional leading icon rendered before children. */
  icon?: React.ReactNode;
};

/**
 * Pressed-state toggle pill with 44px touch target, M3 state layers, and RTL-safe spacing.
 * @experimental
 */
export function SelectablePill({
  selected,
  defaultSelected = false,
  onSelectedChange,
  icon,
  disabled,
  type = "button",
  className,
  children,
  onClick,
  ...props
}: SelectablePillProps) {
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

  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={isSelected}
      aria-disabled={disabled || undefined}
      data-slot="selectable-pill"
      data-state={isSelected ? "on" : "off"}
      onClick={handleClick}
      className={cn(
        "ui-state-layer inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2 text-start text-sm font-medium whitespace-nowrap transition-all outline-hidden select-none",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "active:[transform:var(--press)] motion-reduce:transition-none",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        isSelected
          ? "border-primary bg-primary text-primary-foreground shadow-xs"
          : "border-border bg-card text-foreground",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          data-slot="selectable-pill-icon"
          aria-hidden="true"
          className="inline-flex shrink-0 items-center [&_svg:not([class*='size-'])]:size-4"
        >
          {icon}
        </span>
      ) : null}
      {children}
    </button>
  );
}
