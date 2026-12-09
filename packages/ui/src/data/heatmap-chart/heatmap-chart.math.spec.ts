import { describe, expect, it } from 'vitest';
import { heatmapGrid, mixColours, parseColour } from './heatmap-chart.math.js';

const rows = [{ id: 'ana', label: 'Ana' }, { id: 'ben', label: 'Ben' }];
const columns = [{ id: 'mon', label: 'Mon' }, { id: 'tue', label: 'Tue' }, { id: 'wed', label: 'Wed' }];

describe('heatmapGrid', () => {
  it('follows the order of rows and columns, not of the cells', () => {
    const grid = heatmapGrid(rows, columns, [
      { row: 'ben', column: 'wed', value: 8 },
      { row: 'ana', column: 'mon', value: 0 },
    ]);
    expect(grid.cells.map((cell) => [cell.rowIndex, cell.columnIndex])).toEqual([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]);
    expect(grid.cells[0]).toMatchObject({ state: 'value', value: 0, position: 0 });
    expect(grid.cells[5]).toMatchObject({ state: 'value', value: 8, position: 1 });
  });

  it('keeps unknown (null) apart from missing, and never reads either as zero', () => {
    const grid = heatmapGrid(rows, columns, [{ row: 'ana', column: 'mon', value: null }, { row: 'ana', column: 'tue', value: 4 }]);
    expect(grid.cells[0]).toMatchObject({ state: 'unknown', value: null, position: null });
    expect(grid.cells[2]).toMatchObject({ state: 'missing', value: null, position: null });
    expect(grid.min).toBe(4);
  });

  it('reports min and max over known values and positions between them', () => {
    const grid = heatmapGrid(rows, columns, [
      { row: 'ana', column: 'mon', value: 2 }, { row: 'ana', column: 'tue', value: 4 }, { row: 'ana', column: 'wed', value: 6 },
    ]);
    expect([grid.min, grid.max]).toEqual([2, 6]);
    expect(grid.cells.slice(0, 3).map((cell) => cell.position)).toEqual([0, 0.5, 1]);
  });

  it('puts equal values, and a single value, at 1', () => {
    const equal = heatmapGrid(rows, columns, [{ row: 'ana', column: 'mon', value: 3 }, { row: 'ben', column: 'mon', value: 3 }]);
    expect(equal.cells.filter((cell) => cell.state === 'value').map((cell) => cell.position)).toEqual([1, 1]);
    const single = heatmapGrid(rows, columns, [{ row: 'ana', column: 'mon', value: 5 }]);
    expect(single.cells[0]?.position).toBe(1);
  });

  it('ignores cells naming no row or column, and lets a later cell win', () => {
    const grid = heatmapGrid(rows, columns, [
      { row: 'zed', column: 'mon', value: 9 }, { row: 'ana', column: 'mon', value: 1 }, { row: 'ana', column: 'mon', value: 2 },
    ]);
    expect(grid.cells[0]?.value).toBe(2);
    expect(grid.max).toBe(2);
  });

  it('handles an empty grid and a grid with no readings', () => {
    expect(heatmapGrid([], [], [])).toEqual({ cells: [], min: null, max: null });
    const none = heatmapGrid(rows, columns, []);
    expect(none.min).toBeNull();
    expect(none.cells.every((cell) => cell.state === 'missing')).toBe(true);
  });
});

describe('colour mixing', () => {
  it('parses hex, rgb and hsl', () => {
    expect(parseColour('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColour('rgba(10, 20, 30, 0.5)')).toEqual({ r: 10, g: 20, b: 30, a: 0.5 });
    expect(parseColour('hsl(0, 100%, 50%)')).toMatchObject({ r: 255, g: 0, b: 0 });
    expect(parseColour('oklch(0.5 0.1 20)')).toBeNull();
  });

  it('interpolates between two colours', () => {
    const from = { r: 0, g: 0, b: 0, a: 1 };
    const to = { r: 200, g: 100, b: 50, a: 1 };
    expect(mixColours(from, to, 0)).toBe('rgba(0, 0, 0, 1)');
    expect(mixColours(from, to, 0.5)).toBe('rgba(100, 50, 25, 1)');
    expect(mixColours(from, to, 2)).toBe('rgba(200, 100, 50, 1)');
  });
});
