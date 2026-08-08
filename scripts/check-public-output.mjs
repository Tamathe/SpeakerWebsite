import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";

const root = resolve(argument("--dir") || ".public-build");
const preview = process.argv.includes("--preview");
const audit = JSON.parse(await readFile(".generated/public-content-audit.json", "utf8"));
const files = await walk(root);
const textFiles = files.filter((file) =>
  /\.(?:html|js|json|txt|xml|webmanifest)$/u.test(file),
);
const joined = (await Promise.all(textFiles.map((file) => readFile(file, "utf8")))).join(
  "\n",
);
const errors = [];

for (const category of ["projects", "stories", "notes", "talks"]) {
  for (const record of audit.excluded[category]) {
    if (joined.includes(record.title))
      errors.push(`Excluded ${category} title leaked: ${record.title}`);
  }
}
for (const marker of [
  "EDITORIAL DRAFT · VERIFY",
  "Editorial verification queue",
  "Machine-draft transcript",
  "Read editorial draft",
  "Ideas in editorial review",
]) {
  const htmlLeak = await containsInHtml(files, marker);
  if (htmlLeak) errors.push(`Review marker leaked into HTML: ${marker}`);
}

const downloads = files.filter((file) => /^downloads[\\/]/u.test(relative(root, file)));
if (downloads.length) errors.push(`Unexpected public downloads: ${downloads.length}`);

const robots = await readFile(join(root, "robots.txt"), "utf8").catch(() => "");
if (preview) {
  if (!robots.includes("Disallow: /") || robots.includes("Allow: /")) {
    errors.push("Public preview robots.txt must block indexing");
  }
} else if (!robots.includes("Allow: /") || robots.includes("Disallow: /")) {
  errors.push("Public robots.txt is not open for indexing");
}
const home = await readFile(join(root, "index.html"), "utf8").catch(() => "");
if (preview) {
  if (!home.includes('data-site-origin="http://127.0.0.1:4174/"')) {
    errors.push("Public preview origin is not the expected local URL");
  }
} else if (!home.includes('data-site-origin="https://')) {
  errors.push("Public origin is not HTTPS");
}

if (errors.length) {
  console.error("Public-output check failed.");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `${preview ? "Public-preview" : "Public-output"} check passed (${files.length} files).`,
);

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    }),
  );
  return nested.flat();
}

async function containsInHtml(paths, marker) {
  for (const path of paths.filter((file) => file.endsWith(".html"))) {
    if ((await readFile(path, "utf8")).includes(marker)) return true;
  }
  return false;
}
