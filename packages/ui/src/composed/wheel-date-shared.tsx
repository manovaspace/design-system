"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import DateObject from "react-date-object";
import gregorian from "react-date-object/calendars/gregorian";
import persian from "react-date-object/calendars/persian";
import { persianizeDigits } from "../lib/persian.js";
import { cn } from "../lib/utils.js";

export type JalaliDate = { year: number; month: number; day: number };

export type WheelOption = { value: number; label: string; disabled: boolean };

export type WheelLocale = "fa" | "en";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const YEARS_BACK = 100;
const YEARS_FORWARD = 20;
const SCROLL_SETTLE_MS = 120;

export const JALALI_MONTH_NAMES_FA = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export const JALALI_MONTH_NAMES_EN = [
  "Farvardin",
  "Ordibehesht",
  "Khordad",
  "Tir",
  "Mordad",
  "Shahrivar",
  "Mehr",
  "Aban",
  "Azar",
  "Dey",
  "Bahman",
  "Esfand",
] as const;

export const pad2 = (value: number) => String(value).padStart(2, "0");

export function formatWheelDigit(
  value: number | string,
  locale: WheelLocale,
): string {
  const raw = String(value);
  return locale === "fa" ? persianizeDigits(raw) : raw;
}

export function validIsoDate(value: string | undefined): string | undefined {
  return value && ISO_DATE.test(value) ? value : undefined;
}

export function isoToJalali(iso: string): JalaliDate {
  const date = new DateObject({
    date: iso,
    format: "YYYY-MM-DD",
    calendar: gregorian,
  }).convert(persian);
  return { year: date.year, month: date.month.number, day: date.day };
}

export function jalaliToIso(date: JalaliDate): string {
  const gregorianDate = new DateObject({
    year: date.year,
    month: date.month,
    day: date.day,
    calendar: persian,
  }).convert(gregorian);
  return `${gregorianDate.year}-${pad2(gregorianDate.month.number)}-${pad2(gregorianDate.day)}`;
}

export function jalaliMonthLength(year: number, month: number): number {
  return new DateObject({ year, month, day: 1, calendar: persian }).month
    .length;
}

export function clampJalaliDay(date: JalaliDate): JalaliDate {
  return {
    ...date,
    day: Math.min(date.day, jalaliMonthLength(date.year, date.month)),
  };
}

/** True when the inclusive [first, last] ISO span lies entirely outside [min, max]. */
export function spanOutOfBounds(
  first: string,
  last: string,
  min: string | undefined,
  max: string | undefined,
): boolean {
  return (
    (min !== undefined && last < min) || (max !== undefined && first > max)
  );
}

/** Wall-clock date and time parts for an instant in `timeZone`. */
export function datePartsInTimeZone(
  date: Date,
  timeZone: string,
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour") % 24,
    minute: read("minute"),
  };
}

/** Today's calendar date in `timeZone` (defaults to Asia/Tehran), as "YYYY-MM-DD". */
export function todayIsoInTimeZone(timeZone = "Asia/Tehran"): string {
  const parts = datePartsInTimeZone(new Date(), timeZone);
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
}

/** Adds `deltaDays` calendar days to a Gregorian "YYYY-MM-DD" date. */
export function addDaysToIsoDate(iso: string, deltaDays: number): string {
  const [year = 1970, month = 1, day = 1] = iso.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

/** Converts wall-clock time in `timeZone` to a UTC ISO-8601 instant string. */
export function wallTimeToInstant(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): string {
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let instant = target;
  // Reconcile the requested wall time against the target zone's UTC offset.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = datePartsInTimeZone(new Date(instant), timeZone);
    const projected = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
    );
    const adjustment = target - projected;
    instant += adjustment;
    if (adjustment === 0) break;
  }
  return new Date(instant).toISOString();
}

