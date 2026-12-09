import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

if (typeof document === "undefined") {
  const { JSDOM } = await import("jsdom");
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "http://localhost",
    pretendToBeVisual: true,
  });
  const win = dom.window;
  globalThis.window = win as unknown as Window & typeof globalThis;
  globalThis.document = win.document;
  globalThis.navigator = win.navigator;
  globalThis.getComputedStyle = win.getComputedStyle.bind(win);
  globalThis.requestAnimationFrame = (cb) =>
    setTimeout(cb, 0) as unknown as number;
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  globalThis.Element = win.Element;
  globalThis.HTMLElement = win.HTMLElement;
  globalThis.HTMLInputElement = win.HTMLInputElement;
  globalThis.HTMLButtonElement = win.HTMLButtonElement;
  globalThis.HTMLDivElement = win.HTMLDivElement;
  globalThis.Node = win.Node;
  globalThis.Event = win.Event;
  globalThis.CustomEvent = win.CustomEvent;
  globalThis.UIEvent = win.UIEvent;
  globalThis.MouseEvent = win.MouseEvent;
  globalThis.KeyboardEvent = win.KeyboardEvent;
  globalThis.FocusEvent = win.FocusEvent;
  globalThis.PointerEvent = (win.PointerEvent ??
    win.MouseEvent) as unknown as typeof PointerEvent;

  for (const key of Object.getOwnPropertyNames(win)) {
    if (!(key in globalThis)) {
      try {
        // @ts-expect-error dynamic copy
        globalThis[key] = win[key];
      } catch {}
    }
  }
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (!globalThis.DOMRect) {
  globalThis.DOMRect = class DOMRect {
    x = 0;
    y = 0;
    width = 0;
    height = 0;
    top = 0;
    right = 0;
    bottom = 0;
    left = 0;
    toJSON() {
      return {};
    }
    static fromRect() {
      return {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        toJSON: () => {},
      };
    }
  };
}

if (!window.HTMLElement.prototype.scrollIntoView) {
  window.HTMLElement.prototype.scrollIntoView = () => {};
}

const { act, cleanup, fireEvent, render, screen } = await import(
  "@testing-library/react"
);
const { ComboboxAsync } = await import("./combobox-async.js");

