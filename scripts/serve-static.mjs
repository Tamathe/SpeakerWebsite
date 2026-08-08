import { createReadStream } from "node:fs";
import { access, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, join, relative, resolve } from "node:path";

const root = resolve(argument("--dir") || "dist-review");
const port = Number.parseInt(argument("--port") || "4173", 10);
await access(root);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".vtt": "text/vtt; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", "http://127.0.0.1");
    const pathname = decodeURIComponent(url.pathname);
    const candidate = resolveRequestedPath(pathname);
    const file = await existingFile(candidate);
    if (!file) {
      const notFound = join(root, "404.html");
      response.writeHead(404, headersFor(notFound));
      if (request.method === "HEAD") return response.end();
      return createReadStream(notFound).pipe(response);
    }

    response.writeHead(200, headersFor(file));
    if (request.method === "HEAD") return response.end();
    return createReadStream(file).pipe(response);
  } catch (error) {
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    response.end(error instanceof Error ? error.message : "Static server error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Review server: http://127.0.0.1:${port}/ (${root})`);
});

function resolveRequestedPath(pathname) {
  const requested = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
  const path = resolve(root, `.${requested}`);
  const relation = relative(root, path);
  if (relation.startsWith("..") || isAbsolute(relation)) throw new Error("Unsafe path");
  return path;
}

async function existingFile(path) {
  try {
    return (await stat(path)).isFile() ? path : null;
  } catch {
    return null;
  }
}

function headersFor(path) {
  const extension = extname(path).toLowerCase();
  return {
    "content-type": mimeTypes[extension] || "application/octet-stream",
    "cache-control": extension === ".html" ? "no-cache" : "public, max-age=3600",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
  };
}

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
