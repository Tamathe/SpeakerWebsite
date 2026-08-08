import { readFile } from "node:fs/promises";

const generated = await readFile(".generated/content.public.ts", "utf8");
const audit = JSON.parse(await readFile(".generated/public-content-audit.json", "utf8"));
const forbidden = [
  '"publication": "editorial-review"',
  '"publication": "draft"',
  '"rights": "unverified"',
  '"transcriptReview": "machine-draft"',
  "Editorial-review copy",
  "verify wording against source audio",
];
const violations = forbidden.filter((value) => generated.includes(value));
const excludedCount = Object.values(audit.excluded).reduce(
  (count, items) => count + items.length,
  0,
);

if (violations.length || excludedCount === 0) {
  console.error("Public-content filter check failed.");
  for (const value of violations) console.error(`- leaked state/copy: ${value}`);
  if (excludedCount === 0) console.error("- filter fixture excluded no review records");
  process.exit(1);
}

console.log(`Public-content filter passed (${excludedCount} review records excluded).`);
