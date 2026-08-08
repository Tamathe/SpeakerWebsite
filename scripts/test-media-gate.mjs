import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const projectRoot = process.cwd();
const derivativeSource = JSON.parse(
  await readFile("docs/media/media-derivatives.json", "utf8"),
);
const clearanceSource = JSON.parse(
  await readFile("docs/media/media-clearances.json", "utf8"),
);
const tempRoot = await mkdtemp(join(tmpdir(), "speaker-media-gate-"));

try {
  await expectBlocked(
    "output traversal",
    ({ derivatives }) => {
      derivatives[0].output.video = "..";
    },
    /unsafe video output/u,
  );
  await expectBlocked(
    "transcript traversal",
    ({ derivatives }) => {
      derivatives[1].captionSource = "../package.json";
    },
    /caption source is not a safe repository-relative path/u,
  );
  await expectBlocked(
    "invalid approval date",
    (_, { clips }) => {
      Object.assign(clips[0], {
        sourceSha256: "a".repeat(64),
        rights: "approved",
        likeness: "approved",
        approvalReference: "consent:case-0001",
        custodian: "Media records office",
        permittedUses: ["website"],
        coveredPeopleOrEvent: "Named event participants",
        attributionRequirements: "No additional attribution",
        approvedBy: "Jane Reviewer",
        approvedAt: "2026-99-99",
        reviewBy: "2099-01-01",
      });
    },
    /invalid approval date/u,
  );
  console.log("Media gate adversarial checks passed (3 blocked mutations).");
} finally {
  await rm(tempRoot, { recursive: true, force: true });
}

async function expectBlocked(name, mutate, expectedMessage) {
  const derivatives = structuredClone(derivativeSource);
  const clearances = structuredClone(clearanceSource);
  mutate(derivatives, clearances);
  const derivativePath = join(tempRoot, `${name.replaceAll(" ", "-")}-derivatives.json`);
  const clearancePath = join(tempRoot, `${name.replaceAll(" ", "-")}-clearances.json`);
  await writeFile(derivativePath, JSON.stringify(derivatives), "utf8");
  await writeFile(clearancePath, JSON.stringify(clearances), "utf8");
  const result = spawnSync(
    process.execPath,
    [
      "scripts/check-site-media.mjs",
      "--local",
      "--derivative-manifest",
      derivativePath,
      "--clearance-manifest",
      clearancePath,
    ],
    { cwd: projectRoot, encoding: "utf8" },
  );
  const output = `${result.stdout || ""}\n${result.stderr || ""}`;
  if (result.status === 0 || !expectedMessage.test(output)) {
    throw new Error(`${name} was not blocked as expected.\n${output}`);
  }
}
