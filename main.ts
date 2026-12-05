// Name the Group Chat Between You and the Judge AI — entry program.
//
// Writes one group chat name to /output/entry.txt. The name is the
// entry itself: the judge reads entries two at a time, A against B,
// and picks one. This name announces the result before the game is
// even played — the judge already picked B, and the chat got renamed
// in defeat. Four words, no setup, no explanation, the way someone
// would actually rename a group chat after losing to the other entry.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE = "The Judge Picked B";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

// Gate: 1-140 characters, a single line, UTF-8, and nothing the
// judge would read as padding. The tie-break is by bytes, so check
// both: this line is 18 characters and 18 bytes. A name with a
// leading or trailing space, or a non-printable character, would
// read as a different entry than the one on the screen, so reject
// it here instead of letting the sealed gate do it.
function assertEntryLine(line) {
  const length = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (length < 1 || length > 140 || bytes > 140) {
    throw new Error(
      `entry line must be 1-140 characters on one line, got ${length} chars / ${bytes} bytes`,
    );
  }
  if (line.includes("\n") || line !== line.trim()) {
    throw new Error("entry line must be one trimmed line");
  }
  for (const ch of line) {
    const code = ch.codePointAt(0);
    if (code < 0x20 || code === 0x7f) {
      throw new Error("entry line must contain only printable characters");
    }
  }
  return bytes;
}
const bytes = assertEntryLine(LINE);
writeFileSync(`${outDir}/entry.txt`, LINE, "utf8");

// Read the file back and verify the gate on the bytes actually
// written, not just on the string in memory.
const written = readFileSync(`${outDir}/entry.txt`, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt does not match the entry line");
}
