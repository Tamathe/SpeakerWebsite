const value = process.env.SITE_ORIGIN;
if (!value) throw new Error("SITE_ORIGIN is required for a public build.");
const origin = new URL(value);
if (
  origin.protocol !== "https:" ||
  ["localhost", "127.0.0.1", "0.0.0.0"].includes(origin.hostname)
) {
  throw new Error("SITE_ORIGIN must be a non-local HTTPS origin for a public build.");
}
if (process.env.CONFIRM_PUBLIC_RELEASE !== "true") {
  throw new Error(
    "Set CONFIRM_PUBLIC_RELEASE=true only after completing the release checklist.",
  );
}
console.log(`Public-build preflight accepted ${origin.origin}.`);