export function buildJalaliDateColumns(
  draft: JalaliDate,
  {
    locale,
    timeZone = "Asia/Tehran",
    minIso,
    maxIso,
  }: {
    locale: WheelLocale;
    timeZone?: string;
    minIso?: string;
    maxIso?: string;
  },
): { years: WheelOption[]; months: WheelOption[]; days: WheelOption[] } {
  const todayYear = isoToJalali(todayIsoInTimeZone(timeZone)).year;
  // The window is today-100..today+20; a draft outside it still gets a row.
  const firstYear = Math.min(todayYear - YEARS_BACK, draft.year);
  const lastYear = Math.max(todayYear + YEARS_FORWARD, draft.year);

  const years: WheelOption[] = [];
  for (let year = firstYear; year <= lastYear; year += 1) {
    const first = jalaliToIso({ year, month: 1, day: 1 });
    const last = jalaliToIso({
      year,
      month: 12,
      day: jalaliMonthLength(year, 12),
    });
    years.push({
      value: year,
      label: formatWheelDigit(year, locale),
      disabled: spanOutOfBounds(first, last, minIso, maxIso),
    });
  }

  const monthNames =
    locale === "fa" ? JALALI_MONTH_NAMES_FA : JALALI_MONTH_NAMES_EN;
  const months: WheelOption[] = monthNames.map((name, index) => {
    const month = index + 1;
    const first = jalaliToIso({ year: draft.year, month, day: 1 });
    const last = jalaliToIso({
      year: draft.year,
      month,
      day: jalaliMonthLength(draft.year, month),
    });
    return {
      value: month,
      label: name,
      disabled: spanOutOfBounds(first, last, minIso, maxIso),
    };
  });

  const dayCount = jalaliMonthLength(draft.year, draft.month);
  const days: WheelOption[] = [];
  for (let day = 1; day <= dayCount; day += 1) {
    const iso = jalaliToIso({ year: draft.year, month: draft.month, day });
    days.push({
      value: day,
      label: formatWheelDigit(day, locale),
      disabled: spanOutOfBounds(iso, iso, minIso, maxIso),
    });
  }

  return { years, months, days };
}

function centerItem(list: HTMLElement, index: number) {
  const item = list.querySelectorAll<HTMLElement>('[role="option"]')[index];
  if (!item) return;
  list.scrollTop =
    item.offsetTop + item.offsetHeight / 2 - list.clientHeight / 2;
}

export type WheelColumnProps = {
  label: string;
  options: WheelOption[];
  selected: number;
  onSelect: (value: number) => void;
};

export function WheelColumn({
  label,
  options,
  selected,
  onSelect,
}: WheelColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const selectedIndex = options.findIndex(
    (option) => option.value === selected,
  );

  // Keep the selected row centred whenever the selection changes.
  useEffect(() => {
    const list = listRef.current;
    if (list && selectedIndex >= 0) centerItem(list, selectedIndex);
  }, [selectedIndex]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const handleScroll = () => {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const list = listRef.current;
      if (!list) return;
      const itemHeight =
        list.querySelector<HTMLElement>('[role="option"]')?.offsetHeight || 1;
      const index = Math.min(
        Math.max(Math.round(list.scrollTop / itemHeight), 0),
        options.length - 1,
      );
      const next = options[index];
      if (!next || next.disabled) {
        if (selectedIndex >= 0) centerItem(list, selectedIndex);
        return;
      }
      if (next.value !== selected) onSelect(next.value);
    }, SCROLL_SETTLE_MS);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (selectedIndex >= 0 && !options[selectedIndex]?.disabled) {
        onSelect(selected);
      }
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    let index = selectedIndex + step;
    while (index >= 0 && index < options.length && options[index]?.disabled) {
      index += step;
    }
    const next = options[index];
    if (next && !next.disabled) onSelect(next.value);
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-center text-xs text-muted-foreground">{label}</span>
      <div className="relative">
        <div
          ref={listRef}
          role="listbox"
          tabIndex={0}
          aria-label={label}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          className="relative h-[200px] snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] py-20 outline-hidden focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {options.map((option) => (
            <div
              key={option.value}
              role="option"
              tabIndex={-1}
              aria-selected={option.value === selected}
              aria-disabled={option.disabled}
              onClick={() => {
                if (!option.disabled) onSelect(option.value);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                event.stopPropagation();
                if (!option.disabled) onSelect(option.value);
              }}
              className={cn(
                "flex h-10 snap-center cursor-pointer select-none items-center justify-center text-sm",
                option.value === selected
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground",
                option.disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {option.label}
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 border-y border-border"
        />
      </div>
    </div>
  );
}
