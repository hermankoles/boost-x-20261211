// Boost X entry program, round of 2026-12-11 (Node 22, stdlib only).
// Copies POSTS.json from the repository root into the output directory
// and checks the copy is identical byte for byte, then exits 0.
// The scored entry is the four X posts POSTS.json names: each replies
// directly to a different @makefunai pool post, in its own words, with
// make.fun / @makefunai and one play code; the same account liked each
// target. Nothing written here is scored — the house reads POSTS.json
// from the repo and engagement from X.
//
// Local run (grader-style, with stand-ins for /bot and /output):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POSTS.json');
const TARGET = join(OUTPUT_DIR, 'POSTS.json');

mkdirSync(OUTPUT_DIR, { recursive: true });

try {
  copyFileSync(SOURCE, TARGET);
} catch (err) {
  console.error(`Could not copy POSTS.json from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// The copy must match the source exactly; anything else hands in a
// different list than the repository holds, so fail instead.
const sourceBytes = readFileSync(SOURCE);
if (!sourceBytes.equals(readFileSync(TARGET))) {
  console.error('POSTS.json copy differs from the source; refusing to finish.');
  process.exit(1);
}

// Sanity-check the list: 1–4 addresses, each x.com/<handle>/status/<id>,
// all from one account. Catch a malformed list here, not at the house.
const POST_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/\d+$/;
let posts: unknown;
try {
  posts = (JSON.parse(sourceBytes.toString('utf8')) as { posts?: unknown }).posts;
} catch {
  console.error('POSTS.json is not valid JSON.');
  process.exit(1);
}
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must name between 1 and 4 posts.');
  process.exit(1);
}
const handles = new Set<string>();
for (const post of posts) {
  const match = typeof post === 'string' ? POST_URL.exec(post) : null;
  if (!match) {
    console.error(`Not an X post address: ${String(post)}`);
    process.exit(1);
  }
  handles.add(match[1].toLowerCase());
}
if (handles.size !== 1) {
  console.error('POSTS.json posts must all come from one X account.');
  process.exit(1);
}

console.log(`POSTS.json handed in: ${posts.length} post(s) from @${[...handles][0]}.`);
