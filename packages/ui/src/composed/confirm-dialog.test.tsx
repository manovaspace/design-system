import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ConfirmDialog,
  type ConfirmOptions,
  ConfirmProvider,
  useConfirm,
} from "./confirm-dialog.js";

function Probe({
  options = { title: "Are you sure?" },
  onResult,
}: {
  options?: ConfirmOptions;
  onResult?: (confirmed: boolean) => void;
}) {
  const confirm = useConfirm();
  return (
    <button
      type="button"
      onClick={() => {
        void confirm(options).then((result) => {
          onResult?.(result);
        });
      }}
    >
      Trigger confirm
    </button>
  );
}

function ReturnFocusHarness() {
  const confirm = useConfirm();
  const targetRef = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <button type="button" ref={targetRef}>
        Return target
      </button>
      <button
        type="button"
        onClick={() => {
          void confirm({
            title: "Use ref target",
            returnFocus: targetRef,
          });
        }}
      >
        Open ref
      </button>
      <button
        type="button"
        onClick={() => {
          void confirm({
            title: "Use element target",
            returnFocus: targetRef.current,
          });
        }}
      >
        Open element
      </button>
      <button
        type="button"
        onClick={() => {
          void confirm({
            title: "Skip restore",
            returnFocus: false,
          });
        }}
      >
        Open no restore
      </button>
    </div>
  );
}

function QueueHarness({ results }: { results: Array<[string, boolean]> }) {
  const confirm = useConfirm();
  return (
    <button
      type="button"
      onClick={() => {
        void confirm({ title: "First prompt", confirmLabel: "Yes 1" }).then(
          (v) => results.push(["first", v]),
        );
        void confirm({
          title: "Second prompt",
          confirmLabel: "Yes 2",
        }).then((v) => results.push(["second", v]));
      }}
    >
      Open two
    </button>
  );
}

