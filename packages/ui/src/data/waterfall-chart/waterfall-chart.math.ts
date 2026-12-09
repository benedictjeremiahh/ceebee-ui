export type WaterfallKind = 'delta' | 'total';
export type WaterfallBarKind = 'increase' | 'decrease' | 'total' | 'unknown';

export interface WaterfallStep {
  id: string;
  label: string;
  /** For 'delta': the signed change. For 'total': the running total stated at that point (drawn from zero). null = unknown. */
  value: number | null;
  kind?: WaterfallKind;
}

export interface WaterfallBar {
  id: string;
  label: string;
  kind: WaterfallBarKind;
  /** Where the bar starts and ends on the value axis; null when the step is unknown. */
  from: number | null;
  to: number | null;
  /** The step's own reading: the change for a delta, the stated total for a total. */
  value: number | null;
  /** The running total after this step; null while it cannot be known. */
  running: number | null;
}

/** One column split into the pieces a stacked bar series can draw on either side of zero. */
export interface WaterfallSegments {
  base: number;
  up: number;
  down: number;
}

function known(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Turns steps into bars. The running total starts at zero; a delta moves it, a total is drawn from
 * zero and resets it. An unknown delta makes its bar, and every later delta, unknown until the next
 * known total, because an unknown is never the same as zero.
 */
export function waterfallBars(steps: readonly WaterfallStep[]): WaterfallBar[] {
  let running: number | null = 0;
  return steps.map((step) => {
    const value = known(step.value) ? step.value : null;
    const base = { id: step.id, label: step.label, value };
    if (step.kind === 'total') {
      if (value === null) {
        running = null;
        return { ...base, kind: 'unknown', from: null, to: null, running: null };
      }
      running = value;
      return { ...base, kind: 'total', from: 0, to: value, running: value };
    }
    if (value === null || running === null) {
      running = null;
      return { ...base, kind: 'unknown', from: null, to: null, running: null };
    }
    const from: number = running;
    running = from + value;
    return { ...base, kind: value < 0 ? 'decrease' : 'increase', from, to: running, running };
  });
}

/**
 * Splits a bar into the invisible base and the visible parts above and below zero. Stacked bars add
 * positive values upward and negative values downward separately, so a bar that crosses zero needs
 * both a positive and a negative piece and no base.
 */
export function waterfallSegments(bar: WaterfallBar): WaterfallSegments | null {
  if (bar.from === null || bar.to === null) return null;
  const low = Math.min(bar.from, bar.to);
  const high = Math.max(bar.from, bar.to);
  if (low >= 0) return { base: low, up: high - low, down: 0 };
  if (high <= 0) return { base: high, up: 0, down: low - high };
  return { base: 0, up: high, down: low };
}
