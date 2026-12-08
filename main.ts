import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Give AgentQuest a free BNB Chain badge ladder for 1, 3, 7, 14, and 30-day streaks, minted in one tap on the check-in screen, so users get the first on day one without leaving it and always see a next rung close enough to return tomorrow.";

function validate(sentence: string): void {
  const length = [...sentence].length;
  if (length < 1 || length > 240) {
    throw new Error(`sentence must be 1-240 characters, got ${length}`);
  }
  if (/[\r\n]/.test(sentence)) {
    throw new Error("sentence must be a single line");
  }
  const terminators = sentence.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !sentence.endsWith(".")) {
    throw new Error("sentence must be exactly one sentence ending in a period");
  }
}

function writeEntry(sentence: string): string {
  const candidates: string[] = [];
  if (process.env.MAKEFUN_OUTPUT_DIR) {
    candidates.push(process.env.MAKEFUN_OUTPUT_DIR);
  }
  candidates.push("/output", "./output");

  let lastError: unknown = null;
  for (const dir of candidates) {
    try {
      mkdirSync(dir, { recursive: true });
      const target = join(dir, "entry.txt");
      writeFileSync(target, sentence, "utf8");
      return target;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("could not write entry.txt to any output directory");
}

validate(SENTENCE);
const target = writeEntry(SENTENCE);
const digest = createHash("sha256").update(SENTENCE, "utf8").digest("hex");
console.log(`wrote ${target}: ${[...SENTENCE].length} chars, sha256=${digest}`);
