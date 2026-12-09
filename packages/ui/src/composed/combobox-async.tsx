"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import { CheckIcon, ChevronDownIcon } from "../icons.js";
import {
  fieldControlVariants,
  resolveFieldState,
} from "../lib/field-control.js";
import { isImeComposing } from "../lib/ime.js";
import { cn } from "../lib/utils.js";
import { Popover, PopoverAnchor, PopoverContent } from "../popover.js";
import { Spinner } from "../spinner.js";
import { type ComboboxOption, normalizeOption } from "./combobox.js";

export type { ComboboxOption };

export type ComboboxAsyncProps = {
  loadOptions: (
    query: string,
    signal: AbortSignal,
  ) => Promise<(ComboboxOption | string)[]>;
  value?: ComboboxOption | string | null;
  /** Display label for the button trigger when the selected option is not in current results. */
  valueLabel?: React.ReactNode;
  onChange?: (option: ComboboxOption | null) => void;
  placeholder?: string;
  /** Button trigger only: placeholder of the search box inside the popover. */
  searchPlaceholder?: string;
  minChars?: number; // default 1
  debounce?: number; // default 250ms
  emptyText?: string;
  errorText?: string;
  locale?: string;
  /**
   * "input" (default): text input with live remote suggestions in a popover.
   * "button": button showing `valueLabel` or the selected label; opens a popover with a remote-search box and the same listbox.
   */
  trigger?: "input" | "button";
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  size?: "sm" | "md" | "lg" | "default" | "touch";
  name?: string;
  "data-testid"?: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLButtonElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement | HTMLButtonElement>;
};

function normalizeOptionOrNull(
  opt?: ComboboxOption | string | null,
): ComboboxOption | null {
  if (!opt) return null;
  if (typeof opt === "string") return { value: opt, label: opt };
  return opt;
}

const sizeStyles: Record<
  "sm" | "md" | "lg" | "default" | "touch",
  { icon: string }
> = {
  sm: { icon: "size-3.5 end-2" },
  md: { icon: "size-4 end-2.5" },
  default: { icon: "size-4 end-2.5" },
  lg: { icon: "size-4 end-3" },
  touch: { icon: "size-4 end-3" },
};

const searchClass = cn(
  fieldControlVariants({
    size: "default",
    state: "default",
    adornment: "none",
  }),
  "mb-1 h-9",
);

/** Next enabled index from `from` in direction `dir`, wrapping. A `from` of -1 starts at the matching edge. */
function stepEnabledIndex(
  list: ComboboxOption[],
  from: number,
  dir: 1 | -1,
): number {
  const n = list.length;
  if (n === 0) return -1;
  const start = from < 0 ? (dir === 1 ? -1 : n) : from;
  for (let i = 1; i <= n; i++) {
    const idx = (((start + dir * i) % n) + n) % n;
    const item = list[idx];
    if (item && !item.disabled) {
      return idx;
    }
  }
  return from;
}

/**
 * Debounced remote search combobox with input or button trigger, in-flight
 * abort cancellation, loading spinner, error state handling, and W3C combobox ARIA semantics.
 */
export const ComboboxAsync = forwardRef<
  HTMLInputElement | HTMLButtonElement,
  ComboboxAsyncProps
