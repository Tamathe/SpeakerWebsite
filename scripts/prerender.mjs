import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const projectRoot = process.cwd();
const mode = argument("--mode") || "review";
const outputDirectory = argument("--out-dir") || "dist-review";
const ssrDirectory = argument("--ssr-dir") || ".prerender-review";
const distRoot = join(projectRoot, outputDirectory);
const ssrEntry = join(projectRoot, ssrDirectory, "entry-server.js");
const template = await readFile(join(distRoot, "index.html"), "utf8");
const { render, routes, publicRoutes } = await import(pathToFileURL(ssrEntry).href);
const renderedRoutes = mode === "public" ? publicRoutes : routes;
const origin = normalizeOrigin(process.env.SITE_ORIGIN || "http://127.0.0.1:4173");

function normalizeOrigin(value) {
  const parsed = new URL(value);
  parsed.pathname = "/";
  parsed.search = "";
  parsed.hash = "";
  return parsed.toString();
}

function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeText(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function routeOutputPath(route) {
  return route === "/"
    ? join(distRoot, "index.html")
    : join(distRoot, route.replace(/^\//u, ""), "index.html");
}

function headMarkup(seo, structuredData) {
  const canonical = new URL(seo.canonicalPath, origin).toString();
  const image = new URL(seo.image || "/og.png", origin).toString();
  const robots = seo.noindex ? "noindex, nofollow" : "index, follow";
  const type = seo.type === "article" ? "article" : "website";
  const jsonLd = structuredData
    ? `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`
    : "";

  return [
    `<meta name="description" content="${escapeAttribute(seo.description)}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="canonical" href="${escapeAttribute(canonical)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:title" content="${escapeAttribute(seo.title)}">`,
    `<meta property="og:description" content="${escapeAttribute(seo.description)}">`,
    `<meta property="og:url" content="${escapeAttribute(canonical)}">`,
    `<meta property="og:image" content="${escapeAttribute(image)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeAttribute(seo.title)}">`,
    `<meta name="twitter:description" content="${escapeAttribute(seo.description)}">`,
    `<meta name="twitter:image" content="${escapeAttribute(image)}">`,
    `<meta property="article:modified_time" content="${escapeAttribute(seo.updatedAt)}">`,
    jsonLd,
  ]
    .filter(Boolean)
    .join("\n    ");
}

function createDocument(route) {
  const result = render(route, origin);
  return template
    .replace(/<html([^>]*)>/u, `<html$1 data-site-origin="${escapeAttribute(origin)}">`)
    .replace(/<title>.*?<\/title>/su, `<title>${escapeText(result.seo.title)}</title>`)
    .replace(/\s*<meta\s+name="description"[\s\S]*?>/iu, "")
    .replace("</head>", `    ${headMarkup(result.seo, result.structuredData)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${result.html}</div>`);
}

for (const route of renderedRoutes) {
  const output = routeOutputPath(route);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, createDocument(route), "utf8");
}

const routeManifest = renderedRoutes.map((route) => {
  const { seo } = render(route, origin);
  return { path: route, updatedAt: seo.updatedAt, noindex: seo.noindex === true };
});
await writeFile(
  join(distRoot, "route-manifest.json"),
  `${JSON.stringify(routeManifest, null, 2)}\n`,
  "utf8",
);

await writeFile(join(distRoot, "404.html"), createDocument("/not-found/"), "utf8");
await rm(join(projectRoot, ssrDirectory), { recursive: true, force: true });
console.log(`Prerendered ${renderedRoutes.length} ${mode} routes for ${origin}`);

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
