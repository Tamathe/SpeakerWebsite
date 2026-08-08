import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const mode = argument("--mode") || "review";
const outputDirectory = argument("--out-dir") || "dist-review";
const distRoot = join(process.cwd(), outputDirectory);
const origin = new URL(process.env.SITE_ORIGIN || "http://127.0.0.1:4173");
const publicBuild = mode === "public";

if (publicBuild) {
  if (
    origin.protocol !== "https:" ||
    ["localhost", "127.0.0.1"].includes(origin.hostname)
  ) {
    throw new Error("Public builds require a non-local HTTPS SITE_ORIGIN.");
  }
  const gate = spawnSync("node", ["scripts/check-site-media.mjs", "--publish"], {
    cwd: process.cwd(),
    stdio: "inherit",
  });
  if (gate.status !== 0)
    throw new Error("Public discovery generation blocked by media gate.");
}
const routeManifest = JSON.parse(
  await readFile(join(distRoot, "route-manifest.json"), "utf8"),
);

if (!Array.isArray(routeManifest)) throw new Error("Invalid route manifest.");

const urlEntries = routeManifest
  .filter((item) => item.noindex !== true)
  .map(({ path, updatedAt }) => {
    const location = new URL(path, origin).toString();
    return [
      "  <url>",
      `    <loc>${escapeXml(location)}</loc>`,
      `    <lastmod>${escapeXml(updatedAt)}</lastmod>`,
      "  </url>",
    ].join("\n");
  })
  .join("\n");

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  urlEntries,
  "</urlset>",
  "",
].join("\n");
const robots = publicBuild
  ? ["User-agent: *", "Allow: /", `Sitemap: ${new URL("/sitemap.xml", origin)}`, ""].join(
      "\n",
    )
  : [
      "# Local/review build. Set PUBLIC_BUILD=true only after the release gate passes.",
      "User-agent: *",
      "Disallow: /",
      "",
    ].join("\n");

await writeFile(join(distRoot, "sitemap.xml"), sitemap, "utf8");
await writeFile(join(distRoot, "robots.txt"), robots, "utf8");
console.log(`Generated discovery files (${publicBuild ? "public" : "review"} mode).`);

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
