import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Alert, AlertDescription, AlertTitle } from "./alert.js";

describe("Alert", () => {
  afterEach(cleanup);

  it("exposes destructive feedback as an alert region", () => {
    render(
      <Alert variant="destructive">
        <AlertTitle>Save failed</AlertTitle>
        <AlertDescription>Try again.</AlertDescription>
      </Alert>,
    );

    expect(screen.getByRole("alert").textContent).toBe("Save failedTry again.");
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("uses semantic status tokens for success and warning variants", () => {
    render(
      <>
        <Alert variant="success">
          <AlertTitle>Saved</AlertTitle>
        </Alert>
        <Alert variant="warning">
          <AlertTitle>Quota warning</AlertTitle>
        </Alert>
      </>,
    );

    const regions = screen.getAllByRole("status");
    expect(regions[0]?.className).toContain("border-status-success");
    expect(regions[0]?.className).toContain("bg-status-success/10");
    expect(regions[0]?.className).not.toContain("var(--primary)");
    expect(regions[1]?.className).toContain("border-status-warning");
    expect(regions[1]?.className).toContain("bg-status-warning/10");
  });
});
