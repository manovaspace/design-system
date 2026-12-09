import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EditFieldSheet } from "./edit-field-sheet.js";

const defaultProps = {
  open: true,
  onOpenChange: vi.fn(),
  title: "Edit Name",
  label: "Full Name",
  value: "Jane Doe",
  requiredMessage: "Name is required",
  saveFailedMessage: "Could not save name",
  onSave: vi.fn().mockResolvedValue(undefined),
  saveLabel: "Save",
  cancelLabel: "Cancel",
  closeLabel: "Close",
};

function CancelFocusHarness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Edit
      </button>
      <EditFieldSheet {...defaultProps} open={open} onOpenChange={setOpen} />
    </div>
  );
}

describe("EditFieldSheet", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("input has maxLength, autoComplete, and is focused on open", () => {
    render(
      <EditFieldSheet {...defaultProps} maxLength={50} autoComplete="name" />,
    );

    const input = screen.getByLabelText(/Full Name/);
    expect(input.getAttribute("maxlength")).toBe("50");
    expect(input.getAttribute("autocomplete")).toBe("name");
    expect(document.activeElement).toBe(input);
  });

  it("uses CSS md responsive sheet without matchMedia and shared SheetActions footer", () => {
    const originalMatchMedia = window.matchMedia;
    // @ts-expect-error verify EditFieldSheet does not read matchMedia
    window.matchMedia = undefined;
    try {
      render(<EditFieldSheet {...defaultProps} />);

      const content = document.querySelector(
        '[data-slot="responsive-sheet"]',
      ) as HTMLElement;
      expect(content).toBeTruthy();
      expect(content.getAttribute("data-presentation")).toBe("auto");
      expect(content.className).toContain("md:h-auto");
      expect(content.className).toContain("max-md:pb-");

      const closeBtn = screen.getByRole("button", { name: "Close" });
      expect(closeBtn.getAttribute("data-size")).toBe("icon-touch");
      expect(closeBtn.className).toContain("size-11");

      const cancelBtn = screen.getByRole("button", { name: "Cancel" });
      const saveBtn = screen.getByRole("button", { name: "Save" });
      expect(cancelBtn.getAttribute("data-variant")).toBe("secondary");
      expect(saveBtn.getAttribute("data-variant")).toBe("default");
      expect(cancelBtn.className).toContain("min-h-11");
      expect(saveBtn.className).toContain("min-h-11");
      expect(
        cancelBtn.compareDocumentPosition(saveBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();

      const footer = document.querySelector(
        '[data-slot="responsive-sheet-footer"]',
      ) as HTMLElement;
      expect(footer.className).toContain("env(safe-area-inset-bottom)");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("Save is disabled when draft equals value and clicking Save submits the form", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <EditFieldSheet {...defaultProps} value="Jane Doe" onSave={onSave} />,
    );

    const saveButton = screen.getByRole("button", { name: "Save" });
    expect(saveButton.hasAttribute("disabled")).toBe(true);
    expect(saveButton.getAttribute("type")).toBe("submit");

    const input = screen.getByLabelText(/Full Name/);
    fireEvent.change(input, { target: { value: "Jane Smith" } });
    expect(saveButton.hasAttribute("disabled")).toBe(false);

    fireEvent.click(saveButton);
    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith("Jane Smith");
    });
  });

  it("whitespace-only submit shows requiredMessage and does not call onSave", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <EditFieldSheet {...defaultProps} value="Jane Doe" onSave={onSave} />,
    );

    const input = screen.getByLabelText(/Full Name/);
    fireEvent.change(input, { target: { value: "    " } });

    const form = input.closest("form");
    expect(form).toBeTruthy();
    if (form) fireEvent.submit(form);

    expect(screen.getByText("Name is required")).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("onSave receives '  a   b ' as 'a b'", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <EditFieldSheet {...defaultProps} value="Original" onSave={onSave} />,
    );

    const input = screen.getByLabelText(/Full Name/);
    fireEvent.change(input, { target: { value: "  a   b " } });

    const form = input.closest("form");
    if (form) fireEvent.submit(form);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith("a b");
    });
  });

  it("resolved onSave calls onOpenChange(false)", async () => {
    const onOpenChange = vi.fn();
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(
      <EditFieldSheet
        {...defaultProps}
        onOpenChange={onOpenChange}
        onSave={onSave}
      />,
    );

    const input = screen.getByLabelText(/Full Name/);
    fireEvent.change(input, { target: { value: "Jane Smith" } });

    const form = input.closest("form");
    if (form) fireEvent.submit(form);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith("Jane Smith");
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it("blocks dismissal and disables cancel while save is pending", async () => {
    let resolveSave!: () => void;
    const onSave = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve;
        }),
    );
    const onOpenChange = vi.fn();

    render(
      <EditFieldSheet
        {...defaultProps}
        onOpenChange={onOpenChange}
        onSave={onSave}
      />,
    );

    const input = screen.getByLabelText(/Full Name/);
    fireEvent.change(input, { target: { value: "Jane Smith" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    const saveBtn = screen.getByRole("button", {
      name: "Save",
    }) as HTMLButtonElement;
    const cancelBtn = screen.getByRole("button", {
      name: "Cancel",
    }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);
    expect(saveBtn.getAttribute("aria-busy")).toBe("true");
    expect(cancelBtn.disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    resolveSave();
    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it("rejected onSave keeps the sheet open, shows saveFailedMessage with role='alert', and keeps draft", async () => {
    const onOpenChange = vi.fn();
    const onSave = vi.fn().mockRejectedValue(new Error("Network failure"));

    render(
      <EditFieldSheet
        {...defaultProps}
        onOpenChange={onOpenChange}
        onSave={onSave}
      />,
    );

    const input = screen.getByLabelText(/Full Name/) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Jane Smith" } });

    const form = input.closest("form");
    if (form) fireEvent.submit(form);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith("Jane Smith");
    });

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Could not save name");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(input.value).toBe("Jane Smith");
    expect(input.disabled).toBe(false);
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: "Jane Doe 2" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("cancelling closes the sheet and restores focus to the opener", () => {
    render(<CancelFocusHarness />);
    const opener = screen.getByRole("button", { name: "Edit" });
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByRole("dialog", { name: "Edit Name" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });
});
