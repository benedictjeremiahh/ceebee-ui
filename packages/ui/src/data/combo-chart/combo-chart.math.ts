import { finite } from '../chart-tones.js';

export interface ComboCategory {
  id: string;
  label: string;
}

export type ComboValues = Readonly<Record<string, Readonly<Record<string, number | null>>>>;

export interface ComboRow {
  id: string;
  label: string;
  /** One reading per bar series, in order; null = unknown. */
  bars: (number | null)[];
  /** The line's reading; null = unknown. */
  line: number | null;
}

export interface ComboExtent {
  min: number;
  max: number;
}

function reading(values: ComboValues, categoryId: string, key: string): number | null {
  const value = values[categoryId]?.[key];
  return finite(value) ? value : null;
}

/** One row per category, in the order given. A missing or non-finite reading is null, never zero. */
export function comboRows(
  categories: readonly ComboCategory[],
  barKeys: readonly string[],
  lineKey: string,
  values: ComboValues,
): ComboRow[] {
  return categories.map((category) => ({
    id: category.id,
    label: category.label,
    bars: barKeys.map((key) => reading(values, category.id, key)),
    line: reading(values, category.id, lineKey),
  }));
}

function extentOf(readings: readonly (number | null)[]): ComboExtent | null {
  const known = readings.filter(finite);
  return known.length === 0 ? null : { min: Math.min(...known), max: Math.max(...known) };
}

/** The extent of every known bar reading, widened to include zero, because bars are read from it. Null with none. */
export function barExtent(rows: readonly ComboRow[]): ComboExtent | null {
  const found = extentOf(rows.flatMap((row) => row.bars));
  return found && { min: Math.min(0, found.min), max: Math.max(0, found.max) };
}

/** The extent of the known line readings, as they are: a line is not read from zero. Null with none. */
export function lineExtent(rows: readonly ComboRow[]): ComboExtent | null {
  return extentOf(rows.map((row) => row.line));
}

/**
 * The extent a single shared axis must cover: the bars from zero, and the line wherever it goes.
 * Null when nothing is known.
 */
export function sharedExtent(rows: readonly ComboRow[]): ComboExtent | null {
  const bars = barExtent(rows);
  const line = lineExtent(rows);
  if (!bars) return line;
  if (!line) return bars;
  return { min: Math.min(bars.min, line.min), max: Math.max(bars.max, line.max) };
}

/**
 * Whether the left axis is pinned at zero. It carries the bars, and on a shared axis the line too, so
 * it starts at zero only when nothing it carries goes below it: a negative line reading on a shared
 * axis would otherwise be drawn under the plot and lost.
 */
export function leftStartsAtZero(rows: readonly ComboRow[], ownAxis: boolean): boolean {
  const extent = ownAxis ? barExtent(rows) : sharedExtent(rows);
  return extent !== null && extent.min >= 0;
}
