export interface HeatmapCell {
  /** The `id` of a row. */
  row: string;
  /** The `id` of a column. */
  column: string;
  /** null = the reading exists but is unknown; never drawn or read as zero. */
  value: number | null;
}

export interface HeatmapAxisItem {
  id: string;
  label: string;
}

/** `value`: a known reading; `unknown`: stated as null; `missing`: no cell was supplied. */
export type HeatmapCellState = 'value' | 'unknown' | 'missing';

export interface HeatmapGridCell {
  rowIndex: number;
  columnIndex: number;
  state: HeatmapCellState;
  value: number | null;
  /** 0..1 along the colour scale for a known value; null otherwise. */
  position: number | null;
}

export interface HeatmapGrid {
  /** One entry per row and column, row by row in the order of the props. */
  cells: HeatmapGridCell[];
  /** Over known values only; null when there are none. */
  min: number | null;
  max: number | null;
}

function known(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Lays the supplied cells onto the rows and columns. Order comes from the props, never from the
 * cells. A cell naming an unknown row or column is ignored; a later cell for the same place wins.
 * The colour position is relative to the known minimum and maximum; when they are equal, or there is
 * a single value, every known cell sits at 1.
 */
export function heatmapGrid(
  rows: readonly HeatmapAxisItem[],
  columns: readonly HeatmapAxisItem[],
  cells: readonly HeatmapCell[],
): HeatmapGrid {
  const rowIndex = new Map(rows.map((row, index) => [row.id, index]));
  const columnIndex = new Map(columns.map((column, index) => [column.id, index]));
  const supplied = new Map<string, number | null>();
  for (const cell of cells) {
    const r = rowIndex.get(cell.row);
    const c = columnIndex.get(cell.column);
    if (r === undefined || c === undefined) continue;
    supplied.set(`${r}:${c}`, known(cell.value) ? cell.value : null);
  }
  const values = [...supplied.values()].filter(known);
  const min = values.length === 0 ? null : Math.min(...values);
  const max = values.length === 0 ? null : Math.max(...values);
  const out: HeatmapGridCell[] = [];
  rows.forEach((_row, r) => columns.forEach((_column, c) => {
    const key = `${r}:${c}`;
    if (!supplied.has(key)) {
      out.push({ rowIndex: r, columnIndex: c, state: 'missing', value: null, position: null });
      return;
    }
    const value = supplied.get(key) ?? null;
    if (value === null || min === null || max === null) {
      out.push({ rowIndex: r, columnIndex: c, state: 'unknown', value: null, position: null });
      return;
    }
    out.push({ rowIndex: r, columnIndex: c, state: 'value', value, position: max === min ? 1 : (value - min) / (max - min) });
  }));
  return { cells: out, min, max };
}

export interface Rgba { r: number; g: number; b: number; a: number }

function channel(text: string): number {
  const value = Number.parseFloat(text);
  return text.trim().endsWith('%') ? (value / 100) * 255 : value;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

/** Reads the colour forms `createCssProbe` can return: hex, rgb(a) and hsl(a). Anything else is null. */
export function parseColour(text: string): Rgba | null {
  const value = text.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,8})$/.exec(value);
  if (hex?.[1]) {
    const digits = hex[1].length <= 4 ? [...hex[1]].map((d) => d + d).join('') : hex[1];
    if (digits.length !== 6 && digits.length !== 8) return null;
    const part = (index: number) => Number.parseInt(digits.slice(index, index + 2), 16);
    return { r: part(0), g: part(2), b: part(4), a: digits.length === 8 ? part(6) / 255 : 1 };
  }
  const functional = /^(rgba?|hsla?)\(([^)]+)\)$/.exec(value);
  if (!functional?.[1] || !functional[2]) return null;
  const parts = functional[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const alpha = parts[3] === undefined ? 1 : channel(parts[3]) / (parts[3].endsWith('%') ? 255 : 1);
  if (functional[1].startsWith('rgb')) {
    const [r, g, b] = parts.map(channel);
    if (r === undefined || g === undefined || b === undefined) return null;
    return Number.isFinite(r + g + b + alpha) ? { r, g, b, a: alpha } : null;
  }
  const hue = Number.parseFloat(parts[0] ?? '');
  const sat = Number.parseFloat(parts[1] ?? '') / 100;
  const light = Number.parseFloat(parts[2] ?? '') / 100;
  if (!Number.isFinite(hue + sat + light + alpha)) return null;
  const [r, g, b] = hslToRgb(((hue % 360) + 360) % 360, sat, light);
  return { r, g, b, a: alpha };
}

/** The colour `position` (0..1) of the way from `from` to `to`, as an `rgba()` string. */
export function mixColours(from: Rgba, to: Rgba, position: number): string {
  const t = Math.min(1, Math.max(0, position));
  const mix = (a: number, b: number) => a + (b - a) * t;
  return `rgba(${Math.round(mix(from.r, to.r))}, ${Math.round(mix(from.g, to.g))}, ${Math.round(mix(from.b, to.b))}, ${Number(mix(from.a, to.a).toFixed(3))})`;
}
