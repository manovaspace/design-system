import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Badge } from "./badge.js";

describe("Badge", () => {
  afterEach(cleanup);

  it("renders semantic status variants using status tokens", () => {
    render(
      <>
        <Badge variant="success">Active</Badge>
        <Badge variant="warning">Near limit</Badge>
        <Badge variant="danger">Over limit</Badge>
        <Badge variant="neutral">PROD</Badge>
      </>,
    );

    const active = screen.getByText("Active");
    expect(active.getAttribute("data-variant")).toBe("success");
    expect(active.className).toContain("text-status-success");
    expect(active.className).toContain("bg-status-success/12");

    const warning = screen.getByText("Near limit");
    expect(warning.getAttribute("data-variant")).toBe("warning");
    expect(warning.className).toContain("text-status-warning");
    expect(warning.className).toContain("bg-status-warning/12");

    const danger = screen.getByText("Over limit");
    expect(danger.getAttribute("data-variant")).toBe("danger");
    expect(danger.className).toContain("text-status-danger");
    expect(danger.className).toContain("bg-status-danger/12");

    const neutral = screen.getByText("PROD");
    expect(neutral.getAttribute("data-variant")).toBe("neutral");
    expect(neutral.className).toContain("bg-muted");
  });

  it("uses semantic destructive foreground instead of hardcoded white", () => {
    render(<Badge variant="destructive">Critical</Badge>);

    const badge = screen.getByText("Critical");
    expect(badge.className).toContain("text-destructive-foreground");
    expect(badge.className).not.toContain("text-white");
  });
});
