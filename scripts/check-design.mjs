import { readFile } from "node:fs/promises";

const css = await readFile("src/styles.css", "utf8");
const app = await readFile("src/App.tsx", "utf8");
const field = await readFile("src/components/SignalField.tsx", "utf8");
const required = [
  "#050607",
  "#d7ff3f",
  "#33d6ff",
  "#ff5a36",
  "prefers-reduced-motion",
  "forced-colors",
  "min-height: 44px",
  ".skip-link",
  "SignalField",
];
const forbiddenPatterns = [
  { label: "gradient", pattern: /(?:linear|radial|conic)-gradient\s*\(/iu },
  { label: "viewport-sized body copy", pattern: /font-size:\s*[^;]*vw/iu },
  { label: "infinite animation", pattern: /animation:[^;]*infinite/iu },
];
const missing = required.filter((value) => !`${css}\n${app}\n${field}`.includes(value));
const violations = forbiddenPatterns.filter(({ pattern }) => pattern.test(css));

if (missing.length || violations.length) {
  console.error("Design-system check failed.");
  for (const value of missing) console.error(`Missing requirement: ${value}`);
  for (const { label } of violations) console.error(`Forbidden pattern: ${label}`);
  process.exit(1);
}

console.log("Design-system check passed.");
