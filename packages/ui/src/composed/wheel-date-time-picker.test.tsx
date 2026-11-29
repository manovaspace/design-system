import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WheelDateTimePicker } from "./wheel-date-time-picker.js";

const openPicker = (trigger: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name: trigger }));
};

const selectOption = (listboxName: string, optionName: string) => {
  fireEvent.click(
    within(screen.getByRole("listbox", { name: listboxName })).getByRole(
      "option",
      { name: optionName },
    ),
  );
};

describe("WheelDateTimePicker", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the placeholder when value is null or undefined", () => {
    render(
      <WheelDateTimePicker
        value={null}
        placeholder="زمان ثبت"
        onValueChange={() => undefined}
      />,
    );

    expect(screen.getByRole("button", { name: "زمان ثبت" })).toBeTruthy();
  });

  it("displays Jalali date and 24-hour time in Asia/Tehran and emits the same UTC instant on confirm", () => {
    const onValueChange = vi.fn();
    // 2026-11-29T13:05:00.000Z is 1405/09/08 16:35 in Asia/Tehran (+03:30).
    render(
      <WheelDateTimePicker
        value="2026-11-29T13:05:00.000Z"
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: "۱۴۰۵/۰۹/۰۸ · ۱۶:۳۵" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "تأیید" }));

    expect(onValueChange).toHaveBeenCalledWith("2026-11-29T13:05:00.000Z");
  });

  it("handles Tehran midnight wraparound accurately (01:30 Tehran = 22:00Z previous UTC day)", () => {
    const onValueChange = vi.fn();
    // 2026-11-28T22:00:00.000Z is 2026-11-29 01:30 in Asia/Tehran (1405/09/08).
    render(
      <WheelDateTimePicker
        value="2026-11-29T13:05:00.000Z"
        onValueChange={onValueChange}
      />,
    );

    openPicker("۱۴۰۵/۰۹/۰۸ · ۱۶:۳۵");
    selectOption("ساعت", "۰۱");
    selectOption("دقیقه", "۳۰");
    fireEvent.click(screen.getByRole("button", { name: "تأیید" }));

    expect(onValueChange).toHaveBeenCalledWith("2026-11-28T22:00:00.000Z");
  });

  it("displays previous UTC day correctly on trigger when Tehran has crossed midnight", () => {
    render(
      <WheelDateTimePicker
        value="2026-11-28T22:00:00.000Z"
        onValueChange={() => undefined}
      />,
    );

    expect(
      screen.getByRole("button", { name: "۱۴۰۵/۰۹/۰۸ · ۰۱:۳۰" }),
    ).toBeTruthy();
  });

  it("initializes an empty picker to current Tehran date and time by default", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-29T13:05:00.000Z"));
    const onValueChange = vi.fn();

    render(<WheelDateTimePicker value={null} onValueChange={onValueChange} />);

    // Trigger still shows placeholder while value is null.
    openPicker("انتخاب تاریخ و ساعت");
    fireEvent.click(screen.getByRole("button", { name: "تأیید" }));

    expect(onValueChange).toHaveBeenCalledWith("2026-11-29T13:05:00.000Z");
  });

  it("initializes time to 00:00 when defaultToNow is false", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-29T13:05:00.000Z"));
    const onValueChange = vi.fn();

    render(
      <WheelDateTimePicker
        value={null}
        defaultToNow={false}
        onValueChange={onValueChange}
      />,
    );

    openPicker("انتخاب تاریخ و ساعت");
    fireEvent.click(screen.getByRole("button", { name: "تأیید" }));

    // 1405/09/08 00:00 Asia/Tehran -> 2026-11-28T20:30:00.000Z.
    expect(onValueChange).toHaveBeenCalledWith("2026-11-28T20:30:00.000Z");
  });

  it("sets date to Tehran today or yesterday while preserving selected hour and minute", () => {
    vi.useFakeTimers();
    // Now in Tehran: 2026-11-29 (1405/09/08). Yesterday: 2026-11-28 (1405/09/07).
    vi.setSystemTime(new Date("2026-11-29T10:00:00.000Z"));
    const onValueChange = vi.fn();

    // Initial value: 2026-09-20 (1405/06/29) at 16:35 Tehran (13:05Z).
    render(
      <WheelDateTimePicker
        value="2026-09-20T13:05:00.000Z"
        onValueChange={onValueChange}
      />,
    );

    openPicker("۱۴۰۵/۰۶/۲۹ · ۱۶:۳۵");
    fireEvent.click(screen.getByRole("button", { name: "دیروز" }));
    fireEvent.click(screen.getByRole("button", { name: "تأیید" }));

    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-28T13:05:00.000Z");

    openPicker("۱۴۰۵/۰۶/۲۹ · ۱۶:۳۵");
    selectOption("ساعت", "۰۹");
    selectOption("دقیقه", "۴۵");
    fireEvent.click(screen.getByRole("button", { name: "امروز" }));
    fireEvent.click(screen.getByRole("button", { name: "تأیید" }));

    // 2026-11-29 09:45 Asia/Tehran -> 2026-11-29T06:15:00.000Z.
    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-29T06:15:00.000Z");
  });

  it("supports English locale with Latin digits and English labels", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-29T10:00:00.000Z"));
    const onValueChange = vi.fn();

    render(
      <WheelDateTimePicker
        locale="en"
        value="2026-09-20T13:05:00.000Z"
        onValueChange={onValueChange}
      />,
    );

    openPicker("1405/06/29 · 16:35");
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onValueChange).toHaveBeenCalledWith("2026-11-29T13:05:00.000Z");
  });

  it("emits null when cleared with clearable enabled", () => {
    const onValueChange = vi.fn();
    render(
      <WheelDateTimePicker
        value="2026-11-29T13:05:00.000Z"
        clearable
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "پاک کردن تاریخ و ساعت" }),
    );
    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it("does not render clear button when value is null", () => {
    render(
      <WheelDateTimePicker
        value={null}
        clearable
        onValueChange={() => undefined}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "پاک کردن تاریخ و ساعت" }),
    ).toBeNull();
  });

  it("enforces min and max calendar day bounds", () => {
    vi.useFakeTimers();
    // Now in Tehran: 2026-11-29 (1405/09/08). Yesterday: 2026-11-28.
    vi.setSystemTime(new Date("2026-11-29T10:00:00.000Z"));
    const onValueChange = vi.fn();

    // 2026-09-20 is 1405/06/29 (29 Shahrivar), out of [2026-09-10, 2026-09-22] if value is 2026-09-25.
    render(
      <WheelDateTimePicker
        value="2026-09-25T13:05:00.000Z"
        min="2026-09-10"
        max="2026-09-22"
        onValueChange={onValueChange}
      />,
    );

    // 2026-09-25 is 3 Mehr 1405 (1405/07/03).
    openPicker("۱۴۰۵/۰۷/۰۳ · ۱۶:۳۵");

    // Out-of-bounds draft disables Confirm and Today/Yesterday.
    const confirmButton = screen.getByRole("button", { name: "تأیید" });
    expect(confirmButton.hasAttribute("disabled")).toBe(true);
    expect(
      screen.getByRole("button", { name: "امروز" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "دیروز" }).hasAttribute("disabled"),
    ).toBe(true);

    // 4 Mehr 1405 (2026-09-26) is > max, so aria-disabled="true" and clicking does nothing.
    const day4 = within(screen.getByRole("listbox", { name: "روز" })).getByRole(
      "option",
      { name: "۴" },
    );
    expect(day4.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(day4);
    expect(confirmButton.hasAttribute("disabled")).toBe(true);

    // 31 Shahrivar 1405 (2026-09-22) is within bounds.
    selectOption("ماه", "شهریور");
    selectOption("روز", "۳۱");
    expect(confirmButton.hasAttribute("disabled")).toBe(false);

    fireEvent.click(confirmButton);
    expect(onValueChange).toHaveBeenCalledWith("2026-09-22T13:05:00.000Z");
  });

  it("does not emit on cancel", () => {
    const onValueChange = vi.fn();
    render(
      <WheelDateTimePicker
        value="2026-11-29T13:05:00.000Z"
        onValueChange={onValueChange}
      />,
    );

    openPicker("۱۴۰۵/۰۹/۰۸ · ۱۶:۳۵");
    selectOption("ساعت", "۱۰");
    fireEvent.click(screen.getByRole("button", { name: "انصراف" }));

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("forwards external label via id and supports touch size", () => {
    render(
      <>
        <label htmlFor="tx-at">زمان تراکنش</label>
        <WheelDateTimePicker
          id="tx-at"
          size="touch"
          value="2026-11-29T13:05:00.000Z"
          onValueChange={() => undefined}
        />
      </>,
    );

    const trigger = screen.getByRole("button", { name: /زمان تراکنش/ });
    expect(trigger.className).toContain("h-11");
  });
});
