import { describe, expect, it } from 'vitest';
import { hasNegative, stackedRows, stackEndLabel } from './stacked-bar-chart.math.js';

const categories = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }];
const values = {
  a: { x: 3, y: 2 },
  b: { x: 5, y: null },
  c: { x: 4, y: -1 },
};
const rows = stackedRows(categories, ['x', 'y'], values);

describe('stackedRows', () => {
  it('totals the known parts and keeps category order', () => {
    expect(rows.map((row) => row.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(rows[0]).toMatchObject({ total: 5, stack: 5, unknown: false, negative: false });
  });

  it('flags a category with an unknown part and sums only the known ones', () => {
    expect(rows[1]).toMatchObject({ readings: [5, null], drawn: [5, null], total: 5, unknown: true });
  });

  it('refuses to stack a negative part but keeps it in the readings and the total', () => {
    expect(rows[2]).toMatchObject({ readings: [4, -1], drawn: [4, null], total: 3, stack: 4, negative: true });
  });

  it('treats a category with no entry as entirely unknown with a zero known total', () => {
    expect(rows[3]).toMatchObject({ readings: [null, null], unknown: true, total: 0, stack: 0 });
  });

  it('treats non-finite readings as unknown', () => {
    expect(stackedRows(categories, ['x'], { a: { x: Number.NaN } })[0]?.readings).toEqual([null]);
  });

  it('keeps a zero part as zero, not unknown', () => {
    const [row] = stackedRows(categories, ['x'], { a: { x: 0 } });
    expect(row).toMatchObject({ readings: [0], unknown: false, total: 0 });
  });
});

describe('hasNegative', () => {
  it('is true when any category has a negative part', () => {
    expect(hasNegative(rows)).toBe(true);
    expect(hasNegative(rows.slice(0, 2))).toBe(false);
  });
});

describe('stackEndLabel', () => {
  it('states a total only when it is the whole truth', () => {
    expect(stackEndLabel(rows[0]!)).toEqual({ kind: 'total', value: 5 });
    expect(stackEndLabel(rows[1]!)).toEqual({ kind: 'unknown' });
    expect(stackEndLabel(rows[2]!)).toBeNull();
  });
});
