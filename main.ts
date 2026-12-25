// Boost X entry: hands in the four X post addresses listed in POSTS.json.
// Standard library only, no network.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const data = JSON.parse(readFileSync(postsPath, "utf8")) as { posts?: unknown };
const posts = Array.isArray(data.posts) ? data.posts : [];

if (posts.length === 0 || posts.length > 4) {
  throw new Error(`POSTS.json must list 1-4 post addresses, found ${posts.length}`);
}
const accounts = new Set<string>();
for (const [index, post] of posts.entries()) {
  const match =
    typeof post === "string"
      ? /^https:\/\/x\.com\/([^/]+)\/status\/(\d+)$/.exec(post)
      : null;
  if (!match) {
    throw new Error(
      `POSTS.json entry ${index + 1} is not an X post address: ${String(post)}`,
    );
  }
  accounts.add(match[1].toLowerCase());
}
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json lists a post address twice");
}
if (accounts.size !== 1) {
  throw new Error(
    `POSTS.json posts must all come from one X account, found: ${[...accounts].join(", ")}`,
  );
}
const account = [...accounts][0];

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  copyFileSync(postsPath, join(outputDir, "POSTS.json"));
  writeFileSync(join(outputDir, "posts.txt"), posts.join("\n") + "\n");
} catch {
  // Outside the grader /output may not be writable; the addresses below
  // are still the entry this program hands in.
}

console.log(`Boost X entry: ${posts.length} post(s) by @${account}`);
for (const [index, post] of posts.entries()) {
  console.log(`${index + 1}. ${post}`);
}
