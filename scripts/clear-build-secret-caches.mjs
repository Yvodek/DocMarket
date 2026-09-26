import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Remove only disposable Turbopack caches, including those restored by Netlify.
const root = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
for (const relative of [
  ".next/cache/turbopack",
  ".next/dev/cache/turbopack",
  ".netlify/.next/cache/turbopack",
  ".netlify/.next/dev/cache/turbopack",
]) {
  const target = path.resolve(root, relative);
  if (!fs.existsSync(target)) continue;
  const actual = fs.realpathSync(target);
  if (actual !== target || !actual.startsWith(root + path.sep)) {
    throw new Error("Refusing to remove a cache redirected outside its expected path.");
  }
  fs.rmSync(actual, { recursive: true, force: true });
  console.log("Removed disposable cache: " + relative);
}
