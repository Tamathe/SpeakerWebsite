import { readFile } from "node:fs/promises";

const source = (
  await Promise.all(
    ["index.html", "src/content.review.ts", "src/App.tsx"].map((file) =>
      readFile(file, "utf8"),
    ),
  )
).join("\n");
const requiredSignals = [
  "Making AI useful in healthcare.",
  "Physician. Educator. Builder.",
  "Cancer screening",
  "Diabetic retinopathy",
  "Rural access",
  "AI literacy",
  "Clinical reasoning",
  "Dreams of Data",
  "Precision Medicine 2.0",
  "For invitations and collaborations",
];
const rejectedSignals = [
  "Academic AI Speaker",
  "paid keynote work",
  "The strongest reel belongs here.",
  "Watch featured talk",
  "C0050",
  "C0051",
];
const missing = requiredSignals.filter((signal) => !source.includes(signal));
const rejected = rejectedSignals.filter((signal) => source.includes(signal));

if (missing.length || rejected.length) {
  console.error("Positioning check failed.");
  for (const value of missing) console.error(`Missing signal: ${value}`);
  for (const value of rejected) console.error(`Rejected signal: ${value}`);
  process.exit(1);
}

console.log("Positioning check passed.");
