import { describe, expect, it } from "vitest";
import {
  getStructuredData,
  normalizePath,
  publicRoutes,
  resolveRoute,
} from "../../src/routes";

describe("routes", () => {
  it("normalizes query strings and trailing slashes", () => {
    expect(normalizePath("/notes?draft=1")).toBe("/notes/");
    expect(normalizePath("/")).toBe("/");
  });

  it("resolves project, note, story, and not-found routes", () => {
    expect(resolveRoute("/work/ahead-cancer-screening").kind).toBe("project");
    expect(resolveRoute("/notes/what-cancer-screening-asks-of-ai/").kind).toBe("note");
    expect(resolveRoute("/stories/ai-incubator-in-action/").kind).toBe("story");
    expect(resolveRoute("/missing/").kind).toBe("not-found");
  });

  it("keeps editorial routes out of discovery", () => {
    expect(publicRoutes).not.toContain("/notes/");
    expect(publicRoutes.some((path) => path.startsWith("/stories/"))).toBe(false);
    expect(publicRoutes).toContain("/speaking/");
  });

  it("only emits video schema after every media gate is approved", () => {
    const match = resolveRoute("/stories/ai-incubator-in-action/");
    expect(getStructuredData(match, "https://speaker.test")).toBeUndefined();
    const homeSchema = getStructuredData(resolveRoute("/"), "https://speaker.test");
    expect(homeSchema).toMatchObject({ "@type": "Person", name: "Tama Thé" });
  });
});
