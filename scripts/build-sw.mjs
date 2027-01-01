// Writes out/sw.js, a service worker that stores every exported file so the app works offline.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const out = path.resolve("out");
const files = (await readdir(out, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => path.relative(out, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
  .filter((file) => file !== "sw.js" && !file.startsWith("404") && !file.startsWith("_not-found"))
  .sort();

const hash = createHash("sha256");
for (const file of files) hash.update(file).update(await readFile(path.join(out, file)));

// Store pages by folder (/match/): hosts may redirect /match/index.html, and a stored
// redirect can't answer a page load.
const urls = files.map((file) => encodeURI(`/${file.replace(/(^|\/)index\.html$/, "$1")}`));

await writeFile(
  path.join(out, "sw.js"),
  `const CACHE = "scorekeeper-${hash.digest("hex").slice(0, 12)}";
const URLS = ${JSON.stringify(urls)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(URLS.map((url) => new Request(url, { cache: "reload" }))),
    ),
  );
});

// A new version waits until the app is fully closed, so files from two versions never mix.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("scorekeeper-") && key !== CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Query strings (/match/?id=…) never change which file is served.
  let path = url.pathname;
  if (request.mode === "navigate" && !path.endsWith("/")) path += "/";
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(path, { ignoreVary: true }))
      .then((hit) => hit ?? fetch(request)),
  );
});
`,
);
console.log(`Service worker stores ${urls.length} files for offline use.`);
