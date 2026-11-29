"use client";

import { useState } from "react";
import { Button } from "../button.js";
import { CalendarIcon } from "../icons.js";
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
  buildJalaliDateColumns,
  clampJalaliDay,
  isoToJalali,
  type JalaliDate,
  jalaliToIso,
  pad2,
  spanOutOfBounds,
  todayIsoInTimeZone,
  validIsoDate,
  WheelColumn,
} from "./wheel-date-shared.js";

/** @experimental */
export type WheelDatePickerProps = {
  /** "YYYY-MM-DD" Gregorian. Empty or undefined shows the placeholder. */
  value?: string;
  /** Emits "YYYY-MM-DD" Gregorian, only on confirm. */
  onValueChange: (next: string) => void;
  /** "YYYY-MM-DD" Gregorian lower bound. Earlier days are disabled. */
  min?: string;
  /** "YYYY-MM-DD" Gregorian upper bound. Later days are disabled. */
  max?: string;
  /** Only "fa" is supported. Defaults to "fa". */
  locale?: "fa";
  disabled?: boolean;
  /** Shown when no value is set. */
  placeholder?: string;
  labels?: {
    title?: string;
    confirm?: string;
    cancel?: string;
    year?: string;
    month?: string;
    day?: string;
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

const DEFAULT_LABELS = {
  title: "انتخاب تاریخ",
  confirm: "تأیید",
  cancel: "انصراف",
  year: "سال",
  month: "ماه",
  day: "روز",
};

/**
 * Jalali (Persian) wheel-style date picker. Opens a bottom sheet with year,
 * month and day columns. The value is Gregorian "YYYY-MM-DD".
 * @experimental
 */
export function WheelDatePicker({
  value,
  onValueChange,
  min,
  max,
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
}: WheelDatePickerProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const minIso = validIsoDate(min);
  const maxIso = validIsoDate(max);
  const selectedIso = validIsoDate(value);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<JalaliDate>(() =>
    isoToJalali(selectedIso ?? todayIsoInTimeZone()),
  );

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setDraft(isoToJalali(selectedIso ?? todayIsoInTimeZone()));
    }
    setOpen(next);
  };

  const selected = selectedIso ? isoToJalali(selectedIso) : null;
  const triggerText = selected
    ? persianizeDigits(
        `${selected.year}/${pad2(selected.month)}/${pad2(selected.day)}`,
      )
    : placeholder || text.title;

  const { years, months, days } = buildJalaliDateColumns(draft, {
    locale: "fa",
    minIso,
    maxIso,
  });

  const draftIso = jalaliToIso(draft);
  const draftInBounds = !spanOutOfBounds(draftIso, draftIso, minIso, maxIso);

  const confirm = () => {
    if (!draftInBounds) return;
    onValueChange(draftIso);
    setOpen(false);
  };

  return (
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
            "flex cursor-pointer items-center justify-start gap-2 font-normal",
            !selected && "text-muted-foreground",
            className,
          )}
        >
          <CalendarIcon className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{triggerText}</span>
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="max-h-[60vh] overflow-y-auto bg-background text-foreground"
      >
        <SheetHeader>
          <SheetTitle>{text.title}</SheetTitle>
          <SheetDescription className="sr-only">{text.title}</SheetDescription>
        </SheetHeader>
        <div className="grid grid-cols-3 gap-2 px-4 pb-2">
          <WheelColumn
            label={text.year}
            options={years}
            selected={draft.year}
            onSelect={(year) =>
              setDraft((current) => clampJalaliDay({ ...current, year }))
            }
          />
          <WheelColumn
            label={text.month}
            options={months}
            selected={draft.month}
            onSelect={(month) =>
              setDraft((current) => clampJalaliDay({ ...current, month }))
            }
          />
          <WheelColumn
            label={text.day}
            options={days}
            selected={draft.day}
            onSelect={(day) => setDraft((current) => ({ ...current, day }))}
          />
        </div>
        <SheetFooter className="flex-row gap-2 px-4 pb-4">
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
  );
}
