import { finite } from '../chart-tones.js';

export interface StackedCategory {
  id: string;
  label: string;
}

export type StackedValues = Readonly<Record<string, Readonly<Record<string, number | null>>>>;

export interface StackedRow {
  id: string;
  label: string;
  /** One reading per series, in order, exactly as given; null = unknown. Negative readings stay here. */
  readings: (number | null)[];
  /** The parts that are drawn: known, non-negative readings. Unknown and negative parts draw nothing. */
  drawn: (number | null)[];
  /** The sum of every known reading, negative ones included. Partial when `unknown` is true. */
  total: number;
  /** True when any part is unknown, so `total` is only the known parts. */
  unknown: boolean;
  /** True when any part is negative; the stack then omits it and the table carries it. */
  negative: boolean;
  /** The height of the drawn stack: the sum of the drawn parts. */
  stack: number;
}

/** One row per category, in the order given. Missing or non-finite readings are unknown, never zero. */
export function stackedRows(
  categories: readonly StackedCategory[],
  seriesKeys: readonly string[],
  values: StackedValues,
): StackedRow[] {
  return categories.map((category) => {
    const readings = seriesKeys.map((key) => {
      const value = values[category.id]?.[key];
      return finite(value) ? value : null;
    });
    const drawn = readings.map((value) => (value !== null && value >= 0 ? value : null));
    const known = readings.filter(finite);
    return {
      id: category.id,
      label: category.label,
      readings,
      drawn,
      total: known.reduce((sum, value) => sum + value, 0),
      unknown: readings.some((value) => value === null),
      negative: known.some((value) => value < 0),
      stack: drawn.reduce<number>((sum, value) => sum + (value ?? 0), 0),
    };
  });
}

/** Whether any category carries a negative part, which is what the visible note is for. */
export function hasNegative(rows: readonly StackedRow[]): boolean {
  return rows.some((row) => row.negative);
}

/**
 * What to print at the end of a stack, or null for nothing. A total is stated only when it is the
 * whole truth and the picture agrees with it: no unknown part and no negative part left out.
 */
export function stackEndLabel(row: StackedRow): { kind: 'total'; value: number } | { kind: 'unknown' } | null {
  if (row.unknown) return { kind: 'unknown' };
  if (row.negative) return null;
  return { kind: 'total', value: row.total };
}
