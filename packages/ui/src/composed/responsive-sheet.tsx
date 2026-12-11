"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import type * as React from "react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

import { Button } from "../button.js";
import { XMarkIcon } from "../icons.js";
import { useKeyboardInset } from "../lib/use-keyboard-inset.js";
import { cn } from "../lib/utils.js";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Presentation mode for `ResponsiveSheet`.
 * @experimental
 */
export type ResponsiveSheetPresentation =
  | "modal"
  | "drawer"
  | "bottom"
  | "full"
  | "auto";

/** @experimental */
export type ResponsiveSheetProps = {
  /** Whether the sheet is open. */
  open: boolean;
  /** Called for every close request: close button, Escape, or overlay click. */
  onOpenChange: (open: boolean) => void;
  /** Responsive or fixed sheet geometry. Defaults to `"auto"`. */
  presentation?: ResponsiveSheetPresentation;
  /** Accessible title rendered in the header. */
  title: React.ReactNode;
  /** Optional subtitle rendered under `title` and linked as `aria-describedby`. */
  description?: React.ReactNode;
  /** Accessible name of the close icon button. */
  closeLabel: string;
  /** Pinned footer content (such as `SheetActions`), kept above keyboard and safe area. */
  footer?: React.ReactNode;
  /** Scrollable body content. */
  children: React.ReactNode;
  /** Element or ref to restore focus to when the sheet closes. */
  returnFocus?: React.RefObject<HTMLElement | null> | HTMLElement | null;
  /** Extra classes for the sheet surface. */
  className?: string;
  /** Extra classes for the scrollable body wrapper. */
  bodyClassName?: string;
  /** Blocks close button, Escape, and outside-click dismissal while busy. */
  preventClose?: boolean;
  /** Optional hook to customize initial focus when the sheet opens. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Optional leading control in the header (for example a back button). */
  headerStart?: React.ReactNode;
  /** Optional action controls rendered in the header before the close button. */
  headerActions?: React.ReactNode;
  /** Optional sticky subheader rendered between the header and scrolling body. */
  stickySubheader?: React.ReactNode;
  /** Ref forwarded to the dialog heading (always `tabIndex={-1}` for programmatic focus). */
  headingRef?: React.Ref<HTMLHeadingElement>;
  /** Ref forwarded to the scrollable body container. */
  bodyRef?: React.Ref<HTMLDivElement>;
};

const PRESENTATION_CLASSES: Record<ResponsiveSheetPresentation, string> = {
  modal:
    "start-[50%] top-[50%] w-[min(100%-2rem,32rem)] max-h-[min(85dvh,calc(100dvh-var(--responsive-sheet-keyboard-inset,0px)-2rem),48rem)] translate-x-[-50%] rtl:-translate-x-[-50%] translate-y-[-50%] overflow-hidden rounded-[var(--radius-xl)] border border-border data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
  drawer:
    "inset-y-0 end-0 h-dvh max-h-dvh w-full max-w-md rounded-none border-s border-border pb-[var(--responsive-sheet-keyboard-inset,0px)] ltr:data-[state=closed]:slide-out-to-right ltr:data-[state=open]:slide-in-from-right rtl:data-[state=closed]:slide-out-to-left rtl:data-[state=open]:slide-in-from-left",
  bottom:
    "inset-x-0 bottom-0 h-auto max-h-[min(85dvh,48rem)] w-full overflow-hidden rounded-t-[var(--radius-xl)] border-t border-border pb-[var(--responsive-sheet-keyboard-inset,0px)] md:mx-auto md:max-w-lg md:border-x data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
  full: "inset-0 h-dvh max-h-dvh w-full max-w-none rounded-none border-0 pb-[var(--responsive-sheet-keyboard-inset,0px)] data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
  auto: cn(
    "inset-0 h-dvh max-h-dvh w-full max-w-none rounded-none border-0 translate-x-0 translate-y-0 rtl:translate-x-0 max-md:pb-[var(--responsive-sheet-keyboard-inset,0px)] max-md:data-[state=closed]:slide-out-to-bottom max-md:data-[state=open]:slide-in-from-bottom",
    "md:inset-auto md:start-[50%] md:top-[50%] md:h-auto md:w-[min(100%-2rem,32rem)] md:max-h-[min(85dvh,48rem)] md:translate-x-[-50%] md:translate-y-[-50%] md:rtl:-translate-x-[-50%] md:overflow-hidden md:rounded-[var(--radius-xl)] md:border md:border-border md:data-[state=closed]:zoom-out-95 md:data-[state=open]:zoom-in-95",
  ),
};

