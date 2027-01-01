// On Windows, Next.js 16.5 exports page segments as __next.new/__PAGE__.txt, but its router
// requests __next.new.__PAGE__.txt. The 404s leave pages blank after tapping a link.
// Linux builds (Vercel) already have the right names, so this finds nothing to do there.
import { readdir, rename, rm } from "node:fs/promises";
import path from "node:path";

const out = path.resolve("out");
const entries = await readdir(out, { recursive: true, withFileTypes: true });
const folders = entries
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("__next."))
  .map((entry) => path.join(entry.parentPath, entry.name));

for (const folder of folders) {
  for (const file of await readdir(folder, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const from = path.join(file.parentPath, file.name);
    await rename(from, `${folder}.${path.relative(folder, from).split(path.sep).join(".")}`);
  }
  await rm(folder, { recursive: true });
}
