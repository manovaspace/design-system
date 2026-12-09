"use client";

import type * as React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../alert-dialog.js";
import { cn } from "../lib/utils.js";

const WARNING_ACTION_CLASS =
  "bg-status-warning text-status-warning-foreground hover:bg-status-warning/90 focus-visible:ring-status-warning/30";

export type ConfirmDialogProps = {
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  variant?: "default" | "destructive" | "warning";
  icon?: React.ReactNode;
  onConfirm: () => void;
};

/** @experimental */
export type ConfirmOptions = {
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  variant?: "default" | "destructive" | "warning";
  icon?: React.ReactNode;
  /** Element, ref, or `false` controlling focus restoration when the dialog closes. */
  returnFocus?:
    | HTMLElement
    | React.RefObject<HTMLElement | null>
    | boolean
    | null;
};

/** @experimental */
export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

/** @experimental */
export type ConfirmProviderProps = {
  children: React.ReactNode;
};

type ConfirmDialogInternalProps = ConfirmDialogProps & {
  contentRef?: React.RefObject<HTMLDivElement | null>;
  onCloseAutoFocus?: (event: Event) => void;
  onOutsideDismiss?: () => void;
};

function ConfirmDialogBase({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  icon,
  onConfirm,
  contentRef,
  onCloseAutoFocus,
  onOutsideDismiss,
}: ConfirmDialogInternalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const resolvedOpen = open ?? internalOpen;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isControlled) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const handleConfirm = () => {
    onConfirm();
    handleOpenChange(false);
  };

  useEffect(() => {
    if (!resolvedOpen || !onOutsideDismiss) return;
    let pointerDownInside = false;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      const content = contentRef?.current;
      if (!content || !(target instanceof Node)) return;
      if (content.contains(target)) {
        pointerDownInside = true;
        return;
      }
      pointerDownInside = false;
      onOutsideDismiss();
    };

    const handleClick = (event: MouseEvent) => {
      if (pointerDownInside) {
        pointerDownInside = false;
        return;
      }
      const target = event.target;
      const content = contentRef?.current;
      if (!content || !(target instanceof Node)) return;
      if (!content.contains(target)) {
        onOutsideDismiss();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("click", handleClick);
    };
  }, [resolvedOpen, onOutsideDismiss, contentRef]);

  return (
    <AlertDialog open={resolvedOpen} onOpenChange={handleOpenChange}>
      {trigger ? (
        <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      ) : null}
      <AlertDialogContent ref={contentRef} onCloseAutoFocus={onCloseAutoFocus}>
        <AlertDialogHeader>
          {icon ? (
            <div
              className={cn(
                "mb-2 flex size-10 shrink-0 items-center justify-center rounded-full",
                variant === "destructive"
                  ? "bg-destructive/10 text-destructive"
                  : variant === "warning"
                    ? "bg-status-warning/15 text-status-warning"
                    : "bg-primary/10 text-primary",
              )}
              aria-hidden="true"
            >
              {icon}
            </div>
          ) : null}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            className={cn(
              variant === "warning"
                ? WARNING_ACTION_CLASS
                : variant === "destructive"
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive-hover"
                  : "bg-primary text-primary-foreground hover:bg-primary-hover",
            )}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A localized, accessible confirmation flow built on AlertDialog. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  return <ConfirmDialogBase {...props} />;
}

type ConfirmRequest = {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
  openerElement: HTMLElement | null;
};

const ConfirmContext = createContext<ConfirmFn | null>(null);

function resolveReturnFocusTarget(
  returnFocus: ConfirmOptions["returnFocus"],
  fallbackElement: HTMLElement | null,
): HTMLElement | null {
  if (returnFocus === false) return null;
  if (returnFocus && typeof returnFocus === "object") {
    if ("current" in returnFocus) {
      return returnFocus.current ?? fallbackElement;
    }
    return returnFocus;
  }
  return fallbackElement;
}

/**
 * Provides imperative promise-based confirmation dialogs via `useConfirm()`.
 * @experimental
 */
