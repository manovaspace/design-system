import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { WheelDateTimePicker } from "./wheel-date-time-picker.js";

const meta = {
  title: "Components/Selection/WheelDateTimePicker",
  component: WheelDateTimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof WheelDateTimePicker>;

export default meta;
type Story = StoryObj;

function WheelDateTimePickerDemo(
  props: Partial<React.ComponentProps<typeof WheelDateTimePicker>>,
) {
  const [value, setValue] = useState<string | null>(props.value ?? null);

  return (
    <div className="flex w-72 flex-col gap-3">
      <WheelDateTimePicker {...props} value={value} onValueChange={setValue} />
      <code className="truncate text-xs text-muted-foreground">
        {value ?? "null"}
      </code>
    </div>
  );
}

export const Default: Story = {
  render: () => <WheelDateTimePickerDemo clearable />,
};

export const WithInitialInstant: Story = {
  render: () => (
    <WheelDateTimePickerDemo value="2026-11-29T13:05:00.000Z" clearable />
  ),
};

export const WithLimits: Story = {
  render: () => (
    <WheelDateTimePickerDemo
      min="2026-09-10"
      max="2026-12-29"
      value="2026-11-29T13:05:00.000Z"
    />
  ),
};

export const EnglishLocale: Story = {
  render: () => (
    <WheelDateTimePickerDemo
      locale="en"
      value="2026-11-29T13:05:00.000Z"
      clearable
    />
  ),
};
