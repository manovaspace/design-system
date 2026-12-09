"use client";

import * as React from "react";

import { ColorSwatch } from "../color-swatch.js";
import { useDirection } from "../direction-provider.js";
import { CheckIcon } from "../icons.js";
import { cn } from "../lib/utils.js";

/** @experimental */
export type ColorSwatchPickerOption = {
  /** Option value reported to `onValueChange`. */
  value: string;
  /** CSS color string passed to `ColorSwatch`. */
  color: string;
  /** Accessible name and hover label for the swatch. */
  label: string;
  /** Disables this individual color swatch. */
  disabled?: boolean;
};

/** @experimental */
export type ColorSwatchPickerProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  /** Color choices rendered in the radiogroup. */
  options: readonly ColorSwatchPickerOption[];
  /** Controlled selected option value. */
  value?: string;
  /** Initial option value when uncontrolled. */
  defaultValue?: string;
  /** Called when a color option is selected via click or keyboard. */
  onValueChange?: (value: string) => void;
  /** Visual size of the inner `ColorSwatch`. Touch targets stay at least 44px. Defaults to `"md"`. */
  size?: "sm" | "md" | "lg";
  /** Disables every swatch in the picker. */
  disabled?: boolean;
};

/**
 * Interactive palette radiogroup built over `ColorSwatch` with RTL-aware arrow navigation and 44px targets.
 * @experimental
 */
export function ColorSwatchPicker({
  options,
  value: controlledValue,
  defaultValue,
  onValueChange,
  size = "md",
  disabled = false,
  dir,
  className,
  ...props
}: ColorSwatchPickerProps) {
  const contextDirection = useDirection();
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = React.useState<string | undefined>(
    defaultValue,
  );
  const selectedValue = isControlled ? controlledValue : internalValue;

  const itemRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const enabledOptions = options.filter(
    (option) => !disabled && option.disabled !== true,
  );

  const selectOption = (nextValue: string) => {
    if (disabled) return;
    const target = options.find((option) => option.value === nextValue);
    if (!target || target.disabled) return;
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  const resolveIsRtl = (element: HTMLElement): boolean => {
    const explicitDir = dir ?? element.closest("[dir]")?.getAttribute("dir");
    if (explicitDir === "rtl") return true;
    if (explicitDir === "ltr") return false;
    if (typeof window !== "undefined") {
      const computed = window.getComputedStyle(element).direction;
      if (computed === "rtl") return true;
      if (computed === "ltr") return false;
    }
    return contextDirection === "rtl";
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentValue: string,
  ) => {
    if (disabled || enabledOptions.length === 0) return;

    const isRtl = resolveIsRtl(event.currentTarget);
    let delta = 0;

    if (event.key === "ArrowRight") {
      delta = isRtl ? -1 : 1;
    } else if (event.key === "ArrowLeft") {
      delta = isRtl ? 1 : -1;
    } else if (event.key === "ArrowDown") {
      delta = 1;
    } else if (event.key === "ArrowUp") {
      delta = -1;
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = enabledOptions[0];
      if (first) {
        selectOption(first.value);
        itemRefs.current.get(first.value)?.focus();
      }
      return;
    } else if (event.key === "End") {
      event.preventDefault();
      const last = enabledOptions[enabledOptions.length - 1];
      if (last) {
        selectOption(last.value);
        itemRefs.current.get(last.value)?.focus();
      }
      return;
    } else {
      return;
    }

    event.preventDefault();
    const currentIndex = enabledOptions.findIndex(
      (option) => option.value === currentValue,
    );
    const effectiveIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex =
      (effectiveIndex + delta + enabledOptions.length) % enabledOptions.length;
    const nextOption = enabledOptions[nextIndex];
    if (nextOption) {
      selectOption(nextOption.value);
      itemRefs.current.get(nextOption.value)?.focus();
    }
  };

  const hasSelectedEnabled = enabledOptions.some(
    (option) => option.value === selectedValue,
  );
  const firstFocusableValue = hasSelectedEnabled
    ? selectedValue
    : enabledOptions[0]?.value;

  const resolvedDir = dir ?? (contextDirection === "rtl" ? "rtl" : undefined);

  return (
    <div
      role="radiogroup"
      dir={resolvedDir}
      aria-disabled={disabled || undefined}
      data-slot="color-swatch-picker"
      className={cn(
        "flex flex-wrap items-center gap-2 select-none",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
      {...props}
    >
      {options.map((option) => {
        const isSelected = option.value === selectedValue;
        const isOptionDisabled = disabled || Boolean(option.disabled);
        const isFocusable =
          !isOptionDisabled && option.value === firstFocusableValue;

        return (
          // biome-ignore lint/a11y/useSemanticElements: ARIA radiogroup button pattern for visual swatch picker
          <button
            key={option.value}
            ref={(node) => {
              if (node) {
                itemRefs.current.set(option.value, node);
              } else {
                itemRefs.current.delete(option.value);
              }
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={option.label}
            aria-disabled={isOptionDisabled || undefined}
            title={option.label}
            tabIndex={isFocusable ? 0 : -1}
            disabled={isOptionDisabled}
            data-slot="color-swatch-picker-option"
            data-state={isSelected ? "checked" : "unchecked"}
            data-value={option.value}
            data-disabled={isOptionDisabled ? "" : undefined}
            onClick={() => selectOption(option.value)}
            onKeyDown={(event) => handleKeyDown(event, option.value)}
            className={cn(
              "ui-state-layer relative inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-lg)] border-2 p-1.5 transition-all outline-hidden select-none",
              "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
              "active:[transform:var(--press)] motion-reduce:transition-none",
              "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
              isSelected
                ? "border-primary bg-primary/5 ring-2 ring-primary/30 shadow-xs"
                : "border-transparent hover:border-border",
            )}
          >
            <ColorSwatch
              value={option.color}
              size={size}
              title={option.label}
              aria-hidden="true"
            />
            {isSelected ? (
              <span
                data-slot="color-swatch-picker-check"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <span className="flex size-4 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-xs">
                  <CheckIcon className="size-2.5" />
                </span>
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