export function ConfirmProvider({ children }: ConfirmProviderProps) {
  const [dialogState, setDialogState] = useState<{
    request: ConfirmRequest;
    open: boolean;
  } | null>(null);

  const activeRef = useRef<{
    request: ConfirmRequest;
    settled: boolean;
  } | null>(null);
  const queueRef = useRef<ConfirmRequest[]>([]);
  const isOpenRef = useRef(false);
  const wasOpenRef = useRef(false);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const pendingFocusRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (activeRef.current && !activeRef.current.settled) {
        activeRef.current.settled = true;
        activeRef.current.request.resolve(false);
        activeRef.current = null;
      }
      isOpenRef.current = false;
      for (const queued of queueRef.current.splice(0)) {
        queued.resolve(false);
      }
    };
  }, []);

  const settle = useCallback((confirmed: boolean) => {
    const active = activeRef.current;
    if (!active || active.settled) return;
    active.settled = true;
    active.request.resolve(confirmed);
    isOpenRef.current = false;
    setDialogState((prev) => (prev ? { ...prev, open: false } : null));
  }, []);

  const handleConfirm = useCallback(() => {
    settle(true);
  }, [settle]);

  const handleCancel = useCallback(() => {
    settle(false);
  }, [settle]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        settle(false);
      }
    },
    [settle],
  );

  const handleCloseAutoFocus = useCallback((event: Event) => {
    event.preventDefault();
    if (isOpenRef.current) return;
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (target?.isConnected) {
      target.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    const isOpen = dialogState?.open ?? false;
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!wasOpen || isOpen) return;

    const next = queueRef.current.shift();
    if (next) {
      activeRef.current = { request: next, settled: false };
      isOpenRef.current = true;
      setDialogState({ request: next, open: true });
      return;
    }

    const closedRequest = activeRef.current?.request ?? dialogState?.request;
    activeRef.current = null;

    const target = closedRequest
      ? resolveReturnFocusTarget(
          closedRequest.options.returnFocus,
          closedRequest.openerElement,
        )
      : null;
    pendingFocusRef.current = target;

    if (target?.isConnected) {
      target.focus({ preventScroll: true });
    }
  }, [dialogState]);

  const confirm = useCallback<ConfirmFn>((options) => {
    if (!mountedRef.current) {
      return Promise.resolve(false);
    }

    const activeEl =
      typeof document !== "undefined" ? document.activeElement : null;
    const capturedElement =
      activeEl instanceof HTMLElement &&
      activeEl !== document.body &&
      !contentRef.current?.contains(activeEl)
        ? activeEl
        : (activeRef.current?.request.openerElement ?? null);

    return new Promise<boolean>((resolve) => {
      const request: ConfirmRequest = {
        options,
        resolve,
        openerElement: capturedElement,
      };

      if (!isOpenRef.current && !activeRef.current) {
        pendingFocusRef.current = null;
        activeRef.current = { request, settled: false };
        isOpenRef.current = true;
        setDialogState({ request, open: true });
      } else {
        queueRef.current.push(request);
      }
    });
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialogState ? (
        <ConfirmDialogBase
          open={dialogState.open}
          onOpenChange={handleOpenChange}
          title={dialogState.request.options.title}
          description={dialogState.request.options.description}
          confirmLabel={dialogState.request.options.confirmLabel}
          cancelLabel={dialogState.request.options.cancelLabel}
          variant={dialogState.request.options.variant}
          icon={dialogState.request.options.icon}
          onConfirm={handleConfirm}
          contentRef={contentRef}
          onCloseAutoFocus={handleCloseAutoFocus}
          onOutsideDismiss={handleCancel}
        />
      ) : null}
    </ConfirmContext.Provider>
  );
}

/**
 * Returns an async `confirm(options)` function backed by `ConfirmProvider`.
 * @experimental
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) {
    throw new Error("useConfirm must be used within ConfirmProvider");
  }
  return confirm;
}
