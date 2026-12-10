// Commit gate: UI/UX changes need a passing uimaxxxing page-sweep newer than the changed files.

export const SWEEP_DIR = ".gg/eyes/page-sweep";

const UI_PATTERNS: RegExp[] = [
  /^components\//,
  /^app\/.*\.(tsx|css)$/,
  /^messages\/.*\.json$/,
  /^data\/.*\.ts$/,
  /^public\/(images|fonts)\//,
  /^mdx-components\.tsx$/,
];

const NOT_UI: RegExp[] = [
  /(^|\/)__tests__\//,
  /\.test\.(ts|tsx)$/,
  /^app\/api\//,
];

export function isUiPath(path: string): boolean {
  const p = path.replace(/\\/g, "/");
  if (NOT_UI.some((re) => re.test(p))) return false;
  return UI_PATTERNS.some((re) => re.test(p));
}

type SweepSummary = {
  schema?: string;
  failures?: unknown[];
  gate?: { status?: string } | null;
};

export function sweepPassed(summary: unknown): boolean {
  if (!summary || typeof summary !== "object") return false;
  const s = summary as SweepSummary;
  return (
    s.schema === "page-sweep/v1" &&
    Array.isArray(s.failures) &&
    s.failures.length === 0 &&
    s.gate?.status === "passed"
  );
}

export type GateInput = {
  changed: { path: string; mtimeMs: number }[];
  sweeps: { file: string; mtimeMs: number; summary: unknown }[];
};

export function decide({ changed, sweeps }: GateInput): {
  ok: boolean;
  message: string;
} {
  const ui = changed.filter((f) => isUiPath(f.path));
  if (ui.length === 0) return { ok: true, message: "no UI files changed" };

  const newestChange = Math.max(...ui.map((f) => f.mtimeMs));
  const passing = sweeps
    .filter((s) => sweepPassed(s.summary))
    .sort((a, b) => b.mtimeMs - a.mtimeMs)[0];
  const list = ui.map((f) => `  - ${f.path}`).join("\n");

  if (!passing) {
    return {
      ok: false,
      message: `UI files changed but no passing page-sweep was found in ${SWEEP_DIR}/:\n${list}`,
    };
  }
  if (passing.mtimeMs < newestChange) {
    return {
      ok: false,
      message: `UI files changed after the last passing page-sweep (${passing.file}); sweep again:\n${list}`,
    };
  }
  return { ok: true, message: `page-sweep passed: ${passing.file}` };
}
