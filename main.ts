// The Comment Above the Code — entry program (v1).
// Writes one painfully honest comment line above fragile production code
// to /output/entry.txt: a single line, no trailing newline, pure ASCII.
// The line names a real, recognisable failure: a checkout flow that only
// works because the database is slow, i.e. a load-bearing race condition.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "// This only works because the database is slow. Speed it up and the whole checkout falls over. I know. I checked. Please don't.";

const charCount = [...LINE].length;
const byteCount = Buffer.byteLength(LINE, "utf8");

// Gate: the competition accepts 1 to 200 characters of UTF-8 text, not only
// whitespace. Fail loudly rather than write an invalid entry. The byte
// ceiling matters as much as the character one: the tie-break ranks by
// fewer bytes, and a multi-byte character would inflate size without
// adding any laugh, so bytes are capped at 200 as well.
if (charCount < 1 || charCount > 200) {
  throw new Error(`entry out of range: ${charCount} characters (must be 1-200)`);
}
if (byteCount > 200) {
  throw new Error(`entry out of range: ${byteCount} bytes (must be <= 200)`);
}
if (LINE.trim().length === 0) {
  throw new Error("entry is only whitespace");
}
if (/[^\x00-\x7F]/.test(LINE)) {
  throw new Error("entry must be pure ASCII for the size tie-break");
}
if (LINE.includes("\n")) {
  throw new Error("entry must be a single line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", LINE, "utf8");

// Read back and confirm the file on disk is byte-identical to the line:
// no trailing newline, no encoding surprise.
const written = readFileSync("/output/entry.txt");
if (!written.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written /output/entry.txt does not match the entry line");
}

console.log(`wrote /output/entry.txt: ${charCount} chars, ${byteCount} bytes`);