describe("ComboboxAsync", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    cleanup();
  });

  it("does not trigger loadOptions when query length < minChars", () => {
    const loadOptions = vi.fn().mockResolvedValue([]);
    render(<ComboboxAsync loadOptions={loadOptions} minChars={3} />);

    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "ab" } });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(loadOptions).not.toHaveBeenCalled();
  });

  it("debounces search and displays loaded options", async () => {
    const loadOptions = vi.fn().mockImplementation(async (query: string) => {
      return [
        { value: "res1", label: `Result for ${query}` },
        { value: "res2", label: "Other result" },
      ];
    });

    render(<ComboboxAsync loadOptions={loadOptions} debounce={200} />);

    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "test" } });

    // Before debounce fires
    expect(loadOptions).not.toHaveBeenCalled();

    // Advance timer to trigger loadOptions
    await act(async () => {
      vi.advanceTimersByTime(250);
    });

    expect(loadOptions).toHaveBeenCalledWith("test", expect.any(AbortSignal));

    // Options should now be in the document
    expect(screen.getByText("Result for test")).toBeDefined();
    expect(screen.getByText("Other result")).toBeDefined();
  });

  it("picks an option and calls onChange with option object", async () => {
    const onChange = vi.fn();
    const loadOptions = vi
      .fn()
      .mockResolvedValue([{ value: "item1", label: "Selected Item" }]);

    render(
      <ComboboxAsync
        loadOptions={loadOptions}
        onChange={onChange}
        debounce={100}
      />,
    );

    const input = screen.getByRole("combobox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "item" } });

    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    const opt = screen.getByText("Selected Item");
    fireEvent.click(opt);

    expect(onChange).toHaveBeenCalledWith({
      value: "item1",
      label: "Selected Item",
    });
    expect(input.value).toBe("Selected Item");
  });

  it("aborts previous in-flight request when user types again", async () => {
    const signals: AbortSignal[] = [];
    const loadOptions = vi
      .fn()
      .mockImplementation(async (_q: string, signal: AbortSignal) => {
        signals.push(signal);
        return new Promise(() => {}); // never resolves
      });

    render(<ComboboxAsync loadOptions={loadOptions} debounce={100} />);

    const input = screen.getByRole("combobox");

    // First keystroke
    fireEvent.change(input, { target: { value: "first" } });
    await act(async () => {
      vi.advanceTimersByTime(120);
    });
    expect(signals.length).toBe(1);
    expect(signals[0]?.aborted).toBe(false);

    // Second keystroke before first finishes
    fireEvent.change(input, { target: { value: "first second" } });
    await act(async () => {
      vi.advanceTimersByTime(120);
    });

    // Previous signal should now be aborted
    expect(signals[0]?.aborted).toBe(true);
    expect(signals.length).toBe(2);
    expect(signals[1]?.aborted).toBe(false);
  });

  it("does not pick an option on Enter while IME composition is active", async () => {
    const onChange = vi.fn();
    const loadOptions = vi
      .fn()
      .mockResolvedValue([{ value: "item1", label: "Selected Item" }]);

    render(
      <ComboboxAsync
        loadOptions={loadOptions}
        onChange={onChange}
        debounce={100}
      />,
    );

    const input = screen.getByRole("combobox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "item" } });

    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith({
      value: "item1",
      label: "Selected Item",
    });
  });

  it("displays errorText when loadOptions rejects", async () => {
    const loadOptions = vi.fn().mockRejectedValue(new Error("Network failure"));

    render(
      <ComboboxAsync
        loadOptions={loadOptions}
        debounce={100}
        errorText="خطا در ارتباط"
      />,
    );

    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "error-query" } });

    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    expect(screen.getByRole("alert").textContent).toContain("خطا در ارتباط");
  });

  it("renders with English defaults when locale='en-US'", () => {
    const loadOptions = vi.fn().mockResolvedValue([]);
    render(<ComboboxAsync loadOptions={loadOptions} locale="en-US" />);

    const input = screen.getByRole("combobox");
    expect(input.getAttribute("placeholder")).toBe("Search…");
  });

  it("applies fieldControlVariants sizing for default, touch, lg, and sm", () => {
    const loadOptions = vi.fn().mockResolvedValue([]);
    const { rerender } = render(
      <ComboboxAsync loadOptions={loadOptions} size="default" />,
    );
    expect(screen.getByRole("combobox").className).toContain("h-10");

    rerender(<ComboboxAsync loadOptions={loadOptions} size="touch" />);
    expect(screen.getByRole("combobox").className).toContain("h-11");

    rerender(<ComboboxAsync loadOptions={loadOptions} size="lg" />);
    expect(screen.getByRole("combobox").className).toContain("h-11");

    rerender(<ComboboxAsync loadOptions={loadOptions} size="sm" />);
    expect(screen.getByRole("combobox").className).toContain("h-8");
  });
});

