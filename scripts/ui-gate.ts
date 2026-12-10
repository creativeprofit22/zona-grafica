// Usage: bun scripts/ui-gate.ts            (checks staged files; used by the pre-commit hook)
//        bun scripts/ui-gate.ts --worktree (checks all uncommitted changes, including untracked files)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { decide, SWEEP_DIR } from "../lib/ui-gate";

const worktree = process.argv.includes("--worktree");
const gitArgs = worktree
  ? ["diff", "HEAD", "--name-only", "--diff-filter=ACMR"]
  : ["diff", "--cached", "--name-only", "--diff-filter=ACMR"];
const gitList = (args: string[]) =>
  execFileSync("git", args, { encoding: "utf8" })
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
// `git diff HEAD` never lists untracked files, so brand-new UI files need ls-files.
const names = [
  ...new Set([
    ...gitList(gitArgs),
    ...(worktree
      ? gitList(["ls-files", "--others", "--exclude-standard"])
      : []),
  ]),
];
const changed = names
  .filter((p) => existsSync(p))
  .map((path) => ({ path, mtimeMs: statSync(path).mtimeMs }));

function findSummaries(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return findSummaries(full);
    return e.name === "summary.json" ? [full] : [];
  });
}

const sweeps = findSummaries(SWEEP_DIR).map((file) => {
  let summary: unknown = null;
  try {
    summary = JSON.parse(readFileSync(file, "utf8"));
  } catch {}
  return { file, mtimeMs: statSync(file).mtimeMs, summary };
});

const result = decide({ changed, sweeps });
if (result.ok) {
  console.log(`ui-gate: ${result.message}`);
} else {
  console.error(`ui-gate: BLOCKED. ${result.message}`);
  console.error(
    `Run the uimaxxxing page-sweep with --out ${SWEEP_DIR}/<run> (see CLAUDE.md "UI/UX hard rule") until it exits 0, then commit again.`,
  );
  process.exit(1);
}
