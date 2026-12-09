import { describe, expect, it } from 'vitest';
import { waterfallBars, waterfallSegments, type WaterfallStep } from './waterfall-chart.math.js';

const step = (id: string, value: number | null, kind?: 'delta' | 'total'): WaterfallStep =>
  ({ id, label: id, value, kind });

describe('waterfallBars', () => {
  it('returns nothing for no steps', () => {
    expect(waterfallBars([])).toEqual([]);
  });

  it('walks a running total from zero through increases and decreases', () => {
    const bars = waterfallBars([step('a', 100), step('b', -40), step('c', 15)]);
    expect(bars.map((bar) => [bar.kind, bar.from, bar.to, bar.running])).toEqual([
      ['increase', 0, 100, 100],
      ['decrease', 100, 60, 60],
      ['increase', 60, 75, 75],
    ]);
  });

  it('draws a total from zero and resets the running total to it', () => {
    const bars = waterfallBars([step('a', 100), step('t', 90, 'total'), step('b', -10)]);
    expect(bars[1]).toMatchObject({ kind: 'total', from: 0, to: 90, running: 90 });
    expect(bars[2]).toMatchObject({ kind: 'decrease', from: 90, to: 80 });
  });

  it('keeps every delta unknown after an unknown one, until the next known total', () => {
    const bars = waterfallBars([step('a', 10), step('b', null), step('c', 5), step('t', 50, 'total'), step('d', 5)]);
    expect(bars.map((bar) => bar.kind)).toEqual(['increase', 'unknown', 'unknown', 'total', 'increase']);
    expect(bars[1]).toMatchObject({ from: null, to: null, running: null, value: null });
    expect(bars[2]).toMatchObject({ from: null, to: null, value: 5 });
    expect(bars[4]).toMatchObject({ from: 50, to: 55 });
  });

  it('treats an unknown total as unknown and unsettles what follows', () => {
    const bars = waterfallBars([step('t', null, 'total'), step('a', 5)]);
    expect(bars.map((bar) => bar.kind)).toEqual(['unknown', 'unknown']);
  });

  it('treats non-finite readings as unknown', () => {
    expect(waterfallBars([step('a', Number.NaN)])[0]?.kind).toBe('unknown');
  });

  it('carries a negative running total across zero', () => {
    const bars = waterfallBars([step('a', 20), step('b', -50), step('c', 10)]);
    expect(bars.map((bar) => [bar.from, bar.to])).toEqual([[0, 20], [20, -30], [-30, -20]]);
  });
});

describe('waterfallSegments', () => {
  const bar = (from: number | null, to: number | null) =>
    ({ id: 'x', label: 'x', kind: 'increase' as const, from, to, value: 0, running: to });

  it('floats a positive bar on an invisible base', () => {
    expect(waterfallSegments(bar(60, 100))).toEqual({ base: 60, up: 40, down: 0 });
    expect(waterfallSegments(bar(100, 60))).toEqual({ base: 60, up: 40, down: 0 });
  });

  it('hangs a negative bar from its upper edge', () => {
    expect(waterfallSegments(bar(-10, -30))).toEqual({ base: -10, up: 0, down: -20 });
  });

  it('splits a bar that crosses zero into a positive and a negative piece', () => {
    expect(waterfallSegments(bar(20, -30))).toEqual({ base: 0, up: 20, down: -30 });
  });

  it('draws nothing for an unknown bar', () => {
    expect(waterfallSegments(bar(null, null))).toBeNull();
  });
});
