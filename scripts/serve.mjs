// Serves the static export locally, as a plain file host would.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const out = path.resolve("out");
const port = Number(process.env.PORT ?? 3000);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

export const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  let file = path.join(out, decodeURIComponent(pathname));
  if (file !== out && !file.startsWith(out + path.sep)) return res.writeHead(403).end();
  if (pathname.endsWith("/")) file = path.join(file, "index.html");
  const found = await stat(file).then((s) => s.isFile(), () => false);
  if (!found) return res.writeHead(404).end("Not found");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});

server.listen(port, () => console.log(`http://localhost:${port}`));
