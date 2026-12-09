"use client";

import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "../lib/utils.js";

/** @experimental */
export type ActionTileProps = Omit<
  React.ComponentProps<"button">,
  "children"
> & {
  /** Prominent icon displayed in the tile header. */
  icon: React.ReactNode;
  /** Primary action label. */
  label: React.ReactNode;
  /** Optional supporting description rendered below `label`. */
  description?: React.ReactNode;
  /** Optional badge placed at the top inline-end corner of the tile. */
  badge?: React.ReactNode;
  /** Merges tile styling and content onto a single child element such as `<Link>` or `<a>`. */
  asChild?: boolean;
  /** Target element when `asChild` is `true` (or optional trailing content). */
  children?: React.ReactNode;
};

/**
 * Large icon + label quick-action or navigation tile supporting `asChild` link composition.
 * @experimental
 */
export function ActionTile({
  icon,
  label,
  description,
  badge,
  asChild = false,
  disabled = false,
  type = "button",
  className,
  children,
  onClick,
  tabIndex,
  ...props
}: ActionTileProps) {
  const Comp = asChild ? Slot.Root : "button";

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const hasDescription =
    description !== undefined && description !== null && description !== false;

  const content = (
    <>
      <span className="flex w-full items-start justify-between gap-2">
        <span
          data-slot="action-tile-icon"
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-primary/10 text-primary [&_svg:not([class*='size-'])]:size-6"
        >
          {icon}
        </span>
        {badge ? (
          <span data-slot="action-tile-badge" className="shrink-0">
            {badge}
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span
          data-slot="action-tile-label"
          className="text-sm font-semibold leading-snug text-foreground"
        >
          {label}
        </span>
        {hasDescription ? (
          <span
            data-slot="action-tile-description"
            className="text-xs leading-relaxed text-muted-foreground"
          >
            {description}
          </span>
        ) : null}
      </span>
    </>
  );

  return (
    <Comp
      data-slot="action-tile"
      data-disabled={disabled ? "" : undefined}
      aria-disabled={disabled || undefined}
      type={asChild ? undefined : type}
      disabled={asChild ? undefined : disabled}
      tabIndex={asChild && disabled ? -1 : tabIndex}
      onClick={handleClick}
      className={cn(
        "ui-state-layer group relative flex min-h-11 w-full cursor-pointer flex-col items-start gap-3 rounded-[var(--radius-xl)] border border-border bg-card p-4 text-start text-card-foreground no-underline shadow-xs transition-all outline-hidden select-none",
        "hover:border-primary/40",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "active:[transform:var(--press)] motion-reduce:transition-none",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      {content}
    </Comp>
  );
}
