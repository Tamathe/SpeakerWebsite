import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "../../src/App";

describe("site application", () => {
  it("renders the positioning, navigation, and evidence-led work", () => {
    render(<App path="/" />);
    expect(screen.getByRole("heading", { level: 1, name: "Tama Thé" })).toBeVisible();
    expect(screen.getByText("Making AI useful in healthcare.")).toBeVisible();
    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "The model is never the whole system." }),
    ).toBeVisible();
  });

  it("updates the signal detail as a project is selected", async () => {
    const user = userEvent.setup();
    render(<App path="/" />);
    await user.click(screen.getByRole("button", { name: /AI literacy/u }));
    const detail = document.querySelector<HTMLElement>(".signal-detail");
    expect(detail).not.toBeNull();
    expect(within(detail!).getByRole("heading", { name: "AI literacy" })).toBeVisible();
    expect(within(detail!).getByText("The Dawn of AI in Medical Education")).toBeVisible();
  });

  it("renders direct routes with page-specific metadata", () => {
    render(<App path="/work/ahead-cancer-screening/" />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /closing Kentucky’s cancer-screening gap/u,
      }),
    ).toBeVisible();
    expect(document.title).toMatch(/AHEAD Cancer-Screening Work/u);
  });
});
