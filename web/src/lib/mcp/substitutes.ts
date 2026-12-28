/**
 * The one rule for a substitute face (owner decision G3): it counts only when the file's per-script choice is the one
 * that was measured, with its metrics recorded. Shared by the MCP tools and the brief. Imports nothing.
 */
type Data = Record<string, unknown>;
const map = (value: unknown): Data => (value && typeof value === "object" && !Array.isArray(value) ? (value as Data) : {});

export const SUBSTITUTE_LABEL = "substitute — not the brand face";

/** Does this measurement record support the substitute the file names? */
export function isMeasuredSubstitute(named: unknown, supplied: unknown): boolean {
  const record = map(supplied);
  const metrics = map(record.metrics);
  const delta = map(metrics.delta);
  return record.family === map(named).family && typeof metrics.xHeightRatio === "number" && typeof metrics.avgAdvance === "number"
    && !!metrics.weightRange && !!metrics.classification && !!(delta.page || delta.record);
}
