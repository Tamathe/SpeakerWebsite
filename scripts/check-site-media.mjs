import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { access, readFile, readdir, realpath, stat } from "node:fs/promises";
import { extname, isAbsolute, join, normalize, relative, resolve } from "node:path";
import { createServer } from "vite";

const publish = process.argv.includes("--publish");
const clearanceOnly = process.argv.includes("--clearance-only");
const validateOutputs = publish || process.argv.includes("--validate-outputs");
const projectRoot = process.cwd();
const derivativeManifestPath = argument("--derivative-manifest")
  ? resolve(argument("--derivative-manifest"))
  : join(projectRoot, "docs/media/media-derivatives.json");
const clearanceManifestPath = argument("--clearance-manifest")
  ? resolve(argument("--clearance-manifest"))
  : join(projectRoot, "docs/media/media-clearances.json");
const transcriptRoot = join(projectRoot, "docs/media/transcripts");
const mediaRoot = argument("--media-root")
  ? resolve(argument("--media-root"))
  : join(projectRoot, "public", "media");
const receiptPath = argument("--receipt")
  ? resolve(argument("--receipt"))
  : join(projectRoot, "docs/media/render-receipt.json");
const derivativeManifest = JSON.parse(await readFile(derivativeManifestPath, "utf8"));
const clearanceManifest = JSON.parse(await readFile(clearanceManifestPath, "utf8"));
const derivatives = derivativeManifest.derivatives;
const clearances = clearanceManifest.clips;
const errors = [];
const warnings = [];
const ids = new Set();
const outputs = new Set();
const sourceClips = new Set();
const textSources = new Set();
const resolvedTextSources = new Map();
const clearanceByClip = new Map();
const today = new Date().toISOString().slice(0, 10);

assertKeys(
  derivativeManifest,
  ["schemaVersion", "updatedAt", "approvedRecipe", "sourcePolicy", "derivatives"],
  "derivative manifest",
);
assertKeys(
  clearanceManifest,
  ["schemaVersion", "updatedAt", "releaseGate", "clips"],
  "clearance manifest",
);
if (derivativeManifest.schemaVersion !== 2)
  errors.push("Derivative schemaVersion must be 2");
if (clearanceManifest.schemaVersion !== 2) errors.push("Clearance schemaVersion must be 2");
if (!Array.isArray(derivatives) || !Array.isArray(clearances)) {
  throw new Error("Media manifests must contain arrays.");
}

for (const clearance of clearances) validateClearance(clearance);
for (const item of derivatives) await validateDerivative(item);
if (derivatives.filter((item) => item?.role === "hero").length !== 1) {
  errors.push("Derivative manifest must contain exactly one hero");
}

if (validateOutputs && !clearanceOnly && errors.length === 0) {
  for (const item of derivatives) await validateRenderedDerivative(item);
  if (publish) {
    await validateContentBindings();
    await validateRenderReceipt();
  }
}

