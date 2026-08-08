import { readFile } from "node:fs/promises";

const content = await readFile("src/content.review.ts", "utf8");
const routes = await readFile("src/routes.ts", "utf8");
const files = `${content}\n${routes}`;
const required = [
  "Making AI useful in healthcare.",
  "externally-verified",
  "approved-copy",
  "needs-citation",
  "openQuestions",
  "transcriptReview",
  'rights: "unverified"',
  "noindex: true",
  "getStructuredData",
  "sourceUrl",
];
const forbidden = ["C0050", "C0051", "Lorem ipsum", "example.com", 'rights: "approved"'];
const missing = required.filter((value) => !files.includes(value));
const present = forbidden.filter((value) => files.includes(value));
const sourceUrls = [...content.matchAll(/sourceUrl:\s*"([^"]+)"/gu)].map(
  (match) => match[1],
);

if (missing.length || present.length) {
  console.error("Content governance check failed.");
  for (const value of missing) console.error(`Missing requirement: ${value}`);
  for (const value of present) console.error(`Forbidden value: ${value}`);
  process.exit(1);
}

console.log(
  `Content governance check passed (${sourceUrls.length} external evidence links).`,
);
