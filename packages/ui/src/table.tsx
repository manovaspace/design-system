import type * as React from "react";

import { cn } from "./lib/utils.js";
import {
  Table as PrimitiveTable,
  TableBody as PrimitiveTableBody,
  TableCaption as PrimitiveTableCaption,
  TableCell as PrimitiveTableCell,
  TableFooter as PrimitiveTableFooter,
  TableHead as PrimitiveTableHead,
  TableHeader as PrimitiveTableHeader,
  TableRow as PrimitiveTableRow,
} from "./primitives/table.js";

export function Table({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTable>) {
  return <PrimitiveTable className={className} {...props} />;
}

export function TableHeader({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTableHeader>) {
  return <PrimitiveTableHeader className={className} {...props} />;
}

export function TableBody({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTableBody>) {
  return <PrimitiveTableBody className={className} {...props} />;
}

export function TableFooter({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTableFooter>) {
  return <PrimitiveTableFooter className={className} {...props} />;
}

export function TableRow({
  className,
  interactive = false,
  ...props
}: React.ComponentProps<typeof PrimitiveTableRow> & {
  interactive?: boolean;
}) {
  return (
    <PrimitiveTableRow
      className={cn(
        "hover:bg-muted/50",
        interactive && "relative cursor-pointer",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Primary row action stretched across an interactive `TableRow` via a `before:`
 * overlay so the entire row is clickable while keeping native button/link semantics.
 */
export function TableRowAction({
  className,
  href,
  ...props
}:
  | (React.ComponentProps<"button"> & { href?: undefined })
  | (React.ComponentProps<"a"> & { href: string })) {
  const sharedClass = cn(
    "block w-full cursor-pointer text-start text-inherit outline-hidden focus-visible:rounded-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 before:absolute before:inset-0",
    className,
  );

  if (href !== undefined) {
    return (
      <a
        data-slot="table-row-action"
        href={href}
        className={sharedClass}
        {...(props as React.ComponentProps<"a">)}
      />
    );
  }

  return (
    <button
      type="button"
      data-slot="table-row-action"
      className={sharedClass}
      {...(props as React.ComponentProps<"button">)}
    />
  );
}

export function TableHead({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTableHead>) {
  return <PrimitiveTableHead className={className} {...props} />;
}

export function TableCell({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTableCell>) {
  return <PrimitiveTableCell className={className} {...props} />;
}

export function TableCaption({
  className,
  ...props
}: React.ComponentProps<typeof PrimitiveTableCaption>) {
  return <PrimitiveTableCaption className={className} {...props} />;
}
