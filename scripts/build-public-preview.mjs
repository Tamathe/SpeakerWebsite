import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const output = "dist-public-preview";
const ssrOutput = ".prerender-public-preview";
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Run this build through an npm script.");

const env = {
  ...process.env,
  PUBLIC_BUILD: "false",
  SITE_BUILD_MODE: "public-preview",
  SITE_ORIGIN: "http://127.0.0.1:4174",
};
const viteCli = resolve("node_modules/vite/bin/vite.js");

run(process.execPath, [npmCli, "run", "check:public-content"]);
run(process.execPath, [viteCli, "build", "--mode", "public", "--outDir", output]);
run(process.execPath, [
  viteCli,
  "build",
  "--mode",
  "public",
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
  "public",
]);
run(process.execPath, [
  "scripts/generate-discovery.mjs",
  "--out-dir",
  output,
  "--mode",
  "review",
]);
run(process.execPath, ["scripts/check-public-output.mjs", "--dir", output, "--preview"]);

console.log(
  "Sanitized public preview written to dist-public-preview with indexing disabled.",
);

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
