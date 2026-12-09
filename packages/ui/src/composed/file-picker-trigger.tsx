"use client";

import * as React from "react";

import { cn } from "../lib/utils.js";

/** @experimental */
export type FilePickerTriggerProps = Omit<
  React.ComponentProps<"button">,
  "onChange"
> & {
  /** Accepted file types forwarded to the hidden `<input type="file">`. */
  accept?: string;
  /** Media capture hint (`"user"`, `"environment"`, or boolean) for mobile cameras. */
  capture?: React.InputHTMLAttributes<HTMLInputElement>["capture"];
  /** Allows picking multiple files at once. */
  multiple?: boolean;
  /** Optional form field name forwarded to the hidden `<input type="file">`. */
  name?: string;
  /** Called with the selected `FileList` (or `null`) when files change. */
  onFilesChange?: (files: FileList | null) => void;
  /** Trigger presentation: compact button or dashed upload tile. Defaults to `"button"`. */
  variant?: "button" | "tile";
  /** Optional icon rendered inside the trigger. */
  icon?: React.ReactNode;
  /** Primary trigger label (used when `children` is not provided). */
  label?: React.ReactNode;
  /** Optional helper text displayed alongside or beneath the label. */
  description?: React.ReactNode;
};

/**
 * Visible button or upload tile that drives a hidden `<input type="file">`.
 * @experimental
 */
export function FilePickerTrigger({
  accept,
  capture,
  multiple,
  name,
  disabled,
  onFilesChange,
  variant = "button",
  icon,
  label,
  description,
  type = "button",
  className,
  children,
  onClick,
  ...props
}: FilePickerTriggerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    const input = inputRef.current;
    if (!input) return;
    input.value = "";
    input.click();
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFilesChange?.(event.target.files);
  };

  const primaryContent =
    children ??
    (label !== undefined && label !== null ? <span>{label}</span> : null);
  const hasDescription =
    description !== undefined && description !== null && description !== false;
  const isFullWidth = variant === "tile" || /\bw-full\b/.test(className ?? "");

  return (
    <div
      data-slot="file-picker-trigger"
      className={cn(isFullWidth ? "flex w-full" : "inline-flex max-w-full")}
    >
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        capture={capture}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        data-slot="file-picker-trigger-input"
        className="sr-only"
        onChange={handleInputChange}
      />
      <button
        type={type}
        disabled={disabled}
        aria-disabled={disabled || undefined}
        data-slot="file-picker-trigger-button"
        data-variant={variant}
        onClick={handleButtonClick}
        className={cn(
          "ui-state-layer inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius-lg)] border text-sm font-medium transition-all outline-hidden select-none",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "active:[transform:var(--press)] motion-reduce:transition-none",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
          variant === "tile"
            ? "w-full flex-col gap-1.5 rounded-[var(--radius-xl)] border-dashed border-border bg-card px-4 py-5 text-center text-foreground hover:border-primary/50"
            : "gap-2 border-border bg-secondary px-4 py-2 text-start text-secondary-foreground shadow-[var(--shadow-sm)]",
          className,
        )}
        {...props}
      >
        {icon ? (
          <span
            data-slot="file-picker-trigger-icon"
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 items-center justify-center",
              variant === "tile"
                ? "size-10 rounded-[var(--radius-lg)] bg-primary/10 text-primary [&_svg:not([class*='size-'])]:size-5"
                : "[&_svg:not([class*='size-'])]:size-4",
            )}
          >
            {icon}
          </span>
        ) : null}
        {hasDescription ? (
          <span
            className={cn(
              "flex min-w-0 flex-col gap-0.5",
              variant === "tile" ? "items-center text-center" : "text-start",
            )}
          >
            {primaryContent}
            <span
              data-slot="file-picker-trigger-description"
              className="text-xs font-normal text-muted-foreground"
            >
              {description}
            </span>
          </span>
        ) : (
          primaryContent
        )}
      </button>
    </div>
  );
}
