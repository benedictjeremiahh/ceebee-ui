'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { createCssProbe, watchTokens } from '../../lib/css-probe.js';
import { mountHeatmap, type HeatmapPalette, type HeatmapShape, type MountedHeatmap } from './heatmap-chart.chart.js';
import { heatmapGrid, parseColour, type HeatmapCell } from './heatmap-chart.math.js';
import { HeatmapChartSkeleton, type HeatmapChartSkeletonProps } from './heatmap-chart.skeleton.js';

export { HeatmapChartSkeleton };
export type { HeatmapChartSkeletonProps };

export interface HeatmapChartProps {
  /** Accessible name; also the heading of the table's first column unless `rowHeaderLabel` is given. */
  label: string;
  /** The y axis, top to bottom in this order. Cells refer to a row by `id`. */
  rows: readonly { id: string; label: string }[];
  /** The x axis, left to right in this order. Cells refer to a column by `id`. */
  columns: readonly { id: string; label: string }[];
  /** A `null` value is unknown; a pairing with no cell has no reading. Neither is drawn as zero. */
  cells: readonly HeatmapCell[];
  /** Legend formatter; may abbreviate. */
  format: (value: number) => string;
  /** Tooltip and table formatter; full precision. Defaults to `format`. */
  formatExact?: (value: number) => string;
  /** The colour scale runs from the surface colour to this tone. */
  tone?: 'brand' | 'success' | 'info' | 'warning' | 'danger';
  height?: number;
  lowLabel?: string;
  highLabel?: string;
  emptyCellLabel?: string;
  unknownLabel?: string;
  emptyLabel?: string;
  tableLabel?: string;
  /** Heading of the table's corner cell. */
  rowHeaderLabel?: string;
  motion?: boolean;
  className?: string;
}

function readPalette(host: HTMLElement, tone: string): HeatmapPalette | null {
  const probe = createCssProbe(host);
  const text = probe.color('--cb-fg-muted');
  const grid = probe.color('--cb-border');
  const surface = probe.color('--cb-surface');
  const high = probe.color(`--cb-tone-${tone}`);
  probe.done();
  const font = getComputedStyle(host).fontFamily;
  const lowRgba = surface ? parseColour(surface) : null;
  const highRgba = high ? parseColour(high) : null;
  /* Without resolved Tokens nothing is drawn rather than inventing colours; the table stands in. */
  if (!text || !grid || !surface || !font || !lowRgba || !highRgba) return null;
  return { text, grid, surface, font, low: lowRgba, high: highRgba };
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A grid of readings, each cell coloured along a scale from the surface colour to one tone. An unknown
 * reading and a missing one are never drawn as the low end of the scale: both are neutral, dashed
 * cells. The picture is an SVG drawn by the substrate, so the table below it is the chart's other
 * rendering: always present, and shown instead of the plot under forced colors.
 */
function HeatmapChartRoot({
  label, rows, columns, cells, format, formatExact = format, tone = 'brand', height,
  lowLabel = 'Low', highLabel = 'High', emptyCellLabel = 'No reading', unknownLabel = 'Unknown',
  emptyLabel = 'No readings', tableLabel = label, rowHeaderLabel = label, motion = true, className,
}: HeatmapChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<MountedHeatmap | null>(null);
  const [forcedColors, setForcedColors] = useState(false);
  const grid = useMemo(() => heatmapGrid(rows, columns, cells), [rows, columns, cells]);
  const empty = rows.length === 0 || columns.length === 0;
  const plotHeight = height ?? Math.max(120, rows.length * 32 + 48);

  /* The latest props, read by the effects below, so inline formatter functions do not remount the chart. */
  const latest = useRef({ rows, columns, grid, formatExact, unknownLabel, emptyCellLabel, motion });
  latest.current = { rows, columns, grid, formatExact, unknownLabel, emptyCellLabel, motion };
  const signature = JSON.stringify([rows, columns, grid, unknownLabel, emptyCellLabel, motion, tone]);

  const shapeFor = (palette: HeatmapPalette): HeatmapShape => {
    const current = latest.current;
    return {
      rows: current.rows,
      columns: current.columns,
      cells: current.grid.cells,
      formatExact: current.formatExact,
      words: { unknown: current.unknownLabel, empty: current.emptyCellLabel },
      palette,
      animate: current.motion && !prefersReducedMotion(),
    };
  };

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(forced-colors: active)');
    const read = () => setForcedColors(query.matches);
    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element || empty || forcedColors) return;
    const palette = readPalette(element, tone);
    if (!palette) return;
    let cancelled = false;
    let mounted: MountedHeatmap | null = null;
    void mountHeatmap(element, shapeFor(palette), () => !cancelled).then((created) => {
      if (!created) return;
      if (cancelled) {
        created.destroy();
        return;
      }
      mounted = created;
      chart.current = created;
      const current = readPalette(element, tone);
      if (current) created.update(shapeFor(current));
    });
    const stop = watchTokens(() => {
      const next = readPalette(element, tone);
      if (next) mounted?.update(shapeFor(next));
    });
    return () => {
      cancelled = true;
      stop();
      mounted?.destroy();
      chart.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty, forcedColors, tone]);

  useEffect(() => {
    const element = host.current;
    const palette = element ? readPalette(element, tone) : null;
    if (palette) chart.current?.update(shapeFor(palette));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  if (empty) return <p className={cn('cb-heatmap__empty', className)}>{emptyLabel}</p>;

  const reading = (cell: (typeof grid.cells)[number] | undefined) => {
    if (!cell || cell.state === 'missing') return emptyCellLabel;
    return cell.state === 'unknown' || cell.value === null ? unknownLabel : formatExact(cell.value);
  };

  return <figure className={cn('cb-heatmap', className)} data-tone={tone}>
    {forcedColors ? null : <div ref={host} className="cb-heatmap__plot" style={{ height: plotHeight }} role="img" aria-label={label} />}
    <div className="cb-heatmap__legend">
      {grid.min !== null && grid.max !== null ? <span className="cb-heatmap__scale">
        <span>{lowLabel} {format(grid.min)}</span>
        <span className="cb-heatmap__bar" aria-hidden="true" />
        <span>{highLabel} {format(grid.max)}</span>
      </span> : null}
      <span className="cb-heatmap__none">{emptyCellLabel}</span>
    </div>
    <div className="cb-heatmap__rows"><table>
      <caption>{tableLabel}</caption>
      <thead><tr>
        <th scope="col">{rowHeaderLabel}</th>
        {columns.map((column) => <th key={column.id} scope="col">{column.label}</th>)}
      </tr></thead>
      <tbody>{rows.map((row, r) => <tr key={row.id}>
        <th scope="row">{row.label}</th>
        {columns.map((column, c) => <td key={column.id}>{reading(grid.cells[r * columns.length + c])}</td>)}
      </tr>)}</tbody>
    </table></div>
  </figure>;
}

export const HeatmapChart = /* @__PURE__ */ Object.assign(HeatmapChartRoot, { Skeleton: HeatmapChartSkeleton });