if (errors.length) {
  console.error(`Media ${publish ? "publication" : "local-review"} gate failed:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

for (const warning of [...new Set(warnings)]) console.warn(`- ${warning}`);
console.log(
  `Media ${publish ? (clearanceOnly ? "clearance" : "publication") : "local-review"} gate passed (${derivatives.length} derivatives).`,
);

function validateClearance(clearance) {
  if (!isRecord(clearance)) {
    errors.push("Clearance record must be an object");
    return;
  }
  assertKeys(
    clearance,
    [
      "clip",
      "sourceSha256",
      "rights",
      "likeness",
      "approvalReference",
      "custodian",
      "permittedUses",
      "coveredPeopleOrEvent",
      "attributionRequirements",
      "approvedBy",
      "approvedAt",
      "reviewBy",
      "expiresAt",
      "notes",
    ],
    `clearance ${clearance.clip || "unknown"}`,
  );
  if (!/^C\d{4}$/u.test(clearance.clip))
    errors.push(`Invalid clearance clip: ${clearance.clip}`);
  if (clearanceByClip.has(clearance.clip))
    errors.push(`Duplicate clearance: ${clearance.clip}`);
  clearanceByClip.set(clearance.clip, clearance);
  const states = [
    "unverified",
    "permission-requested",
    "approved",
    "restricted",
    "rejected",
    "expired",
  ];
  if (!states.includes(clearance.rights))
    errors.push(`${clearance.clip}: invalid rights state`);
  if (!states.includes(clearance.likeness))
    errors.push(`${clearance.clip}: invalid likeness state`);

  if (clearance.rights === "approved" || clearance.likeness === "approved") {
    if (!validApprovalReference(clearance.approvalReference)) {
      errors.push(`${clearance.clip}: approved clearance requires approvalReference`);
    }
    for (const field of [
      "custodian",
      "coveredPeopleOrEvent",
      "attributionRequirements",
      "approvedBy",
    ]) {
      if (!meaningful(clearance[field])) {
        errors.push(`${clearance.clip}: approved clearance requires ${field}`);
      }
    }
    if (
      !Array.isArray(clearance.permittedUses) ||
      !clearance.permittedUses.includes("website")
    ) {
      errors.push(`${clearance.clip}: approved clearance must permit website use`);
    }
    if (
      typeof clearance.sourceSha256 !== "string" ||
      !/^[a-f0-9]{64}$/u.test(clearance.sourceSha256)
    ) {
      errors.push(`${clearance.clip}: approved clearance requires the source SHA-256`);
    }
    if (!isDate(clearance.approvedAt) || clearance.approvedAt > today) {
      errors.push(`${clearance.clip}: invalid approval date`);
    }
    if (!isDate(clearance.reviewBy) || clearance.reviewBy < today) {
      errors.push(`${clearance.clip}: clearance review date has passed`);
    }
    if (
      clearance.expiresAt !== null &&
      (!isDate(clearance.expiresAt) ||
        clearance.expiresAt < today ||
        (isDate(clearance.approvedAt) && clearance.expiresAt < clearance.approvedAt))
    ) {
      errors.push(`${clearance.clip}: clearance is expired`);
    }
  }
}

async function validateDerivative(item) {
  if (!isRecord(item)) {
    errors.push("Derivative record must be an object");
    return;
  }
  assertKeys(
    item,
    [
      "id",
      "role",
      "sourceClips",
      "transition",
      "posterOffsetSeconds",
      "hasAudio",
      "editorialReview",
      "editorialReviewId",
      "editorialApprovedBy",
      "editorialApprovedAt",
      "videoHashSha256",
      "posterHashSha256",
      "captionReview",
      "captionApprovedBy",
      "captionApprovedAt",
      "captionHashSha256",
      "transcriptReview",
      "transcriptApprovedBy",
      "transcriptApprovedAt",
      "transcriptHashSha256",
      "captionSource",
      "transcriptSource",
      "spec",
      "output",
    ],
    `derivative ${item.id || "unknown"}`,
  );
  if (ids.has(item.id)) errors.push(`Duplicate derivative id: ${item.id}`);
  ids.add(item.id);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(item.id)) {
    errors.push(`Invalid derivative id: ${item.id}`);
  }
  if (!Array.isArray(item.sourceClips) || item.sourceClips.length === 0) {
    errors.push(`${item.id}: no source clips`);
    return;
  }
  if (item.role !== "hero" && item.role !== "story")
    errors.push(`${item.id}: invalid role`);

  for (const source of item.sourceClips) {
    if (!isRecord(source)) {
      errors.push(`${item.id}: source clip must be an object`);
      continue;
    }
    assertKeys(source, ["clip", "in", "out"], `${item.id} source clip`);
    if (!/^C\d{4}$/u.test(source.clip))
      errors.push(`${item.id}: invalid clip ${source.clip}`);
    if (["C0050", "C0051"].includes(source.clip)) {
      errors.push(`${item.id}: excluded source clip ${source.clip}`);
    }
    if (!validRange(source.in, source.out)) errors.push(`${item.id}: invalid source range`);
    sourceClips.add(source.clip);
    const clearance = clearanceByClip.get(source.clip);
    if (!clearance) {
      errors.push(`${item.id}: missing clearance for ${source.clip}`);
      continue;
    }
    const approved = clearance.rights === "approved" && clearance.likeness === "approved";
    if (publish && !approved)
      errors.push(`${item.id}: ${source.clip} rights are not approved`);
    if (!publish && !approved)
      warnings.push(`${item.id}: ${source.clip} remains review-only`);
  }

  if (item.role === "hero") {
    const expected = [
      ["C0029", "00:21:27", "00:21:35"],
      ["C0040", "00:01:50", "00:01:58"],
      ["C0047", "00:00:34", "00:00:42"],
      ["C0046", "00:00:56", "00:01:04"],
    ];
    if (
      JSON.stringify(
        item.sourceClips.map(({ clip, in: start, out }) => [clip, start, out]),
      ) !== JSON.stringify(expected)
    ) {
      errors.push(`${item.id}: hero edit diverges from the approved recipe`);
    }
    if (item.transition?.type !== "fade" || item.transition.durationSeconds !== 0.5) {
      errors.push(`${item.id}: hero requires approved 0.5-second fades`);
    }
    if (item.hasAudio !== false) errors.push(`${item.id}: hero must be silent`);
  } else if (item.role === "story") {
    if (item.sourceClips.length !== 1)
      errors.push(`${item.id}: a story requires exactly one source clip`);
    if (item.hasAudio !== true) errors.push(`${item.id}: a story must include audio`);
  }

  const requiredOutputKeys =
    item.role === "hero"
      ? ["video", "poster"]
      : ["video", "poster", "captions", "transcript"];
  if (!isRecord(item.output)) {
    errors.push(`${item.id}: output must be an object`);
  } else {
    assertKeys(item.output, requiredOutputKeys, `${item.id} output`);
    for (const key of requiredOutputKeys) {
      if (typeof item.output[key] !== "string") {
        errors.push(`${item.id}: missing ${key} output`);
      }
    }
    for (const [key, value] of Object.entries(item.output)) {
      const expectedExtension = {
        video: ".mp4",
        poster: ".jpg",
        captions: ".vtt",
        transcript: ".txt",
      }[key];
      const outputPath = resolveSafePath(mediaRoot, value, expectedExtension);
      if (!outputPath) {
        errors.push(`${item.id}: unsafe ${key} output`);
        continue;
      }
      if (outputs.has(value)) errors.push(`${item.id}: duplicate output ${value}`);
      outputs.add(value);
      if (validateOutputs && !clearanceOnly && !(await exists(outputPath))) {
        errors.push(`${item.id}: missing output ${value}`);
      }
    }
  }

  if (!isRecord(item.spec)) {
    errors.push(`${item.id}: output specification is incomplete`);
  } else {
    assertKeys(
      item.spec,
      [
        "width",
        "height",
        "videoCodec",
        "pixelFormat",
        "audioStreams",
        "audioCodec",
        "expectedDurationSeconds",
        "durationToleranceSeconds",
        "maxBytes",
      ],
      `${item.id} specification`,
    );
    if (
      item.spec.width !== 1280 ||
      item.spec.height !== 720 ||
      item.spec.videoCodec !== "h264" ||
      item.spec.pixelFormat !== "yuv420p" ||
      item.spec.audioStreams !== (item.hasAudio ? 1 : 0) ||
      (item.hasAudio && item.spec.audioCodec !== "aac")
    ) {
      errors.push(`${item.id}: output specification is incomplete`);
    }
    const sourceDuration = item.sourceClips.reduce((total, source) => {
      const start = parseTime(source?.in);
      const end = parseTime(source?.out);
      return Number.isFinite(start) && Number.isFinite(end) ? total + end - start : total;
    }, 0);
    const overlap =
      item.role === "hero"
        ? Math.max(0, item.sourceClips.length - 1) *
          Number(item.transition?.durationSeconds || 0)
        : 0;
    const recipeDuration = sourceDuration - overlap;
    if (
      !Number.isFinite(item.spec.expectedDurationSeconds) ||
      Math.abs(item.spec.expectedDurationSeconds - recipeDuration) > 0.01 ||
      !Number.isFinite(item.spec.durationToleranceSeconds) ||
      item.spec.durationToleranceSeconds < 0 ||
      item.spec.durationToleranceSeconds > 0.75 ||
      !Number.isFinite(item.posterOffsetSeconds) ||
      item.posterOffsetSeconds < 0 ||
      item.posterOffsetSeconds >= recipeDuration ||
      !Number.isInteger(item.spec.maxBytes) ||
      item.spec.maxBytes <= 0 ||
      item.spec.maxBytes > (item.role === "hero" ? 26_214_400 : 20_971_520)
    ) {
      errors.push(`${item.id}: output duration or size budget diverges from the recipe`);
    }
  }
  if (item.hasAudio) {
    if (!item.captionSource || !item.transcriptSource) {
      errors.push(`${item.id}: spoken media requires captions and transcript`);
    } else {
      await validateTextAssets(item);
    }
  } else if (
    item.captionReview !== "not-applicable" ||
    item.transcriptReview !== "not-applicable"
  ) {
    errors.push(`${item.id}: silent media reviews must be not-applicable`);
  }

  if (publish) {
    if (
      item.editorialReview !== "approved" ||
      !validApprovalReference(item.editorialReviewId) ||
      !meaningful(item.editorialApprovedBy) ||
      !isPastOrToday(item.editorialApprovedAt) ||
      !isSha256(item.videoHashSha256) ||
      !isSha256(item.posterHashSha256)
    ) {
      errors.push(`${item.id}: hash-bound editorial approval is required`);
    }
    if (
      item.hasAudio &&
      (item.captionReview !== "approved" ||
        item.transcriptReview !== "approved" ||
        !meaningful(item.captionApprovedBy) ||
        !isPastOrToday(item.captionApprovedAt) ||
        !meaningful(item.transcriptApprovedBy) ||
        !isPastOrToday(item.transcriptApprovedAt) ||
        !isSha256(item.captionHashSha256) ||
        !isSha256(item.transcriptHashSha256))
    ) {
      errors.push(`${item.id}: hash-bound caption and transcript approval is required`);
    }
  }
}

async function validateTextAssets(item) {
  const captionPath = await resolveTextSource(
    item.captionSource,
    ".vtt",
    `${item.id} caption source`,
  );
  const transcriptPath = await resolveTextSource(
    item.transcriptSource,
    ".txt",
    `${item.id} transcript source`,
  );
  if (!captionPath || !transcriptPath) return;
  const captions = await readFile(captionPath, "utf8").catch(() => "");
  const transcript = await readFile(transcriptPath, "utf8").catch(() => "");
  if (!captions.startsWith("WEBVTT")) errors.push(`${item.id}: captions are not WebVTT`);
  if (transcript.trim().length < 40) errors.push(`${item.id}: transcript is empty`);
  if (!isSha256(item.captionHashSha256)) {
    errors.push(`${item.id}: caption review record requires a SHA-256`);
  } else if ((await sha256(captionPath)) !== item.captionHashSha256) {
    errors.push(`${item.id}: caption hash does not match review record`);
  }
  if (!isSha256(item.transcriptHashSha256)) {
    errors.push(`${item.id}: transcript review record requires a SHA-256`);
  } else if ((await sha256(transcriptPath)) !== item.transcriptHashSha256) {
    errors.push(`${item.id}: transcript hash does not match review record`);
  }
  validateVttCues(item, captions);
}

function validateVttCues(item, captions) {
  const cuePattern =
    /(?<start>\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(?<end>\d{2}:\d{2}:\d{2}\.\d{3})/gu;
  const cues = [...captions.matchAll(cuePattern)].map(({ groups }) => ({
    start: parseTime(groups?.start),
    end: parseTime(groups?.end),
  }));
  if (!cues.length) errors.push(`${item.id}: captions contain no cues`);
  for (let index = 0; index < cues.length; index += 1) {
    const cue = cues[index];
    const prior = cues[index - 1];
    if (!cue || cue.start >= cue.end)
      errors.push(`${item.id}: invalid caption cue ${index + 1}`);
    if (prior && cue && cue.start < prior.end)
      errors.push(`${item.id}: overlapping caption cues`);
    if (
      cue &&
      cue.end > item.spec.expectedDurationSeconds + item.spec.durationToleranceSeconds
    ) {
      errors.push(`${item.id}: caption cue exceeds derivative duration`);
    }
  }
}

async function validateRenderedDerivative(item) {
  const videoPath = resolveSafePath(mediaRoot, item.output.video, ".mp4");
  const posterPath = resolveSafePath(mediaRoot, item.output.poster, ".jpg");
  if (!videoPath || !posterPath) {
    errors.push(`${item.id}: rendered output path is unsafe`);
    return;
  }
  const videoStats = await stat(videoPath).catch(() => null);
  if (!videoStats) {
    errors.push(`${item.id}: video is missing`);
    return;
  }
  if (videoStats.size > item.spec.maxBytes)
    errors.push(`${item.id}: video exceeds size budget`);
  const videoHash = await sha256(videoPath);
  const posterHash = await sha256(posterPath);
  if (publish) {
    if (!isSha256(item.videoHashSha256) || videoHash !== item.videoHashSha256) {
      errors.push(`${item.id}: video hash does not match editorial approval`);
    }
    if (!isSha256(item.posterHashSha256) || posterHash !== item.posterHashSha256) {
      errors.push(`${item.id}: poster hash does not match editorial approval`);
    }
  } else {
    if (isSha256(item.videoHashSha256) && videoHash !== item.videoHashSha256) {
      errors.push(`${item.id}: review video changed after editorial approval`);
    }
    if (isSha256(item.posterHashSha256) && posterHash !== item.posterHashSha256) {
      errors.push(`${item.id}: review poster changed after editorial approval`);
    }
  }
  const probe = probeJson(videoPath);
  if (!probe) {
    errors.push(`${item.id}: video does not pass ffprobe`);
    return;
  }
  if (!Array.isArray(probe.streams) || !isRecord(probe.format)) {
    errors.push(`${item.id}: ffprobe output is incomplete`);
    return;
  }
  const videoStreams = probe.streams.filter(({ codec_type: type }) => type === "video");
  const audioStreams = probe.streams.filter(({ codec_type: type }) => type === "audio");
  const video = videoStreams[0];
  if (videoStreams.length !== 1) errors.push(`${item.id}: expected one video stream`);
  if (!video || video.codec_name !== item.spec.videoCodec)
    errors.push(`${item.id}: wrong video codec`);
  if (!video || video.width !== item.spec.width || video.height !== item.spec.height) {
    errors.push(`${item.id}: wrong video dimensions`);
  }
  if (!video || video.pix_fmt !== item.spec.pixelFormat)
    errors.push(`${item.id}: wrong pixel format`);
  if (audioStreams.length !== item.spec.audioStreams)
    errors.push(`${item.id}: wrong audio stream count`);
  if (
    item.spec.audioStreams === 1 &&
    audioStreams[0]?.codec_name !== item.spec.audioCodec
  ) {
    errors.push(`${item.id}: wrong audio codec`);
  }
  const duration = Number.parseFloat(probe.format.duration);
  if (
    !Number.isFinite(duration) ||
    Math.abs(duration - item.spec.expectedDurationSeconds) >
      item.spec.durationToleranceSeconds
  ) {
    errors.push(`${item.id}: duration is outside tolerance`);
  }

  const poster = probeJson(posterPath);
  const posterVideo = Array.isArray(poster?.streams)
    ? poster.streams.find(({ codec_type: type }) => type === "video")
    : undefined;
  if (
    !posterVideo ||
    posterVideo.codec_name !== "mjpeg" ||
    posterVideo.width !== item.spec.width ||
    posterVideo.height !== item.spec.height
  ) {
    errors.push(`${item.id}: poster is missing or has wrong dimensions`);
  }

  if (item.hasAudio) {
    for (const [sourceKey, outputKey] of [
      ["captionSource", "captions"],
      ["transcriptSource", "transcript"],
    ]) {
      const approvedSourcePath = resolvedTextSources.get(item[sourceKey]);
      const sourceHash = approvedSourcePath ? await sha256(approvedSourcePath) : null;
      const outputPath = resolveSafePath(
        mediaRoot,
        item.output[outputKey],
        outputKey === "captions" ? ".vtt" : ".txt",
      );
      const outputHash = outputPath ? await sha256(outputPath) : null;
      if (sourceHash !== outputHash)
        errors.push(`${item.id}: rendered ${outputKey} changed after review`);
    }
  }

  const black = spawnSync(
    "ffmpeg",
    [
      "-v",
      "info",
      "-i",
      videoPath,
      "-vf",
      "blackdetect=d=2:pix_th=0.98",
      "-an",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  if (black.status !== 0) errors.push(`${item.id}: representative-frame check failed`);
  const blackDurations = [...black.stderr.matchAll(/black_duration:(\d+(?:\.\d+)?)/gu)].map(
    (match) => Number.parseFloat(match[1]),
  );
  if (blackDurations.some((value) => value > duration * 0.8)) {
    errors.push(`${item.id}: output is predominantly black`);
  }
}

async function validateContentBindings() {
  const server = await createServer({
    appType: "custom",
    configFile: false,
    logLevel: "error",
    optimizeDeps: { noDiscovery: true },
    server: { hmr: false, middlewareMode: true },
  });
  let content;
  try {
    ({ content } = await server.ssrLoadModule("/src/content.review.ts"));
  } catch (error) {
    errors.push(
      `Could not load typed site content: ${error instanceof Error ? error.message : String(error)}`,
    );
    return;
  } finally {
    await server.close();
  }

  const hero = derivatives.find((item) => item.role === "hero");
  if (!hero || content.heroMedia?.state !== "ready") {
    errors.push("Approved hero derivative is not active in typed site content");
  } else {
    compareBinding("hero video", content.heroMedia.videoSrc, `/media/${hero.output.video}`);
    compareBinding(
      "hero poster",
      content.heroMedia.posterSrc,
      `/media/${hero.output.poster}`,
    );
  }

  const storyDerivatives = new Map(
    derivatives.filter((item) => item.role === "story").map((item) => [item.id, item]),
  );
  for (const [id, derivative] of storyDerivatives) {
    const story = content.mediaStories?.find((item) => item.id === id);
    if (!story) {
      errors.push(`${id}: approved derivative has no typed story record`);
      continue;
    }
    if (
      story.publication !== "approved" ||
      story.rights !== "approved" ||
      story.transcriptReview !== "approved" ||
      story.seo?.noindex === true ||
      story.assets?.state !== "ready"
    ) {
      errors.push(`${id}: typed story is not approved and indexable with ready assets`);
      continue;
    }
    compareBinding(
      `${id} video`,
      story.assets.videoSrc,
      `/media/${derivative.output.video}`,
    );
    compareBinding(
      `${id} poster`,
      story.assets.posterSrc,
      `/media/${derivative.output.poster}`,
    );
    compareBinding(
      `${id} captions`,
      story.assets.captionsSrc,
      `/media/${derivative.output.captions}`,
    );
    compareBinding(
      `${id} transcript`,
      story.assets.transcriptSrc,
      `/media/${derivative.output.transcript}`,
    );
    const source = derivative.sourceClips[0];
    if (
      !source ||
      story.sourceClip !== source.clip ||
      story.sourceRange !== `${source.in}–${source.out}` ||
      story.durationSeconds !== derivative.spec.expectedDurationSeconds
    ) {
      errors.push(`${id}: typed story metadata diverges from the derivative recipe`);
    }
  }

  for (const story of content.mediaStories || []) {
    if (story.assets?.state === "ready" && !storyDerivatives.has(story.id)) {
      errors.push(`${story.id}: ready public story has no governed derivative`);
    }
  }
}

async function validateRenderReceipt() {
  const safeReceipt =
    isInside(projectRoot, receiptPath) && extname(receiptPath).toLowerCase() === ".json"
      ? receiptPath
      : null;
  if (!safeReceipt) {
    errors.push("Render receipt path is outside the project");
    return;
  }
  const canonicalReceipt = await realpath(safeReceipt).catch(() => null);
  if (!canonicalReceipt || !isInside(projectRoot, canonicalReceipt)) {
    errors.push("A project-contained render receipt is required for publication");
    return;
  }
  const receipt = await readFile(canonicalReceipt, "utf8")
    .then((value) => JSON.parse(value))
    .catch(() => null);
  if (!isRecord(receipt)) {
    errors.push("Render receipt is missing or invalid JSON");
    return;
  }
  assertKeys(
    receipt,
    [
      "schemaVersion",
      "renderedAt",
      "mode",
      "manifestSha256",
      "ffmpeg",
      "ffprobe",
      "sources",
      "outputs",
    ],
    "render receipt",
  );
  if (
    receipt.schemaVersion !== 1 ||
    receipt.mode !== "publish" ||
    !isSha256(receipt.manifestSha256) ||
    receipt.manifestSha256 !== (await sha256(derivativeManifestPath)) ||
    !validTimestamp(receipt.renderedAt) ||
    !meaningful(receipt.ffmpeg) ||
    !meaningful(receipt.ffprobe)
  ) {
    errors.push("Render receipt does not describe this approved publish render");
  }

  if (!Array.isArray(receipt.sources) || !Array.isArray(receipt.outputs)) {
    errors.push("Render receipt source and output lists are required");
    return;
  }

  const receiptSources = new Map();
  for (const source of receipt.sources) {
    if (!isRecord(source)) {
      errors.push("Render receipt source must be an object");
      continue;
    }
    assertKeys(source, ["clip", "durationSeconds", "bytes", "sha256"], "receipt source");
    if (receiptSources.has(source.clip))
      errors.push(`Duplicate receipt source: ${source.clip}`);
    receiptSources.set(source.clip, source);
    const clearance = clearanceByClip.get(source.clip);
    if (
      !sourceClips.has(source.clip) ||
      !clearance ||
      source.sha256 !== clearance.sourceSha256 ||
      !Number.isFinite(source.durationSeconds) ||
      source.durationSeconds <= 0 ||
      !Number.isInteger(source.bytes) ||
      source.bytes <= 0
    ) {
      errors.push(`${source.clip}: receipt source does not match approved clearance`);
    }
  }
  for (const clip of sourceClips) {
    if (!receiptSources.has(clip)) errors.push(`${clip}: missing from render receipt`);
  }

  const receiptOutputs = new Map();
  for (const output of receipt.outputs) {
    if (!isRecord(output)) {
      errors.push("Render receipt output must be an object");
      continue;
    }
    assertKeys(output, ["path", "bytes", "sha256"], "receipt output");
    const outputPath = resolveSafePath(mediaRoot, output.path);
    if (
      !outputPath ||
      !outputs.has(output.path) ||
      !isSha256(output.sha256) ||
      !Number.isInteger(output.bytes) ||
      output.bytes <= 0
    ) {
      errors.push(`${output.path}: undeclared or invalid receipt output`);
      continue;
    }
    if (receiptOutputs.has(output.path))
      errors.push(`Duplicate receipt output: ${output.path}`);
    receiptOutputs.set(output.path, output);
    const outputStats = await stat(outputPath).catch(() => null);
    if (
      !outputStats?.isFile() ||
      outputStats.size !== output.bytes ||
      (await sha256(outputPath)) !== output.sha256
    ) {
      errors.push(`${output.path}: current output does not match render receipt`);
    }
  }
  for (const output of outputs) {
    if (!receiptOutputs.has(output)) errors.push(`${output}: missing from render receipt`);
  }

  const receiptInsideMedia = isInside(mediaRoot, canonicalReceipt)
    ? relative(mediaRoot, canonicalReceipt).replaceAll("\\", "/")
    : null;
  const actualOutputs = (await walkMediaFiles(mediaRoot)).filter(
    (output) => output !== receiptInsideMedia,
  );
  for (const output of actualOutputs) {
    if (!outputs.has(output)) errors.push(`${output}: undeclared file in public media`);
  }
  if (actualOutputs.length !== outputs.size) {
    errors.push("Public media file set does not match the approved derivative manifest");
  }
}

function compareBinding(label, actual, expected) {
  if (actual !== expected) errors.push(`${label} is not wired to ${expected}`);
}

function probeJson(path) {
  const result = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_streams", "-show_format", "-of", "json", path],
    { encoding: "utf8" },
  );
  if (result.status !== 0) return null;
  try {
    return JSON.parse(result.stdout);
  } catch {
    return null;
  }
}

function assertKeys(value, allowed, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`${label}: expected an object`);
    return;
  }
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) errors.push(`${label}: unknown field ${key}`);
  }
}

function validRange(start, end) {
  const startSeconds = parseTime(start);
  const endSeconds = parseTime(end);
  return (
    Number.isFinite(startSeconds) &&
    Number.isFinite(endSeconds) &&
    endSeconds > startSeconds
  );
}

function parseTime(value) {
  if (typeof value !== "string") return Number.NaN;
  const match = /^(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?$/u.exec(value);
  if (!match) return Number.NaN;
  return (
    Number(match[1]) * 3600 +
    Number(match[2]) * 60 +
    Number(match[3]) +
    Number(match[4] || 0) / 1000
  );
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function isPastOrToday(value) {
  return isDate(value) && value <= today;
}

function isSafeRelativePath(value) {
  if (
    typeof value !== "string" ||
    !value ||
    value === "." ||
    value === ".." ||
    value.includes("\\") ||
    value.includes(":") ||
    isAbsolute(value)
  ) {
    return false;
  }
  const path = normalize(value).replaceAll("\\", "/");
  if (path.startsWith("/") || path.startsWith("../") || path.includes("/../")) {
    return false;
  }
  const reserved = new Set([
    "CON",
    "PRN",
    "AUX",
    "NUL",
    "COM1",
    "COM2",
    "COM3",
    "COM4",
    "COM5",
    "COM6",
    "COM7",
    "COM8",
    "COM9",
    "LPT1",
    "LPT2",
    "LPT3",
    "LPT4",
    "LPT5",
    "LPT6",
    "LPT7",
    "LPT8",
    "LPT9",
  ]);
  return path
    .split("/")
    .every(
      (part) =>
        part &&
        !/[<>"|?*]/u.test(part) &&
        ![...part].some((character) => character.codePointAt(0) <= 31) &&
        !reserved.has(part.split(".", 1)[0].toUpperCase()),
    );
}

function resolveSafePath(root, value, expectedExtension) {
  if (!isSafeRelativePath(value)) return null;
  if (expectedExtension && extname(value).toLowerCase() !== expectedExtension) return null;
  const path = resolve(root, value);
  return isInside(root, path) ? path : null;
}

function isInside(root, candidate) {
  const relation = relative(resolve(root), resolve(candidate));
  return Boolean(relation) && !relation.startsWith("..") && !isAbsolute(relation);
}

async function resolveTextSource(value, expectedExtension, label) {
  if (!isSafeRelativePath(value)) {
    errors.push(`${label} is not a safe repository-relative path`);
    return null;
  }
  const candidate = resolveSafePath(projectRoot, value, expectedExtension);
  if (!candidate || !isInside(transcriptRoot, candidate)) {
    errors.push(`${label} must stay under docs/media/transcripts`);
    return null;
  }
  const canonicalRoot = await realpath(transcriptRoot).catch(() => null);
  const canonical = await realpath(candidate).catch(() => null);
  if (!canonicalRoot || !canonical || !isInside(canonicalRoot, canonical)) {
    errors.push(`${label} is missing, linked, or outside the transcript directory`);
    return null;
  }
  const key = canonical.toLowerCase();
  if (textSources.has(key)) errors.push(`${label} duplicates another governed source`);
  textSources.add(key);
  resolvedTextSources.set(value, canonical);
  return canonical;
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isSha256(value) {
  return typeof value === "string" && /^[a-f0-9]{64}$/u.test(value);
}

function meaningful(value) {
  if (typeof value !== "string") return false;
  const text = value.trim();
  return (
    text.length >= 4 &&
    /[a-z]{2}/iu.test(text) &&
    !/^(?:xx|todo|tbd|n\/?a|unknown|pending)$/iu.test(text)
  );
}

function validApprovalReference(value) {
  if (typeof value !== "string" || value.length < 8 || /\s/u.test(value)) return false;
  if (/^https:\/\/[^/]+\/.+/iu.test(value)) return true;
  return /^(?:email|release|contract|event|consent|ticket|editorial):[a-z0-9._/-]{4,}$/iu.test(
    value,
  );
}

function validTimestamp(value) {
  if (typeof value !== "string") return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && timestamp <= Date.now() + 5 * 60 * 1000;
}

async function walkMediaFiles(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isSymbolicLink()) {
      errors.push(`${relative(root, path)}: symbolic links are forbidden in public media`);
      files.push(relative(root, path).replaceAll("\\", "/"));
    } else if (entry.isDirectory()) {
      files.push(...(await walkMediaFiles(path, root)));
    } else if (entry.isFile()) {
      files.push(relative(root, path).replaceAll("\\", "/"));
    }
  }
  return files;
}

async function sha256(path) {
  const bytes = await readFile(path).catch(() => null);
  return bytes ? createHash("sha256").update(bytes).digest("hex") : null;
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
