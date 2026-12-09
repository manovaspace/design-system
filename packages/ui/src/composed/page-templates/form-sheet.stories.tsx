import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Button } from "../../button.js";
import { Input } from "../../input.js";
import { Field } from "../field.js";
import { FormSheet } from "./form-sheet.js";

const meta = {
  title: "Templates/FormSheet",
  component: FormSheet,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  globals: {
    direction: "rtl",
  },
  args: {
    open: true,
  },
} satisfies Meta<typeof FormSheet>;

export default meta;
type Story = StoryObj<{ open?: boolean }>;

type FieldSpec = {
  id: string;
  label: string;
  inputMode?: "text" | "numeric";
  placeholder?: string;
};

const ITEM_FIELDS: FieldSpec[] = [
  { id: "item-name", label: "نام کالا" },
  { id: "item-unit", label: "واحد", placeholder: "عدد، کیلوگرم، بسته" },
  {
    id: "item-opening",
    label: "موجودی اولیه",
    inputMode: "numeric",
    placeholder: "۰",
  },
];

const LONG_FIELDS: FieldSpec[] = [
  ...ITEM_FIELDS,
  { id: "item-code", label: "کد کالا" },
  { id: "item-category", label: "دسته‌بندی" },
  { id: "item-barcode", label: "بارکد", inputMode: "numeric" },
  { id: "item-supplier", label: "تأمین‌کننده" },
  { id: "item-min-stock", label: "حداقل موجودی", inputMode: "numeric" },
  { id: "item-max-stock", label: "حداکثر موجودی", inputMode: "numeric" },
  { id: "item-purchase-price", label: "قیمت خرید", inputMode: "numeric" },
  { id: "item-sale-price", label: "قیمت فروش", inputMode: "numeric" },
  { id: "item-shelf", label: "قفسه" },
  { id: "item-note", label: "یادداشت" },
];

type ItemFormSheetProps = {
  initialOpen?: boolean;
  fields?: FieldSpec[];
  pending?: boolean;
  error?: string;
};

function ItemFormSheet({
  initialOpen = true,
  fields = ITEM_FIELDS,
  pending = false,
  error,
}: ItemFormSheetProps) {
  const [open, setOpen] = useState(initialOpen);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>افزودن کالا</Button>
      <FormSheet
        open={open}
        onOpenChange={setOpen}
        title="افزودن کالا"
        closeLabel="بستن"
        primaryAction={{
          label: "افزودن کالا",
          type: "submit",
          form: "item-form",
          pending,
        }}
        secondaryAction={{ label: "انصراف" }}
        error={error}
      >
        <form
          id="item-form"
          className="flex flex-col gap-4"
          onSubmit={(event) => event.preventDefault()}
        >
          {fields.map((field) => (
            <Field key={field.id} label={field.label}>
              <Input
                id={field.id}
                name={field.id}
                inputMode={field.inputMode}
                placeholder={field.placeholder}
              />
            </Field>
          ))}
        </form>
      </FormSheet>
    </div>
  );
}

export const Default: Story = {
  render: (args: { open?: boolean }) => (
    <ItemFormSheet initialOpen={args.open} />
  ),
  parameters: {
    docs: {
      source: {
        code: `<FormSheet
  open={open}
  onOpenChange={setOpen}
  title="افزودن کالا"
  closeLabel="بستن"
  primaryAction={{
    label: "افزودن کالا",
    type: "submit",
    form: "item-form",
  }}
  secondaryAction={{ label: "انصراف" }}
>
  <form
    id="item-form"
    className="flex flex-col gap-4"
    onSubmit={(event) => event.preventDefault()}
  >
    <Field label="نام کالا">
      <Input id="item-name" name="item-name" />
    </Field>
    <Field label="واحد">
      <Input
        id="item-unit"
        name="item-unit"
        placeholder="عدد، کیلوگرم، بسته"
      />
    </Field>
    <Field label="موجودی اولیه">
      <Input
        id="item-opening"
        name="item-opening"
        inputMode="numeric"
        placeholder="۰"
      />
    </Field>
  </form>
</FormSheet>`,
      },
    },
  },
};

