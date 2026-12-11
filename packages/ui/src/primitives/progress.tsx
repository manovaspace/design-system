"use client";

import { Progress as ProgressPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "../lib/utils.js";

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  /** Track height and background density. */
  size?: "default" | "sm";
  /** Indicator colour tone. */
  tone?: "default" | "success";
};

/**
 * The indicator is sized, not translated, so it grows from the inline start:
 * the left edge in `ltr` and the right edge in `rtl`. A translate would always
 * fill from the physical left and read backwards in Persian and Arabic.
 * @experimental
 */
function Progress({
  className,
  value,
  size = "default",
  tone = "default",
  ...props
}: ProgressProps) {
  const percent = Math.min(100, Math.max(0, value ?? 0));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-size={size}
      data-tone={tone}
      value={value}
      className={cn(
        "relative w-full overflow-hidden rounded-full",
        size === "sm" ? "h-1.5 bg-muted" : "h-2 bg-primary/20",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full transition-all motion-reduce:transition-none",
          tone === "success" ? "bg-status-success" : "bg-primary",
        )}
        style={{ width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress, type ProgressProps };
