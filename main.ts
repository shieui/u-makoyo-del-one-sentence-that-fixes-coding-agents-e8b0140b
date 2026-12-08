import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One system-prompt line for AI coding agents, written fresh for this entry.
// It targets the hallucinated-API failure mode: an agent must check a call
// against the installed library before writing it, and state what it could
// not confirm instead of inventing the call. It closes the verification loop
// the agent would otherwise skip: check, then write, then say what is
// unverified.
const LINE =
  "Before you call any function, check it exists in the installed library's real docs or source; if you cannot confirm it, do not write the call - write what you could not verify instead.";

// RULES.txt gate: /output/entry.txt must be 1-200 characters, one sentence.
const MAX_CHARS = 200;

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outputDir, "entry.txt");

if (LINE.trim().length === 0) {
  throw new Error("entry line is empty");
}
if (LINE.length > MAX_CHARS) {
  throw new Error(
    `entry line is ${LINE.length} characters, over the ${MAX_CHARS}-character cap`,
  );
}
if (/[\r\n]/.test(LINE)) {
  throw new Error("entry line must be a single line");
}
if (!LINE.endsWith(".") || (LINE.match(/\./g) ?? []).length !== 1) {
  throw new Error("entry must be exactly one sentence ending in a period");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outPath, LINE, "utf8");

const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error(
    "verification failed: entry.txt does not match the line byte-for-byte",
  );
}
console.log(`wrote ${LINE.length}-character entry to ${outPath}`);
