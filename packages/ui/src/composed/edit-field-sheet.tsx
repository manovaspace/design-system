"use client";

import type * as React from "react";
import type { JSX } from "react";
import { useEffect, useId, useRef, useState } from "react";

import { Input } from "../input.js";
import { Field } from "./field.js";
import { ResponsiveSheet } from "./responsive-sheet.js";
import { SheetActions } from "./sheet-actions.js";

export type EditFieldSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  label: string;
  value: string;
  helper?: string;
  maxLength?: number; // default 120
  required?: boolean; // default true
  requiredMessage: string;
  saveFailedMessage: string;
  validate?: (next: string) => string | null;
  onSave: (next: string) => Promise<void>; // rejecting keeps the sheet open
  saveLabel: string;
  cancelLabel: string;
  closeLabel: string;
  inputMode?: "text" | "numeric" | "tel";
  autoComplete?: string;
  dir?: "ltr" | "rtl" | "auto";
};

/**
 * Responsive single-field edit sheet.
 * Full-screen sheet below `md`, centred dialog from `md` via CSS.
 * Automatically manages draft state, autofocus, whitespace normalization,
 * submit gating and error recovery.
 */
export function EditFieldSheet({
  open,
  onOpenChange,
  title,
  label,
  value,
  helper,
  maxLength = 120,
  required = true,
  requiredMessage,
  saveFailedMessage,
  validate,
  onSave,
  saveLabel,
  cancelLabel,
  closeLabel,
  inputMode = "text",
  autoComplete,
  dir,
}: EditFieldSheetProps): JSX.Element {
  const inputId = useId();
  const formId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const focusAfterErrorRef = useRef(false);

  const [draft, setDraft] = useState(value);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      focusAfterErrorRef.current = false;
      setDraft(value);
      setFieldError(null);
      setSubmitError(null);
      setIsSaving(false);
    }
  }, [open, value]);

  useEffect(() => {
    if (open && !isSaving && focusAfterErrorRef.current) {
      focusAfterErrorRef.current = false;
      inputRef.current?.focus();
    }
  }, [open, isSaving]);

  const normalizedDraft = draft.trim().replace(/\s+/g, " ");
  const normalizedValue = value.trim().replace(/\s+/g, " ");
  const isUnchanged = normalizedDraft === normalizedValue;
  const isSaveDisabled = isSaving || isUnchanged;

  const requestClose = () => {
    if (!isSaving) {
      onOpenChange(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft(e.target.value);
    if (fieldError) setFieldError(null);
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextValue = draft.trim().replace(/\s+/g, " ");

    if (required && !nextValue) {
      setFieldError(requiredMessage);
      inputRef.current?.focus();
      return;
    }

    if (validate) {
      const validationError = validate(nextValue);
      if (validationError) {
        setFieldError(validationError);
        inputRef.current?.focus();
        return;
      }
    }

    if (nextValue === normalizedValue) {
      return;
    }

    try {
      setIsSaving(true);
      setFieldError(null);
      setSubmitError(null);
      await onSave(nextValue);
      setIsSaving(false);
      onOpenChange(false);
    } catch {
      focusAfterErrorRef.current = true;
      setIsSaving(false);
      setSubmitError(saveFailedMessage);
    }
  };

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) onOpenChange(true);
        else requestClose();
      }}
      presentation="auto"
      title={title}
      closeLabel={closeLabel}
      preventClose={isSaving}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        inputRef.current?.focus();
      }}
      footer={
        <SheetActions
          secondary={{
            label: cancelLabel,
            onClick: requestClose,
            disabled: isSaving,
          }}
          primary={{
            label: saveLabel,
            type: "submit",
            form: formId,
            disabled: isSaveDisabled,
            pending: isSaving,
          }}
          error={submitError}
        />
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          label={label}
          htmlFor={inputId}
          hint={helper}
          error={fieldError}
          required={required}
        >
          <Input
            id={inputId}
            ref={inputRef}
            value={draft}
            onChange={handleChange}
            maxLength={maxLength}
            autoComplete={autoComplete}
            inputMode={inputMode}
            dir={dir}
            disabled={isSaving}
          />
        </Field>
      </form>
    </ResponsiveSheet>
  );
}
