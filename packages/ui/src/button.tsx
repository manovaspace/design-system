import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "./lib/utils.js";
import {
  buttonVariants,
  Button as PrimitiveButton,
} from "./primitives/button.js";

export type ButtonProps = ComponentProps<typeof PrimitiveButton> &
  VariantProps<typeof buttonVariants>;

/** Variants that either stay flat or already define their own shadow token. */
const shadowlessVariants = new Set([
  "ghost",
  "link",
  "outline",
  "secondary",
  "solid",
  "brand",
]);

/**
 * Public Button — use this in apps, not primitives.
 * Defaults to `size="lg"` for touch-friendly primary actions; pass `size="sm"` or
 * `size="default"` in dense desktop toolbars and table rows.
 */
export function Button({
  className,
  size = "lg",
  variant = "default",
  ...props
}: ButtonProps) {
  const hasShadow = !shadowlessVariants.has(variant ?? "default");
  return (
    <PrimitiveButton
      className={cn(
        "rounded-[var(--radius-lg)] font-medium",
        hasShadow && "shadow-[var(--shadow-sm)]",
        variant === "destructive" &&
          "text-destructive-foreground dark:bg-destructive",
        className,
      )}
      size={size}
      variant={variant}
      {...props}
    />
  );
}

export { buttonVariants };
