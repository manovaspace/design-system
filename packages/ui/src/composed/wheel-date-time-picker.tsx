"use client";

import { useState } from "react";
import { Button } from "../button.js";
import { CalendarIcon, XMarkIcon } from "../icons.js";
import {
  fieldControlVariants,
  resolveFieldState,
} from "../lib/field-control.js";
import { persianizeDigits } from "../lib/persian.js";
import { cn } from "../lib/utils.js";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../sheet.js";
import {
  addDaysToIsoDate,
  buildJalaliDateColumns,
  clampJalaliDay,
  datePartsInTimeZone,
  formatWheelDigit,
  isoToJalali,
  type JalaliDate,
  jalaliToIso,
  pad2,
  spanOutOfBounds,
  todayIsoInTimeZone,
  validIsoDate,
  WheelColumn,
  type WheelLocale,
  type WheelOption,
  wallTimeToInstant,
} from "./wheel-date-shared.js";

/** @experimental */
export type WheelDateTimePickerProps = {
  /** ISO-8601 instant (e.g. "2026-11-29T13:05:00.000Z"). Empty or null shows the placeholder. */
  value?: string | null;
  /** Emits an ISO-8601 UTC instant on confirm, or `null` when cleared. */
  onValueChange: (value: string | null) => void;
  /** IANA timezone used to display and interpret wall time. Defaults to "Asia/Tehran". */
  timeZone?: string;
  /** Display locale ("fa" or "en"). Defaults to "fa". */
  locale?: "fa" | "en";
  /** "YYYY-MM-DD" calendar day lower bound in `timeZone`. Earlier days are disabled. */
  min?: string;
  /** "YYYY-MM-DD" calendar day upper bound in `timeZone`. Later days are disabled. */
  max?: string;
  /** Initializes the sheet draft to current time in `timeZone` when `value` is empty. Defaults to true. */
  defaultToNow?: boolean;
  /** Shows an accessible clear button while a value is set. */
  clearable?: boolean;
  disabled?: boolean;
  /** Shown when no value is set. */
  placeholder?: string;
  labels?: {
    title?: string;
    confirm?: string;
    cancel?: string;
    clear?: string;
    close?: string;
    today?: string;
    yesterday?: string;
    year?: string;
    month?: string;
    day?: string;
    hour?: string;
    minute?: string;
  };
  /** Forwarded to the trigger button, so an external `<label htmlFor>` names the field. */
  id?: string;
  /** Accessible name for the trigger. */
  "aria-label"?: string;
  /** Accessible name source for the trigger, e.g. the id of an external label. */
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  size?: "default" | "touch";
  className?: string;
};

type WheelDateTimeDraft = {
  date: JalaliDate;
  hour: number;
  minute: number;
};

const DEFAULT_LABELS = {
  fa: {
    title: "انتخاب تاریخ و ساعت",
    confirm: "تأیید",
    cancel: "انصراف",
    clear: "پاک کردن تاریخ و ساعت",
    close: "بستن",
    today: "امروز",
    yesterday: "دیروز",
    year: "سال",
    month: "ماه",
    day: "روز",
    hour: "ساعت",
    minute: "دقیقه",
  },
  en: {
    title: "Select date & time",
    confirm: "Confirm",
    cancel: "Cancel",
    clear: "Clear date and time",
    close: "Close",
    today: "Today",
    yesterday: "Yesterday",
    year: "Year",
    month: "Month",
    day: "Day",
    hour: "Hour",
    minute: "Minute",
  },
} as const;