>(function ComboboxAsync(
  {
    loadOptions,
    value: valueProp,
    valueLabel,
    onChange,
    placeholder,
    searchPlaceholder,
    minChars = 1,
    debounce = 250,
    emptyText,
    errorText,
    locale = "fa-IR",
    trigger = "input",
    disabled = false,
    className,
    id: idProp,
    "aria-label": ariaLabel,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedby,
    size = "md",
    name,
    "data-testid": testId,
    onBlur: onBlurProp,
    onFocus: onFocusProp,
  },
  forwardedRef,
) {
  const baseId = useId();
  const inputId = idProp ?? `${baseId}-input`;
  const listboxId = `${baseId}-listbox`;
  const searchId = `${baseId}-search`;
  const isButton = trigger === "button";

  const isFa = !locale || locale.toLowerCase().startsWith("fa");
  const resolvedPlaceholder = placeholder ?? (isFa ? "جست‌وجو…" : "Search…");
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? (isFa ? "جست‌وجو…" : "Search…");
  const resolvedEmptyText =
    emptyText ?? (isFa ? "چیزی پیدا نشد" : "No options found");
  const resolvedErrorText =
    errorText ?? (isFa ? "خطا در بارگذاری اطلاعات" : "Error loading options");
  const resolvedLoadingText = isFa ? "در حال جست‌وجو…" : "Loading…";
  const resolvedMinCharsText =
    minChars > 0
      ? isFa
        ? `حداقل ${minChars} حرف وارد کنید`
        : `Type at least ${minChars} character(s)`
      : resolvedEmptyText;

  const isControlled = valueProp !== undefined;
  const normalizedValueProp = useMemo(
    () => (isControlled ? normalizeOptionOrNull(valueProp) : undefined),
    [isControlled, valueProp],
  );

  const [uncontrolledOption, setUncontrolledOption] =
    useState<ComboboxOption | null>(() => normalizeOptionOrNull(valueProp));
  const selectedOption = isControlled
    ? (normalizedValueProp ?? null)
    : uncontrolledOption;

  const [inputValue, setInputValue] = useState(selectedOption?.label ?? "");
  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [options, setOptions] = useState<ComboboxOption[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const isTypingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useImperativeHandle(
    forwardedRef,
    () =>
      (isButton ? buttonRef.current : inputRef.current) as
        | HTMLInputElement
        | HTMLButtonElement,
  );

  // Sync input value when selectedOption changes externally
  useEffect(() => {
    if (!isTypingRef.current) {
      setInputValue(selectedOption?.label ?? "");
    }
  }, [selectedOption]);

  const cancelPendingSearch = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    abortControllerRef.current?.abort();
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cancelPendingSearch();
    };
  }, [cancelPendingSearch]);

  // Debounced remote search
  const triggerSearch = useCallback(
    (query: string) => {
      cancelPendingSearch();

      if (query.trim().length < minChars) {
        setStatus("idle");
        setOptions([]);
        return;
      }

      setStatus("loading");

      timerRef.current = setTimeout(async () => {
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
          const results = await loadOptions(query, controller.signal);
          if (!controller.signal.aborted) {
            setOptions(results.map(normalizeOption));
            setStatus("idle");
            setActiveIndex(-1);
          }
        } catch (err: unknown) {
          if (!controller.signal.aborted) {
            if (err instanceof Error && err.name === "AbortError") {
              return;
            }
            setStatus("error");
            setOptions([]);
          }
        }
      }, debounce);
    },
    [cancelPendingSearch, loadOptions, minChars, debounce],
  );

  // Auto-scroll highlighted option into view
  useEffect(() => {
    if (open && activeIndex >= 0) {
      const el = document.getElementById(`${baseId}-option-${activeIndex}`);
      el?.scrollIntoView?.({ block: "nearest" });
    }
  }, [open, activeIndex, baseId]);

  const selectOption = useCallback(
    (opt: ComboboxOption) => {
      cancelPendingSearch();

      isTypingRef.current = false;
      if (!isControlled) {
        setUncontrolledOption(opt);
      }
      setInputValue(opt.label);
      setSearchQuery("");
      if (isButton) {
        setOptions([]);
      }
      setActiveIndex(-1);
      setOpen(false);
      setStatus("idle");
      onChange?.(opt);
      (isButton ? buttonRef.current : inputRef.current)?.focus();
    },
    [cancelPendingSearch, isControlled, isButton, onChange],
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    isTypingRef.current = true;
    setInputValue(nextVal);
    setOpen(true);
    setActiveIndex(-1);
    triggerSearch(nextVal);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(stepEnabledIndex(options, -1, 1));
      } else if (options.length > 0) {
        setActiveIndex(stepEnabledIndex(options, activeIndex, 1));
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(stepEnabledIndex(options, -1, -1));
      } else if (options.length > 0) {
        setActiveIndex(stepEnabledIndex(options, activeIndex, -1));
      }
    } else if (e.key === "Enter" && !isImeComposing(e)) {
      if (open) {
        e.preventDefault();
        const activeOpt = activeIndex >= 0 ? options[activeIndex] : undefined;
        if (activeOpt && !activeOpt.disabled) {
          selectOption(activeOpt);
        } else if (options.length > 0) {
          const firstEnabled = options.find((o) => !o.disabled);
          if (firstEnabled) {
            selectOption(firstEnabled);
          }
        }
      }
    } else if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
      }
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const related = e.relatedTarget as Node | null;
    if (containerRef.current?.contains(related)) {
      return;
    }

    isTypingRef.current = false;
    if (selectedOption) {
      setInputValue(selectedOption.label);
    } else {
      setInputValue("");
    }

    setOpen(false);
    onBlurProp?.(e);
  };

  const handleFocus = (
    e: React.FocusEvent<HTMLInputElement | HTMLButtonElement>,
  ) => {
    onFocusProp?.(e);
  };

  const handleClick = () => {
    if (!disabled && !open) {
      setOpen(true);
      if (minChars === 0 && options.length === 0 && status === "idle") {
        triggerSearch(inputValue);
      }
    }
  };

  const openButtonPopover = (mode: "select" | "first" | "last") => {
    setSearchQuery("");
    const n = options.length;
    const selectedIdx = selectedOption
      ? options.findIndex((o) => o.value === selectedOption.value)
      : -1;
    let next = selectedIdx;
    if (mode === "first") {
      next = Math.max(selectedIdx, 0);
    } else if (mode === "last") {
      next = selectedIdx >= 0 ? selectedIdx : n - 1;
    }
    setActiveIndex(n === 0 ? -1 : next);
    setOpen(true);
    if (minChars === 0) {
      triggerSearch("");
    }
  };

  const resetButtonPopover = () => {
    cancelPendingSearch();
    setOpen(false);
    setSearchQuery("");
    setOptions([]);
    setStatus("idle");
    setActiveIndex(-1);
  };

  // Closing from the button (click, Enter, Space, Escape, Tab) returns focus to it.
  const closeButtonPopover = () => {
    resetButtonPopover();
    buttonRef.current?.focus();
  };

  const handleButtonOpenChange = (next: boolean) => {
    if (!next) {
      resetButtonPopover();
    }
  };

  const handleButtonClick = () => {
    if (disabled) return;
    if (open) {
      closeButtonPopover();
    } else {
      openButtonPopover("select");
    }
  };

  const handleButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "Enter" ||
      e.key === " "
    ) {
      e.preventDefault();
      if (open) {
        if (e.key === "Enter" || e.key === " ") {
          closeButtonPopover();
        }
        return;
      }
      if (e.key === "ArrowDown") {
        openButtonPopover("first");
      } else if (e.key === "ArrowUp") {
        openButtonPopover("last");
      } else {
        openButtonPopover("select");
      }
    }
  };

  const handleButtonBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
    const related = e.relatedTarget as Node | null;
    const listbox = document.getElementById(listboxId);
    if (
      related &&
      (related === searchRef.current || listbox?.contains(related))
    ) {
      return;
    }
    onBlurProp?.(e);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    setSearchQuery(nextVal);
    setActiveIndex(-1);
    triggerSearch(nextVal);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        stepEnabledIndex(options, activeIndex, e.key === "ArrowDown" ? 1 : -1),
      );
    } else if (e.key === "Enter" && !isImeComposing(e)) {
      e.preventDefault();
      const activeOpt = activeIndex >= 0 ? options[activeIndex] : undefined;
      if (activeOpt && !activeOpt.disabled) {
        selectOption(activeOpt);
      } else if (options.length > 0) {
        const firstEnabled = options.find((o) => !o.disabled);
        if (firstEnabled) {
          selectOption(firstEnabled);
        }
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeButtonPopover();
    } else if (e.key === "Tab") {
      // Keep focus inside the trigger instead of letting Tab leave the portal.
      e.preventDefault();
      closeButtonPopover();
    }
  };

  const currentSize = sizeStyles[size];
  const fieldSize = size === "lg" || size === "touch" ? "touch" : "default";
  const triggerControlClass = fieldControlVariants({
    size: fieldSize,
    state: resolveFieldState({ disabled, invalid: ariaInvalid }),
    adornment: "end",
  });

  const matchedOptionLabel =
    typeof valueProp === "string" && selectedOption
      ? options.find((opt) => opt.value === selectedOption.value)?.label
      : undefined;
  const resolvedSelectedLabel = matchedOptionLabel ?? selectedOption?.label;
  const hasValueLabel =
    valueLabel !== undefined &&
    valueLabel !== null &&
    valueLabel !== false &&
    valueLabel !== "";
  const displayLabel = hasValueLabel ? valueLabel : resolvedSelectedLabel;
  const hasDisplayLabel =
    hasValueLabel ||
    (resolvedSelectedLabel !== undefined && resolvedSelectedLabel !== "");

  const activeQuery = isButton ? searchQuery : inputValue;

  const listboxBody =
    status === "loading" ? (
      <div
        className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground select-none"
        role="status"
      >
        <Spinner size="sm" className="size-4" decorative />
        <span>{resolvedLoadingText}</span>
      </div>
    ) : status === "error" ? (
      <div
        className="py-6 text-center text-sm text-destructive select-none"
        role="alert"
      >
        {resolvedErrorText}
      </div>
    ) : options.length === 0 ? (
      <div
        className="py-6 text-center text-sm text-muted-foreground select-none"
        role="presentation"
      >
        {activeQuery.trim().length < minChars
          ? resolvedMinCharsText
          : resolvedEmptyText}
      </div>
    ) : (
      options.map((option, flatIndex) => {
        const isSelected = selectedOption?.value === option.value;
        const isActive = flatIndex === activeIndex;
        return (
          // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard navigation handled by combobox input
          <div
            key={option.value}
            id={`${baseId}-option-${flatIndex}`}
            role="option"
            tabIndex={-1}
            aria-selected={isSelected}
            aria-disabled={option.disabled}
            data-highlighted={isActive ? "" : undefined}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              if (!option.disabled) {
                selectOption(option);
              }
            }}
            onMouseEnter={() => {
              if (!option.disabled) {
                setActiveIndex(flatIndex);
              }
            }}
            className={cn(
              "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 ps-2.5 pe-8 text-start text-sm outline-hidden transition-colors",
              isActive && "bg-accent text-accent-foreground",
              isSelected && !isActive && "text-foreground font-medium",
              option.disabled &&
                "pointer-events-none opacity-50 cursor-not-allowed",
            )}
          >
            {option.description ? (
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{option.label}</span>
                <span className="truncate text-xs text-muted-foreground text-start">
                  {option.description}
                </span>
              </span>
            ) : (
              <span className="truncate">{option.label}</span>
            )}
            {isSelected && (
              <span
                className="absolute end-2.5 flex size-4 items-center justify-center text-primary"
                aria-hidden="true"
              >
                <CheckIcon className="size-4" />
              </span>
            )}
          </div>
        );
      })
    );

  return (
    <Popover
      open={open}
      onOpenChange={isButton ? handleButtonOpenChange : setOpen}
    >
      <PopoverAnchor asChild>
        <div ref={containerRef} className="relative w-full">
          {isButton ? (
            <button
              ref={buttonRef}
              type="button"
              id={inputId}
              role="combobox"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedby}
              aria-label={ariaLabel}
              disabled={disabled}
              onClick={handleButtonClick}
              onKeyDown={handleButtonKeyDown}
              onFocus={handleFocus}
              onBlur={handleButtonBlur}
              data-testid={testId}
              className={cn(
                triggerControlClass,
                "relative flex cursor-pointer items-center",
                size === "sm" && "h-8 text-xs ps-2.5 pe-7",
                className,
              )}
            >
              <span
                className={cn(
                  "min-w-0 flex-1 truncate",
                  !hasDisplayLabel && "text-muted-foreground",
                )}
              >
                {hasDisplayLabel ? displayLabel : resolvedPlaceholder}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center justify-center text-muted-foreground",
                  currentSize.icon,
                )}
              >
                <ChevronDownIcon
                  className={cn(
                    "size-full opacity-60 transition-transform duration-200",
                    open && "rotate-180",
                  )}
                />
              </span>
            </button>
          ) : (
            <>
              <input
                ref={inputRef}
                id={inputId}
                role="combobox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-activedescendant={
                  open && activeIndex >= 0
                    ? `${baseId}-option-${activeIndex}`
                    : undefined
                }
                aria-invalid={ariaInvalid}
                aria-describedby={ariaDescribedby}
                aria-label={ariaLabel}
                disabled={disabled}
                placeholder={resolvedPlaceholder}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onClick={handleClick}
                data-testid={testId}
                className={cn(
                  triggerControlClass,
                  size === "sm" && "h-8 text-xs ps-2.5 pe-7",
                  className,
                )}
              />
              {status === "loading" ? (
                <div
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 flex items-center justify-center text-muted-foreground pointer-events-none",
                    currentSize.icon,
                  )}
                >
                  <Spinner
                    size="sm"
                    className="size-full text-muted-foreground"
                    decorative
                  />
                </div>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  disabled={disabled}
                  onClick={() => {
                    if (!disabled) {
                      setOpen((prev) => !prev);
                      inputRef.current?.focus();
                    }
                  }}
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none",
                    currentSize.icon,
                  )}
                >
                  <ChevronDownIcon
                    className={cn(
                      "size-full opacity-60 transition-transform duration-200",
                      open && "rotate-180",
                    )}
                  />
                </button>
              )}
            </>
          )}
          {name ? (
            <input
              type="hidden"
              name={name}
              value={selectedOption?.value ?? ""}
            />
          ) : null}
        </div>
      </PopoverAnchor>
      {isButton ? (
        <PopoverContent
          align="start"
          sideOffset={4}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            searchRef.current?.focus();
          }}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            // Clicks on the trigger toggle it; they must not dismiss first.
            if (containerRef.current?.contains(e.target as Node)) {
              e.preventDefault();
            }
          }}
          className="w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)] p-1"
        >
          <input
            ref={searchRef}
            id={searchId}
            type="search"
            autoComplete="off"
            aria-label={resolvedSearchPlaceholder}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              open && activeIndex >= 0
                ? `${baseId}-option-${activeIndex}`
                : undefined
            }
            placeholder={resolvedSearchPlaceholder}
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            className={searchClass}
          />
          <div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel ?? resolvedPlaceholder}
            className="max-h-60 overflow-y-auto"
          >
            {listboxBody}
          </div>
        </PopoverContent>
      ) : (
        <PopoverContent
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel ?? resolvedPlaceholder}
          align="start"
          sideOffset={4}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)] p-1 max-h-60 overflow-y-auto"
        >
          {listboxBody}
        </PopoverContent>
      )}
    </Popover>
  );
});

ComboboxAsync.displayName = "ComboboxAsync";
