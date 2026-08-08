import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../../src/App";
import { publicRoutes, resolveRoute } from "../../src/routes";

describe("sanitized public site", () => {
  it("renders only approved navigation and the filtered signal field", () => {
    render(<App path="/" />);

    expect(screen.queryByRole("link", { name: "Stories" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Notes" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(screen.getByText(/3 connected bodies of work/u)).toBeVisible();
    expect(screen.getByText(/related talk/u)).toBeVisible();
    expect(screen.queryByText(/editorial review/u)).not.toBeInTheDocument();
  });

  it("keeps every generated public route resolvable and indexable", () => {
    expect(publicRoutes).toHaveLength(5);
    for (const path of publicRoutes) {
      const route = resolveRoute(path);
      expect(route.kind).not.toBe("not-found");
      expect(route.seo.noindex).not.toBe(true);
    }
  });

  it("marks project navigation as the current section", () => {
    render(<App path="/work/ahead-cancer-screening/" />);
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
