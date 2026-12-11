import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ResponsiveSheet,
  type ResponsiveSheetProps,
} from "./responsive-sheet.js";
import { SheetActions } from "./sheet-actions.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderSheet(overrides: Partial<ResponsiveSheetProps> = {}) {
  const props: ResponsiveSheetProps = {
    open: true,
    onOpenChange: vi.fn(),
    title: "ویرایش مشخصات",
    closeLabel: "بستن",
    children: <p>Sheet content</p>,
    ...overrides,
  };
  const view = render(<ResponsiveSheet {...props} />);
  return { ...view, props };
}

function contentElement() {
  return document.querySelector(
    '[data-slot="responsive-sheet"]',
  ) as HTMLElement;
}

function RefReturnFocusHarness() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <button type="button" ref={triggerRef} onClick={() => setOpen(true)}>
        Trigger
      </button>
      <button type="button">Other</button>
      <ResponsiveSheet
        open={open}
        onOpenChange={setOpen}
        title="Title"
        closeLabel="Close"
        returnFocus={triggerRef}
      >
        <input aria-label="Inside" />
      </ResponsiveSheet>
    </div>
  );
}

describe("ResponsiveSheet", () => {
  it("renders a named dialog with a 44px touch close button and omits content when closed", () => {
    const { rerender, props } = renderSheet({ open: false });
    expect(screen.queryByRole("dialog")).toBeNull();

    rerender(<ResponsiveSheet {...props} open />);
    expect(screen.getByRole("dialog", { name: "ویرایش مشخصات" })).toBeTruthy();

    const closeBtn = screen.getByRole("button", { name: "بستن" });
    expect(closeBtn.getAttribute("data-size")).toBe("icon-touch");
    expect(closeBtn.className).toContain("size-11");

    fireEvent.click(closeBtn);
    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("links description as aria-describedby when provided and omits it otherwise", () => {
    const { rerender, props } = renderSheet({ description: "توضیح کوتاه" });
    const dialog = screen.getByRole("dialog", { name: "ویرایش مشخصات" });
    const describedBy = dialog.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy ?? "")?.textContent).toBe(
      "توضیح کوتاه",
    );

    rerender(<ResponsiveSheet {...props} description={undefined} />);
    expect(dialog.getAttribute("aria-describedby")).toBeNull();
  });

  it("calls onOpenChange(false) on Escape unless preventClose is true", () => {
    const { props, rerender } = renderSheet();
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    expect(props.onOpenChange).toHaveBeenCalledWith(false);

    const lockedChange = vi.fn();
    rerender(
      <ResponsiveSheet {...props} onOpenChange={lockedChange} preventClose />,
    );
    fireEvent.click(screen.getByRole("button", { name: "بستن" }));
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    expect(lockedChange).not.toHaveBeenCalled();
  });

  it("defaults to auto presentation using pure CSS md breakpoints without matchMedia", () => {
    const originalMatchMedia = window.matchMedia;
    // @ts-expect-error verify ResponsiveSheet does not touch matchMedia
    window.matchMedia = undefined;
    try {
      renderSheet();
      const content = contentElement();
      expect(content.getAttribute("data-presentation")).toBe("auto");
      expect(content.className).toContain("h-dvh");
      expect(content.className).toContain("rounded-none");
      expect(content.className).toContain("max-md:pb-");
      expect(content.className).toContain("md:h-auto");
      expect(content.className).toContain("md:start-[50%]");
      expect(content.className).toContain("md:top-[50%]");
      expect(content.className).toContain("md:rtl:-translate-x-[-50%]");
      expect(content.className).toContain("md:rounded-[var(--radius-xl)]");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("supports modal, drawer, bottom, and full presentations with RTL-safe positioning", () => {
    const { rerender, props } = renderSheet({ presentation: "modal" });
    let content = contentElement();
    expect(content.getAttribute("data-presentation")).toBe("modal");
    expect(content.className).toContain("start-[50%]");
    expect(content.className).toContain("rtl:-translate-x-[-50%]");
    expect(content.className).toContain("rounded-[var(--radius-xl)]");

    rerender(<ResponsiveSheet {...props} presentation="drawer" />);
    content = contentElement();
    expect(content.getAttribute("data-presentation")).toBe("drawer");
    expect(content.className).toContain("end-0");
    expect(content.className).toContain("border-s");
    expect(content.className).toContain(
      "ltr:data-[state=open]:slide-in-from-right",
    );
    expect(content.className).toContain(
      "rtl:data-[state=open]:slide-in-from-left",
    );

    rerender(<ResponsiveSheet {...props} presentation="bottom" />);
    content = contentElement();
    expect(content.getAttribute("data-presentation")).toBe("bottom");
    expect(content.className).toContain("inset-x-0");
    expect(content.className).toContain("bottom-0");
    expect(content.className).toContain("rounded-t-[var(--radius-xl)]");

    rerender(<ResponsiveSheet {...props} presentation="full" />);
    content = contentElement();
    expect(content.getAttribute("data-presentation")).toBe("full");
    expect(content.className).toContain("inset-0");
    expect(content.className).toContain("h-dvh");
    expect(content.className).toContain("rounded-none");
  });

  it("renders a scrollable body and a pinned safe-area footer slot", () => {
    const { rerender, props } = renderSheet();
    const body = document.querySelector(
      '[data-slot="responsive-sheet-body"]',
    ) as HTMLElement;
    expect(body.className).toContain("min-h-0");
    expect(body.className).toContain("flex-1");
    expect(body.className).toContain("overflow-y-auto");
    expect(
      document.querySelector('[data-slot="responsive-sheet-footer"]'),
    ).toBeNull();

    rerender(
      <ResponsiveSheet
        {...props}
        footer={
          <SheetActions
            secondary={{ label: "انصراف", onClick: vi.fn() }}
            primary={{ label: "ذخیره", onClick: vi.fn() }}
          />
        }
      />,
    );
    const footer = document.querySelector(
      '[data-slot="responsive-sheet-footer"]',
    ) as HTMLElement;
    expect(footer).toBeTruthy();
    expect(footer.className).toContain("shrink-0");
    expect(footer.className).toContain("env(safe-area-inset-bottom)");
    expect(body.contains(footer)).toBe(false);
  });

  it("applies the visualViewport keyboard inset as a CSS variable while open", () => {
    const listeners = new Map<string, () => void>();
    const originalVisualViewport = window.visualViewport;
    const originalInnerHeight = window.innerHeight;
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 800,
    });
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: {
        height: 520,
        offsetTop: 0,
        addEventListener: (type: string, cb: () => void) =>
          listeners.set(type, cb),
        removeEventListener: (type: string) => listeners.delete(type),
      },
    });

    try {
      renderSheet({ presentation: "bottom" });
      const content = contentElement();
      expect(
        content.style.getPropertyValue("--responsive-sheet-keyboard-inset"),
      ).toBe("280px");
      expect(content.className).toContain(
        "pb-[var(--responsive-sheet-keyboard-inset,0px)]",
      );
    } finally {
      Object.defineProperty(window, "visualViewport", {
        configurable: true,
        value: originalVisualViewport,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: originalInnerHeight,
      });
    }
  });

  it("restores focus to a returnFocus ref on close", () => {
    render(<RefReturnFocusHarness />);
    const trigger = screen.getByRole("button", { name: "Trigger" });
    const other = screen.getByRole("button", { name: "Other" });
    other.focus();
    expect(document.activeElement).toBe(other);

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("restores focus to a returnFocus HTMLElement", () => {
    const { rerender } = render(
      <div>
        <button type="button">Opener</button>
        <button type="button">Explicit</button>
      </div>,
    );
    const opener = screen.getByRole("button", { name: "Opener" });
    const explicit = screen.getByRole("button", { name: "Explicit" });

    opener.focus();
    rerender(
      <div>
        <button type="button">Opener</button>
        <button type="button">Explicit</button>
        <ResponsiveSheet
          open
          onOpenChange={vi.fn()}
          title="Title"
          closeLabel="Close"
          returnFocus={explicit}
        >
          <p>Body</p>
        </ResponsiveSheet>
      </div>,
    );

    rerender(
      <div>
        <button type="button">Opener</button>
        <button type="button">Explicit</button>
        <ResponsiveSheet
          open={false}
          onOpenChange={vi.fn()}
          title="Title"
          closeLabel="Close"
          returnFocus={explicit}
        >
          <p>Body</p>
        </ResponsiveSheet>
      </div>,
    );
    expect(document.activeElement).toBe(explicit);
  });

  it("falls back to previously focused element when returnFocus is omitted", async () => {
    const { rerender } = render(
      <div>
        <button type="button">Opener</button>
      </div>,
    );
    const opener = screen.getByRole("button", { name: "Opener" });

    opener.focus();
    rerender(
      <div>
        <button type="button">Opener</button>
        <ResponsiveSheet
          open
          onOpenChange={vi.fn()}
          title="Title"
          closeLabel="Close"
        >
          <p>Body</p>
        </ResponsiveSheet>
      </div>,
    );
    rerender(
      <div>
        <button type="button">Opener</button>
        <ResponsiveSheet
          open={false}
          onOpenChange={vi.fn()}
          title="Title"
          closeLabel="Close"
        >
          <p>Body</p>
        </ResponsiveSheet>
      </div>,
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(document.activeElement).toBe(opener);
  });

  it("renders headerStart, headerActions, stickySubheader, and exposes focusable headingRef and bodyRef", () => {
    const headingRef = { current: null as HTMLHeadingElement | null };
    const bodyRef = { current: null as HTMLDivElement | null };
    renderSheet({
      headerStart: <button type="button">Back</button>,
      headerActions: <button type="button">Edit</button>,
      stickySubheader: <input aria-label="Filter items" />,
      headingRef,
      bodyRef,
    });

    expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Edit" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Filter items" })).toBeTruthy();
    expect(headingRef.current?.getAttribute("tabindex")).toBe("-1");
    expect(bodyRef.current?.getAttribute("data-slot")).toBe(
      "responsive-sheet-body",
    );
  });
});