describe('ComboboxAsync trigger="button"', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers();
    });
    vi.useRealTimers();
    cleanup();
  });

  it("renders a combobox button with placeholder when nothing is selected", () => {
    const loadOptions = vi.fn().mockResolvedValue([]);
    render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        placeholder="Select a user"
        locale="en-US"
      />,
    );

    const button = screen.getByRole("combobox");
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("aria-haspopup")).toBe("listbox");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.textContent).toBe("Select a user");
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("opens on click, focuses the popover search input, and runs debounced remote search", async () => {
    const loadOptions = vi.fn().mockImplementation(async (query: string) => [
      { value: "u1", label: `User ${query}` },
      { value: "u2", label: "Sara" },
    ]);

    render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        searchPlaceholder="Find user…"
        debounce={150}
        locale="en-US"
      />,
    );

    const button = screen.getByRole("combobox");
    fireEvent.click(button);

    expect(button.getAttribute("aria-expanded")).toBe("true");
    const search = screen.getByRole("searchbox") as HTMLInputElement;
    expect(search.getAttribute("placeholder")).toBe("Find user…");
    expect(document.activeElement).toBe(search);

    fireEvent.change(search, { target: { value: "ali" } });
    expect(loadOptions).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(200);
    });

    expect(loadOptions).toHaveBeenCalledWith("ali", expect.any(AbortSignal));
    expect(screen.getByText("User ali")).toBeDefined();
    expect(screen.getByText("Sara")).toBeDefined();
  });

  it("shows valueLabel on the button even when selected value is not in current results", async () => {
    const loadOptions = vi
      .fn()
      .mockResolvedValue([{ value: "u2", label: "Maryam" }]);

    render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        value="u1"
        valueLabel="Ali Rezaei"
        debounce={100}
        locale="en-US"
      />,
    );

    const button = screen.getByRole("combobox");
    expect(button.textContent).toBe("Ali Rezaei");

    fireEvent.click(button);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "mar" },
    });

    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    expect(screen.getByText("Maryam")).toBeDefined();
    expect(button.textContent).toBe("Ali Rezaei");
  });

  it("supports ReactNode valueLabel and falls back to selected option label", () => {
    const loadOptions = vi.fn().mockResolvedValue([]);
    const { rerender } = render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        value="u1"
        valueLabel={<span data-testid="custom-label">Ali (VIP)</span>}
      />,
    );

    expect(screen.getByTestId("custom-label").textContent).toBe("Ali (VIP)");

    rerender(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        value={{ value: "u2", label: "Sara Mohammadi" }}
      />,
    );

    expect(screen.getByRole("combobox").textContent).toBe("Sara Mohammadi");
  });

  it("selects remote result via ArrowDown and Enter, updates label, hidden input, and focuses button", async () => {
    const onChange = vi.fn();
    const loadOptions = vi.fn().mockResolvedValue([
      { value: "u1", label: "First User" },
      { value: "u2", label: "Second User" },
    ]);

    const { container } = render(
      <ComboboxAsync
        trigger="button"
        name="assignee"
        loadOptions={loadOptions}
        onChange={onChange}
        debounce={100}
        locale="en-US"
      />,
    );

    const button = screen.getByRole("combobox");
    fireEvent.click(button);

    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "user" } });

    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    const opts = screen.getAllByRole("option");
    expect(search.getAttribute("aria-activedescendant")).toBe(opts[1]?.id);

    fireEvent.keyDown(search, { key: "Enter", isComposing: true });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith({
      value: "u2",
      label: "Second User",
    });
    expect(button.textContent).toBe("Second User");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);

    const hidden = container.querySelector(
      'input[type="hidden"][name="assignee"]',
    ) as HTMLInputElement;
    expect(hidden.value).toBe("u2");
  });

  it("resets search query and results on Escape and returns focus to button", async () => {
    const loadOptions = vi
      .fn()
      .mockResolvedValue([{ value: "u1", label: "Result One" }]);

    render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        debounce={100}
        locale="en-US"
      />,
    );

    const button = screen.getByRole("combobox");
    fireEvent.click(button);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "res" },
    });

    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.getByText("Result One")).toBeDefined();

    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Escape" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);

    fireEvent.click(button);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
    expect(screen.queryByText("Result One")).toBeNull();
    expect(screen.getByText("Type at least 1 character(s)")).toBeDefined();
  });

  it("aborts in-flight search when popover closes", async () => {
    const signals: AbortSignal[] = [];
    const loadOptions = vi
      .fn()
      .mockImplementation(async (_q: string, signal: AbortSignal) => {
        signals.push(signal);
        return new Promise(() => {});
      });

    render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        debounce={100}
        locale="en-US"
      />,
    );

    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "pending" },
    });

    await act(async () => {
      vi.advanceTimersByTime(120);
    });

    expect(signals).toHaveLength(1);
    expect(signals[0]?.aborted).toBe(false);

    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Escape" });
    expect(signals[0]?.aborted).toBe(true);
  });

  it("applies >=44px height (h-11) and kit focus ring for size='touch' and size='lg'", () => {
    const loadOptions = vi.fn().mockResolvedValue([]);
    const { rerender } = render(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        size="touch"
        locale="en-US"
      />,
    );

    const touchBtn = screen.getByRole("combobox");
    expect(touchBtn.className).toContain("h-11");
    expect(touchBtn.className).toContain("focus-visible:ring-2");
    expect(touchBtn.className).toContain("focus-visible:ring-ring/50");
    expect(touchBtn.className).toContain("focus-visible:border-ring");

    rerender(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        size="lg"
        locale="en-US"
      />,
    );
    const lgBtn = screen.getByRole("combobox");
    expect(lgBtn.className).toContain("h-11");
    expect(lgBtn.className).toContain("focus-visible:ring-2");
    expect(lgBtn.className).toContain("focus-visible:ring-ring/50");

    rerender(
      <ComboboxAsync
        trigger="button"
        loadOptions={loadOptions}
        size="default"
        locale="en-US"
      />,
    );
    expect(screen.getByRole("combobox").className).toContain("h-10");
  });

  it("forwards ref to button in button mode and stays closed when disabled", async () => {
    const { createRef } = await import("react");
    const ref = createRef<HTMLInputElement | HTMLButtonElement>();
    const loadOptions = vi.fn().mockResolvedValue([]);

    render(
      <ComboboxAsync
        ref={ref}
        trigger="button"
        loadOptions={loadOptions}
        disabled
        locale="en-US"
      />,
    );

    const button = screen.getByRole("combobox") as HTMLButtonElement;
    expect(ref.current).toBe(button);
    expect(button.tagName).toBe("BUTTON");
    expect(button.disabled).toBe(true);

    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });
});
