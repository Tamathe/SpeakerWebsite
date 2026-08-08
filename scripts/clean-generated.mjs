import { rm } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";

const allowedTargets = new Set([
  ".generated",
  ".prerender-public",
  ".prerender-public-preview",
  ".prerender-review",
  ".prerender-sim",
  ".public-build",
  ".public-sim",
  "dist",
  "dist-public-preview",
  "dist-review",
  "playwright-report",
  "test-results",
]);
const requested = process.argv.slice(2);
if (!requested.length) {
  throw new Error("Name one or more generated targets to remove.");
}

const root = resolve(process.cwd());
for (const name of requested) {
  if (!allowedTargets.has(name)) throw new Error(`Refusing unknown clean target: ${name}`);
  const target = resolve(root, name);
  const relation = relative(root, target);
  if (!relation || relation.startsWith("..") || isAbsolute(relation)) {
    throw new Error(`Refusing out-of-workspace clean target: ${target}`);
  }
  await rm(target, { recursive: true, force: true });
  console.log(`Removed generated target: ${target}`);
}
