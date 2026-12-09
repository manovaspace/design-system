import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "./dialog.js";

describe("DialogContent", () => {
  it("renders default close label", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeDefined();
  });

  it("renders custom string close label", () => {
    render(
      <Dialog open>
        <DialogContent closeLabel="Dismiss dialog">
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(
      screen.getByRole("button", { name: "Dismiss dialog" }),
    ).toBeDefined();
  });

  it("renders ReactNode close label", () => {
    render(
      <Dialog open>
        <DialogContent closeLabel={<span>بستن</span>}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "بستن" })).toBeDefined();
  });
});

describe("DialogFooter", () => {
  it("renders default close label when showCloseButton is true", () => {
    render(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeDefined();
  });

  it("renders custom closeLabel when showCloseButton is true", () => {
    render(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
          <DialogFooter showCloseButton closeLabel="بستن" />
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "بستن" })).toBeDefined();
  });
});