function resolveReturnFocus(
  returnFocus: ResponsiveSheetProps["returnFocus"],
): HTMLElement | null {
  if (!returnFocus) return null;
  if (typeof returnFocus === "object" && "current" in returnFocus) {
    return returnFocus.current;
  }
  return returnFocus;
}

/**
 * Responsive dialog/sheet shell driven by pure CSS breakpoints.
 * @experimental
 */
export function ResponsiveSheet({
  open,
  onOpenChange,
  presentation = "auto",
  title,
  description,
  closeLabel,
  footer,
  children,
  returnFocus,
  className,
  bodyClassName,
  preventClose = false,
  onOpenAutoFocus,
  headerStart,
  headerActions,
  stickySubheader,
  headingRef,
  bodyRef,
}: ResponsiveSheetProps) {
  const keyboardInset = useKeyboardInset(open);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenForCaptureRef = useRef(false);
  const wasOpenForRestoreRef = useRef(false);

  const restoreFocus = useCallback(() => {
    if (typeof document === "undefined") return;
    const explicitTarget = resolveReturnFocus(returnFocus);
    const active = document.activeElement;
    const focusInsideOrLost =
      active === null ||
      active === document.body ||
      Boolean(contentRef.current?.contains(active));
    const target =
      explicitTarget ?? (focusInsideOrLost ? previousFocusRef.current : null);
    if (
      target?.isConnected &&
      target !== document.body &&
      document.activeElement !== target
    ) {
      target.focus({ preventScroll: true });
    }
  }, [returnFocus]);

  useIsomorphicLayoutEffect(() => {
    if (
      open &&
      !wasOpenForCaptureRef.current &&
      typeof document !== "undefined"
    ) {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        !contentRef.current?.contains(active)
      ) {
        previousFocusRef.current = active;
      } else {
        previousFocusRef.current = null;
      }
    }
    wasOpenForCaptureRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open && wasOpenForRestoreRef.current) {
      restoreFocus();
    }
    wasOpenForRestoreRef.current = open;
  }, [open, restoreFocus]);

  const requestClose = () => {
    if (!preventClose) {
      onOpenChange(false);
    }
  };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) onOpenChange(true);
        else requestClose();
      }}
    >
      <DialogPrimitive.Portal data-slot="responsive-sheet-portal">
        <DialogPrimitive.Overlay
          data-slot="responsive-sheet-overlay"
          className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        />
        <DialogPrimitive.Content
          ref={contentRef}
          data-slot="responsive-sheet"
          data-presentation={presentation}
          aria-describedby={undefined}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
          }}
          onEscapeKeyDown={(event) => {
            if (preventClose) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (preventClose) event.preventDefault();
          }}
          onInteractOutside={(event) => {
            if (preventClose) event.preventDefault();
          }}
          style={
            {
              "--responsive-sheet-keyboard-inset": `${keyboardInset}px`,
            } as React.CSSProperties
          }
          className={cn(
            "fixed z-50 flex flex-col bg-background shadow-[var(--shadow-lg)] outline-hidden duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            PRESENTATION_CLASSES[presentation],
            className,
          )}
        >
          <div
            data-slot="responsive-sheet-header"
            className="flex shrink-0 flex-row items-center justify-between gap-3 border-b border-border px-4 py-3"
          >
            {headerStart}
            <div className="flex min-w-0 flex-1 flex-col gap-1 text-start">
              <DialogPrimitive.Title
                ref={headingRef}
                tabIndex={-1}
                data-slot="responsive-sheet-title"
                className="text-base font-semibold text-foreground"
              >
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description
                  data-slot="responsive-sheet-description"
                  className="text-sm text-muted-foreground"
                >
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            {headerActions}
            <Button
              type="button"
              variant="ghost"
              size="icon-touch"
              aria-label={closeLabel}
              onClick={requestClose}
            >
              <XMarkIcon aria-hidden="true" />
            </Button>
          </div>

          {stickySubheader ? (
            <div data-slot="responsive-sheet-subheader" className="shrink-0">
              {stickySubheader}
            </div>
          ) : null}

          <div
            ref={bodyRef}
            data-slot="responsive-sheet-body"
            className={cn(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain p-4",
              bodyClassName,
            )}
          >
            {children}
          </div>

          {footer ? (
            <div
              data-slot="responsive-sheet-footer"
              className="shrink-0 border-t border-border bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] [&>[data-slot=sheet-actions]]:border-0 [&>[data-slot=sheet-actions]]:p-0 [&>[data-slot=sheet-actions]]:pb-0"
            >
              {footer}
            </div>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
