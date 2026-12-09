import { describe, expect, it } from 'vitest';
import { barExtent, comboRows, leftStartsAtZero, lineExtent, sharedExtent } from './combo-chart.math.js';

const categories = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }];
const values = {
  a: { sales: 10, cost: 4, margin: 0.6 },
  b: { sales: null, cost: 5, margin: null },
  // c has no entry at all
};

describe('comboRows', () => {
  it('keeps category order and reads series by key', () => {
    const rows = comboRows(categories, ['sales', 'cost'], 'margin', values);
    expect(rows.map((row) => row.id)).toEqual(['a', 'b', 'c']);
    expect(rows[0]).toMatchObject({ bars: [10, 4], line: 0.6 });
  });

  it('keeps null and missing readings unknown, never zero', () => {
    const rows = comboRows(categories, ['sales', 'cost'], 'margin', values);
    expect(rows[1]).toMatchObject({ bars: [null, 5], line: null });
    expect(rows[2]).toMatchObject({ bars: [null, null], line: null });
  });

  it('treats a non-finite reading as unknown', () => {
    const rows = comboRows(categories, ['sales'], 'margin', { a: { sales: Number.NaN, margin: Number.POSITIVE_INFINITY } });
    expect(rows[0]).toMatchObject({ bars: [null], line: null });
  });
});

describe('extents', () => {
  const rows = comboRows(categories, ['sales', 'cost'], 'margin', values);

  it('includes zero in the bar extent', () => {
    expect(barExtent(rows)).toEqual({ min: 0, max: 10 });
    expect(barExtent(comboRows(categories, ['x'], 'y', { a: { x: -5 } }))).toEqual({ min: -5, max: 0 });
  });

  it('reads the line extent as it is', () => {
    expect(lineExtent(rows)).toEqual({ min: 0.6, max: 0.6 });
  });

  it('covers both for a shared axis', () => {
    expect(sharedExtent(comboRows(categories, ['sales'], 'margin', { a: { sales: 10, margin: 40 } }))).toEqual({ min: 0, max: 40 });
  });

  it('is null when nothing is known', () => {
    const none = comboRows(categories, ['sales'], 'margin', {});
    expect(barExtent(none)).toBeNull();
    expect(lineExtent(none)).toBeNull();
    expect(sharedExtent(none)).toBeNull();
  });

  it('falls back to whichever half is known', () => {
    expect(sharedExtent(comboRows(categories, ['sales'], 'margin', { a: { margin: 3 } }))).toEqual({ min: 3, max: 3 });
    expect(sharedExtent(comboRows(categories, ['sales'], 'margin', { a: { sales: 3 } }))).toEqual({ min: 0, max: 3 });
  });
});

describe('leftStartsAtZero', () => {
  // Positive bars with a line that dips below zero: in, out, and the net between them.
  const rows = comboRows(categories, ['sales'], 'margin', { a: { sales: 5, margin: -2 }, b: { sales: 4, margin: 3 } });

  it('lets a negative line lower a shared axis, so its points stay on the plot', () => {
    expect(leftStartsAtZero(rows, false)).toBe(false);
  });

  it('keeps the bar axis at zero when the line has its own axis', () => {
    expect(leftStartsAtZero(rows, true)).toBe(true);
  });
});
