import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowAction,
} from "./table.js";

describe("TableRowAction", () => {
  it("renders a native button that stretches across an interactive TableRow", () => {
    const onClick = vi.fn();
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow interactive>
            <TableCell>
              <TableRowAction onClick={onClick}>Invoice #104</TableRowAction>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    const row = screen
      .getByRole("button", { name: "Invoice #104" })
      .closest("tr");
    expect(row?.className).toContain("relative");
    expect(row?.className).toContain("cursor-pointer");

    const action = screen.getByRole("button", { name: "Invoice #104" });
    expect(action.getAttribute("type")).toBe("button");
    expect(action.getAttribute("data-slot")).toBe("table-row-action");
    fireEvent.click(action);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a native anchor when href is provided", () => {
    render(
      <Table>
        <TableBody>
          <TableRow interactive>
            <TableCell>
              <TableRowAction href="/invoices/104">Invoice #104</TableRowAction>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    const link = screen.getByRole("link", { name: "Invoice #104" });
    expect(link.getAttribute("href")).toBe("/invoices/104");
    expect(link.getAttribute("data-slot")).toBe("table-row-action");
  });
});
