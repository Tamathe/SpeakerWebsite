import axe from "axe-core";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../../src/App";

describe("structural accessibility", () => {
  it("has no detectable high-confidence violations on the home route", async () => {
    const { container } = render(<App path="/" />);
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