describe("ConfirmDialog", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens from a trigger and confirms the requested action", () => {
    let confirmed = 0;
    render(
      <ConfirmDialog
        trigger={<button type="button">Delete item</button>}
        title="Delete item?"
        description="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => {
          confirmed += 1;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete item" }));
    expect(screen.getByRole("alertdialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(confirmed).toBe(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("closes without confirming when cancelled", () => {
    let confirmed = 0;
    render(
      <ConfirmDialog
        trigger={<button type="button">Remove</button>}
        title="Remove item?"
        confirmLabel="Remove"
        onConfirm={() => {
          confirmed += 1;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(confirmed).toBe(0);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("applies default, destructive, and warning variant classes", () => {
    const { rerender } = render(
      <ConfirmDialog
        open
        title="Default confirm"
        confirmLabel="Proceed"
        onConfirm={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Proceed" }).className).toContain(
      "bg-primary",
    );

    rerender(
      <ConfirmDialog
        open
        title="Destructive confirm"
        confirmLabel="Proceed"
        variant="destructive"
        onConfirm={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Proceed" }).className).toContain(
      "bg-destructive",
    );

    rerender(
      <ConfirmDialog
        open
        title="Warning confirm"
        confirmLabel="Proceed"
        variant="warning"
        onConfirm={() => undefined}
      />,
    );
    const warningBtn = screen.getByRole("button", { name: "Proceed" });
    expect(warningBtn.className).toContain("bg-status-warning");
    expect(warningBtn.className).toContain("text-status-warning-foreground");
  });

  it("renders icon slot inside AlertDialogHeader with variant tone", () => {
    render(
      <ConfirmDialog
        open
        title="Proceed with caution?"
        variant="warning"
        icon={<svg data-testid="warn-icon" />}
        onConfirm={() => undefined}
      />,
    );

    const dialog = screen.getByRole("alertdialog");
    const header = dialog.querySelector('[data-slot="alert-dialog-header"]');
    const icon = screen.getByTestId("warn-icon");
    expect(header?.contains(icon)).toBe(true);
    expect(icon.parentElement?.getAttribute("aria-hidden")).toBe("true");
    expect(icon.parentElement?.className).toContain("text-status-warning");
  });

  it("omits the icon wrapper when icon is not provided", () => {
    render(<ConfirmDialog open title="No icon" onConfirm={() => undefined} />);

    const dialog = screen.getByRole("alertdialog");
    const header = dialog.querySelector('[data-slot="alert-dialog-header"]');
    expect(header?.querySelector('[aria-hidden="true"]')).toBeNull();
  });
});

describe("ConfirmProvider and useConfirm", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("throws when useConfirm is called outside ConfirmProvider", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(
      "useConfirm must be used within ConfirmProvider",
    );
    errorSpy.mockRestore();
  });

  it("resolves true when confirmed and passes dialog options", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Probe
          options={{
            title: "Overwrite draft?",
            description: "Unsaved edits will be replaced.",
            confirmLabel: "Overwrite",
            cancelLabel: "Keep editing",
            variant: "warning",
            icon: <span data-testid="provider-icon">!</span>,
          }}
          onResult={onResult}
        />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));

    expect(screen.getByRole("alertdialog")).toBeTruthy();
    expect(screen.getByText("Overwrite draft?")).toBeTruthy();
    expect(screen.getByText("Unsaved edits will be replaced.")).toBeTruthy();
    expect(screen.getByTestId("provider-icon")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Overwrite" }).className,
    ).toContain("bg-status-warning");

    fireEvent.click(screen.getByRole("button", { name: "Overwrite" }));

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(true);
    });
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("resolves false when cancelled", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Probe onResult={onResult} />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(false);
    });
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("resolves false when Escape is pressed", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Probe onResult={onResult} />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));
    const dialog = screen.getByRole("alertdialog");
    fireEvent.keyDown(dialog, { key: "Escape" });

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(false);
    });
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("resolves false on outside pointerdown or overlay click", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Probe onResult={onResult} />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));
    const overlay = document.querySelector(
      '[data-slot="alert-dialog-overlay"]',
    );
    expect(overlay).toBeTruthy();
    if (overlay) {
      fireEvent.pointerDown(overlay);
    }

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(false);
    });
    expect(screen.queryByRole("alertdialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));
    const secondOverlay = document.querySelector(
      '[data-slot="alert-dialog-overlay"]',
    );
    expect(secondOverlay).toBeTruthy();
    if (secondOverlay) {
      fireEvent.click(secondOverlay);
    }

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(2);
      expect(onResult).toHaveBeenLastCalledWith(false);
    });
  });

  it("does not dismiss when pointerDown starts inside dialog and click ends outside", () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Probe onResult={onResult} />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));
    const dialog = screen.getByRole("alertdialog");
    const overlay = document.querySelector(
      '[data-slot="alert-dialog-overlay"]',
    );
    fireEvent.pointerDown(dialog);
    if (overlay) {
      fireEvent.click(overlay);
    }

    expect(screen.getByRole("alertdialog")).toBeTruthy();
    expect(onResult).not.toHaveBeenCalled();
  });

  it("restores focus to the active element after close across all dismiss paths", async () => {
    const onResult = vi.fn();
    render(
      <ConfirmProvider>
        <Probe onResult={onResult} />
      </ConfirmProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Trigger confirm" });

    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement).not.toBe(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(onResult).toHaveBeenCalledTimes(1));
    expect(document.activeElement).toBe(trigger);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(document.activeElement).toBe(trigger);

    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    await waitFor(() => expect(onResult).toHaveBeenCalledTimes(2));
    expect(document.activeElement).toBe(trigger);
  });

  it("restores focus to explicit returnFocus element or ref, and respects returnFocus={false}", async () => {
    render(
      <ConfirmProvider>
        <ReturnFocusHarness />
      </ConfirmProvider>,
    );

    const returnTarget = screen.getByRole("button", { name: "Return target" });
    const openRefBtn = screen.getByRole("button", { name: "Open ref" });
    const openElBtn = screen.getByRole("button", { name: "Open element" });
    const openNoRestoreBtn = screen.getByRole("button", {
      name: "Open no restore",
    });

    openRefBtn.focus();
    fireEvent.click(openRefBtn);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(document.activeElement).toBe(returnTarget);

    openElBtn.focus();
    fireEvent.click(openElBtn);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(document.activeElement).toBe(returnTarget);

    openNoRestoreBtn.focus();
    fireEvent.click(openNoRestoreBtn);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(document.activeElement).not.toBe(openNoRestoreBtn);
  });

  it("queues concurrent confirm calls and resolves them sequentially", async () => {
    const results: Array<[string, boolean]> = [];

    render(
      <ConfirmProvider>
        <QueueHarness results={results} />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open two" }));
    expect(screen.getByText("First prompt")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Yes 1" }));
    await waitFor(() => {
      expect(screen.getByText("Second prompt")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(results).toEqual([
        ["first", true],
        ["second", false],
      ]);
    });
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("resolves pending confirm promises with false on provider unmount", async () => {
    const onResult = vi.fn();
    const { unmount } = render(
      <ConfirmProvider>
        <Probe onResult={onResult} />
      </ConfirmProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trigger confirm" }));
    unmount();

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledWith(false);
    });
  });

  it("uses buttonVariants state-layer styling instead of opaque *-hover classes", () => {
    render(
      <ConfirmDialog
        open
        variant="destructive"
        title="Delete item?"
        confirmLabel="Delete"
        onConfirm={() => {}}
      />,
    );

    const confirmBtn = screen.getByRole("button", { name: "Delete" });
    expect(confirmBtn.className).toContain("bg-destructive");
    expect(confirmBtn.className).toContain("ui-state-layer");
    expect(confirmBtn.className).not.toContain("hover:bg-destructive-hover");
    expect(confirmBtn.className).not.toContain("hover:bg-primary-hover");
  });
});