function parseInstantParts(
  value: string | null | undefined,
  timeZone: string,
): WheelDateTimeDraft | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const parts = datePartsInTimeZone(parsed, timeZone);
  const gregorianIso = `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
  return {
    date: isoToJalali(gregorianIso),
    hour: parts.hour,
    minute: parts.minute,
  };
}

function formatDisplayValue(
  draft: WheelDateTimeDraft,
  locale: WheelLocale,
): string {
  const formatted = `${draft.date.year}/${pad2(draft.date.month)}/${pad2(draft.date.day)} · ${pad2(draft.hour)}:${pad2(draft.minute)}`;
  return locale === "fa" ? persianizeDigits(formatted) : formatted;
}

function buildTimeOptions(count: number, locale: WheelLocale): WheelOption[] {
  const options: WheelOption[] = [];
  for (let value = 0; value < count; value += 1) {
    options.push({
      value,
      label: formatWheelDigit(pad2(value), locale),
      disabled: false,
    });
  }
  return options;
}

/**
 * Jalali (Persian) wheel-style date and 24-hour time picker. Opens a bottom sheet
 * with year, month, day, hour and minute columns in `timeZone` (default
 * `Asia/Tehran`) and emits UTC ISO-8601 instants.
 * @experimental
 */
export function WheelDateTimePicker({
  value,
  onValueChange,
  timeZone = "Asia/Tehran",
  locale = "fa",
  min,
  max,
  defaultToNow = true,
  clearable,
  disabled,
  placeholder,
  labels,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  size = "default",
  className,
}: WheelDateTimePickerProps) {
  const text = { ...DEFAULT_LABELS[locale], ...labels };
  const minIso = validIsoDate(min);
  const maxIso = validIsoDate(max);
  const selected = parseInstantParts(value, timeZone);

  const resolveInitialDraft = (): WheelDateTimeDraft => {
    if (selected) return selected;
    const now = datePartsInTimeZone(new Date(), timeZone);
    const todayIso = `${now.year}-${pad2(now.month)}-${pad2(now.day)}`;
    return {
      date: isoToJalali(todayIso),
      hour: defaultToNow ? now.hour : 0,
      minute: defaultToNow ? now.minute : 0,
    };
  };

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<WheelDateTimeDraft>(resolveInitialDraft);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDraft(resolveInitialDraft());
    }
    setOpen(next);
  };

  const triggerText = selected
    ? formatDisplayValue(selected, locale)
    : placeholder || text.title;

  const { years, months, days } = buildJalaliDateColumns(draft.date, {
    locale,
    timeZone,
    minIso,
    maxIso,
  });
  const hours = buildTimeOptions(24, locale);
  const minutes = buildTimeOptions(60, locale);

  const todayIso = todayIsoInTimeZone(timeZone);
  const yesterdayIso = addDaysToIsoDate(todayIso, -1);
  const todayDisabled = spanOutOfBounds(todayIso, todayIso, minIso, maxIso);
  const yesterdayDisabled = spanOutOfBounds(
    yesterdayIso,
    yesterdayIso,
    minIso,
    maxIso,
  );

  const draftIso = jalaliToIso(draft.date);
  const draftInBounds = !spanOutOfBounds(draftIso, draftIso, minIso, maxIso);

  const confirm = () => {
    if (!draftInBounds) return;
    const [year = 1970, month = 1, day = 1] = draftIso.split("-").map(Number);
    onValueChange(
      wallTimeToInstant(year, month, day, draft.hour, draft.minute, timeZone),
    );
    setOpen(false);
  };

  return (
    <div className={cn("flex w-full min-w-0 items-center gap-1.5", className)}>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetTrigger asChild>
          <button
            type="button"
            id={id}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            className={cn(
              fieldControlVariants({
                size,
                state: resolveFieldState({
                  disabled,
                  invalid: ariaInvalid === true || ariaInvalid === "true",
                }),
                adornment: "none",
              }),
              "flex flex-1 cursor-pointer items-center justify-start gap-2 font-normal",
              !selected && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{triggerText}</span>
          </button>
        </SheetTrigger>
        <SheetContent
          side="bottom"
          closeLabel={text.close}
          className="max-h-[85dvh] overflow-y-auto"
        >
          <SheetHeader>
            <SheetTitle>{text.title}</SheetTitle>
            <SheetDescription className="sr-only">
              {text.title}
            </SheetDescription>
          </SheetHeader>
          <div className="flex items-center gap-2 px-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={todayDisabled}
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  date: isoToJalali(todayIsoInTimeZone(timeZone)),
                }))
              }
            >
              {text.today}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={yesterdayDisabled}
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  date: isoToJalali(
                    addDaysToIsoDate(todayIsoInTimeZone(timeZone), -1),
                  ),
                }))
              }
            >
              {text.yesterday}
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 px-4 pb-2 sm:grid-cols-5 sm:gap-2">
            <div className="grid grid-cols-3 gap-2 sm:col-span-3">
              <WheelColumn
                label={text.year}
                options={years}
                selected={draft.date.year}
                onSelect={(year) =>
                  setDraft((current) => ({
                    ...current,
                    date: clampJalaliDay({ ...current.date, year }),
                  }))
                }
              />
              <WheelColumn
                label={text.month}
                options={months}
                selected={draft.date.month}
                onSelect={(month) =>
                  setDraft((current) => ({
                    ...current,
                    date: clampJalaliDay({ ...current.date, month }),
                  }))
                }
              />
              <WheelColumn
                label={text.day}
                options={days}
                selected={draft.date.day}
                onSelect={(day) =>
                  setDraft((current) => ({
                    ...current,
                    date: { ...current.date, day },
                  }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:col-span-2">
              <WheelColumn
                label={text.hour}
                options={hours}
                selected={draft.hour}
                onSelect={(hour) =>
                  setDraft((current) => ({ ...current, hour }))
                }
              />
              <WheelColumn
                label={text.minute}
                options={minutes}
                selected={draft.minute}
                onSelect={(minute) =>
                  setDraft((current) => ({ ...current, minute }))
                }
              />
            </div>
          </div>
          <SheetFooter className="flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
            >
              {text.cancel}
            </Button>
            <Button
              type="button"
              className="flex-1"
              disabled={!draftInBounds}
              onClick={confirm}
            >
              {text.confirm}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {clearable && selected && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          onClick={() => onValueChange(null)}
          aria-label={text.clear}
          className="size-11 shrink-0"
        >
          <XMarkIcon className="size-4" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
