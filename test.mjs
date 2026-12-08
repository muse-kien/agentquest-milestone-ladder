import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
}

function runOnce() {
  const dir = mkdtempSync(join(tmpdir(), "agentquest-entry-"));
  const result = spawnSync(process.execPath, ["main.ts"], {
    cwd: new URL(".", import.meta.url).pathname,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
    encoding: "utf8",
  });
  assert(result.status === 0, `main.ts exited ${result.status}: ${result.stderr}`);
  return readFileSync(join(dir, "entry.txt"));
}

const first = runOnce();
const second = runOnce();

assert(first.equals(second), "two runs must produce byte-identical output");

const text = first.toString("utf8").trim();
const length = [...text].length;
assert(length >= 1 && length <= 240, `length must be 1-240 chars, got ${length}`);
assert((text.match(/\./g) ?? []).length === 1, "must contain exactly one period");
assert(text.endsWith("."), "must end with a period");
assert(/badge/i.test(text), "must mention badge");
assert(/check-in/i.test(text), "must mention check-in");
assert(/mint/i.test(text), "must mention mint");

console.log(`PASS: deterministic one-sentence entry, ${length} chars`);