export const Pending: Story = {
  render: (args: { open?: boolean }) => (
    <ItemFormSheet initialOpen={args.open} pending />
  ),
  parameters: {
    docs: {
      source: {
        code: `<FormSheet
  open={open}
  onOpenChange={setOpen}
  title="افزودن کالا"
  closeLabel="بستن"
  primaryAction={{
    label: "افزودن کالا",
    type: "submit",
    form: "item-form",
    pending: true,
  }}
  secondaryAction={{ label: "انصراف" }}
>
  <form
    id="item-form"
    className="flex flex-col gap-4"
    onSubmit={(event) => event.preventDefault()}
  >
    <Field label="نام کالا">
      <Input id="item-name" name="item-name" />
    </Field>
    <Field label="واحد">
      <Input
        id="item-unit"
        name="item-unit"
        placeholder="عدد، کیلوگرم، بسته"
      />
    </Field>
    <Field label="موجودی اولیه">
      <Input
        id="item-opening"
        name="item-opening"
        inputMode="numeric"
        placeholder="۰"
      />
    </Field>
  </form>
</FormSheet>`,
      },
    },
  },
};

export const WithError: Story = {
  render: (args: { open?: boolean }) => (
    <ItemFormSheet
      initialOpen={args.open}
      error="ذخیره نشد. دوباره تلاش کنید."
    />
  ),
  parameters: {
    docs: {
      source: {
        code: `<FormSheet
  open={open}
  onOpenChange={setOpen}
  title="افزودن کالا"
  closeLabel="بستن"
  primaryAction={{
    label: "افزودن کالا",
    type: "submit",
    form: "item-form",
  }}
  secondaryAction={{ label: "انصراف" }}
  error="ذخیره نشد. دوباره تلاش کنید."
>
  <form
    id="item-form"
    className="flex flex-col gap-4"
    onSubmit={(event) => event.preventDefault()}
  >
    <Field label="نام کالا">
      <Input id="item-name" name="item-name" />
    </Field>
    <Field label="واحد">
      <Input
        id="item-unit"
        name="item-unit"
        placeholder="عدد، کیلوگرم، بسته"
      />
    </Field>
    <Field label="موجودی اولیه">
      <Input
        id="item-opening"
        name="item-opening"
        inputMode="numeric"
        placeholder="۰"
      />
    </Field>
  </form>
</FormSheet>`,
      },
    },
  },
};

export const LongForm: Story = {
  render: (args: { open?: boolean }) => (
    <ItemFormSheet initialOpen={args.open} fields={LONG_FIELDS} />
  ),
  parameters: {
    docs: {
      source: {
        code: `<FormSheet
  open={open}
  onOpenChange={setOpen}
  title="افزودن کالا"
  closeLabel="بستن"
  primaryAction={{
    label: "افزودن کالا",
    type: "submit",
    form: "item-form",
  }}
  secondaryAction={{ label: "انصراف" }}
>
  <form
    id="item-form"
    className="flex flex-col gap-4"
    onSubmit={(event) => event.preventDefault()}
  >
    <Field label="نام کالا">
      <Input id="item-name" name="item-name" />
    </Field>
    <Field label="واحد">
      <Input
        id="item-unit"
        name="item-unit"
        placeholder="عدد، کیلوگرم، بسته"
      />
    </Field>
    <Field label="موجودی اولیه">
      <Input
        id="item-opening"
        name="item-opening"
        inputMode="numeric"
        placeholder="۰"
      />
    </Field>
    <Field label="کد کالا">
      <Input id="item-code" name="item-code" />
    </Field>
    <Field label="دسته‌بندی">
      <Input id="item-category" name="item-category" />
    </Field>
    <Field label="بارکد">
      <Input id="item-barcode" name="item-barcode" inputMode="numeric" />
    </Field>
    <Field label="تأمین‌کننده">
      <Input id="item-supplier" name="item-supplier" />
    </Field>
    <Field label="حداقل موجودی">
      <Input id="item-min-stock" name="item-min-stock" inputMode="numeric" />
    </Field>
    <Field label="حداکثر موجودی">
      <Input id="item-max-stock" name="item-max-stock" inputMode="numeric" />
    </Field>
    <Field label="قیمت خرید">
      <Input
        id="item-purchase-price"
        name="item-purchase-price"
        inputMode="numeric"
      />
    </Field>
    <Field label="قیمت فروش">
      <Input id="item-sale-price" name="item-sale-price" inputMode="numeric" />
    </Field>
    <Field label="قفسه">
      <Input id="item-shelf" name="item-shelf" />
    </Field>
    <Field label="یادداشت">
      <Input id="item-note" name="item-note" />
    </Field>
  </form>
</FormSheet>`,
      },
    },
  },
};
