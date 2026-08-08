import { rename, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const mode = process.argv[2];
if (mode !== "review" && mode !== "public") {
  throw new Error("Usage: node scripts/build-site.mjs <review|public>");
}

const isPublic = mode === "public";
const output = isPublic ? ".public-build" : "dist-review";
const ssrOutput = isPublic ? ".prerender-public" : ".prerender-review";
const env = {
  ...process.env,
  PUBLIC_BUILD: String(isPublic),
  SITE_BUILD_MODE: mode,
};
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Run this build through an npm script.");
const viteCli = resolve("node_modules/vite/bin/vite.js");

if (isPublic) run(process.execPath, ["scripts/assert-public-build.mjs"]);
run(process.execPath, [npmCli, "run", "verify"]);
if (isPublic) run(process.execPath, [npmCli, "run", "check:media:publish"]);

run(process.execPath, [viteCli, "build", "--mode", mode, "--outDir", output]);
run(process.execPath, [
  viteCli,
  "build",
  "--mode",
  mode,
  "--ssr",
  "src/entry-server.tsx",
  "--outDir",
  ssrOutput,
]);
run(process.execPath, [
  "scripts/prerender.mjs",
  "--out-dir",
  output,
  "--ssr-dir",
  ssrOutput,
  "--mode",
  mode,
]);
run(process.execPath, [
  "scripts/generate-discovery.mjs",
  "--out-dir",
  output,
  "--mode",
  mode,
]);

if (isPublic) {
  run(process.execPath, ["scripts/check-public-output.mjs", "--dir", output]);
  const finalOutput = resolve("dist");
  const stagedOutput = resolve(output);
  await rm(finalOutput, { recursive: true, force: true });
  await rename(stagedOutput, finalOutput);
  console.log("Promoted validated public build to dist.");
} else {
  console.log(
    "Review build written to dist-review; it is not a public deployment artifact.",
  );
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
