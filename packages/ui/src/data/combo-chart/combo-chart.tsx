'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { watchTokens } from '../../lib/css-probe.js';
import { prefersReducedMotion, readTonePalette, resolveTones, type ChartTone } from '../chart-tones.js';
import { mountCombo, type ComboPalette, type ComboShape, type MountedCombo } from './combo-chart.chart.js';
import { comboRows, type ComboCategory, type ComboValues } from './combo-chart.math.js';
import { ComboChartSkeleton, type ComboChartSkeletonProps } from './combo-chart.skeleton.js';

export { ComboChartSkeleton };
export type { ComboChartSkeletonProps };

export interface ComboSeries {
  key: string;
  label: string;
  tone?: ChartTone;
}

export interface ComboChartProps {
  /** Accessible name; also the heading of the table's first column. */
  label: string;
  /** The x axis, in this order: months, invoices, anything with a sequence. */
  categories: readonly ComboCategory[];
  /** One to three bar series, drawn side by side in each category. */
  bars: readonly ComboSeries[];
  /** The line series, drawn across the categories. */
  line: ComboSeries;
  /** `values[categoryId][seriesKey]`. A null or missing reading is unknown: a gap, never zero. */
  values: ComboValues;
  /** Axis formatter; may abbreviate. */
  format: (value: number) => string;
  /** Tooltip and table formatter; full precision. Defaults to `format`. */
  formatExact?: (value: number) => string;
  /** `shared` draws bars and line against one axis; `own` puts the line on a right-hand axis. */
  lineAxis?: 'shared' | 'own';
  /** Axis formatter, and the exact reading, of the line on its own axis. Defaults to `format`. */
  formatLine?: (value: number) => string;
  height?: number;
  unknownLabel?: string;
  emptyLabel?: string;
  tableLabel?: string;
  motion?: boolean;
  className?: string;
}

const BAR_TONES: readonly ChartTone[] = ['brand', 'success', 'info'];
const LINE_TONES: readonly ChartTone[] = ['warning'];

/**
 * Bars and a line on one category axis: amounts against a rate, or two measures of one period. An
 * unknown reading leaves a gap in its bar or breaks the line; it is never drawn as zero. The picture
 * is an SVG drawn by the substrate, so the table below it is the chart's other rendering: always
 * present, and shown instead of the plot under forced colors.
 */
function ComboChartRoot({
  label, categories, bars: barSeries, line: lineSeries, values, format, formatExact = format,
  lineAxis = 'shared', formatLine, height = 240,
  unknownLabel = 'Unknown', emptyLabel = 'No readings', tableLabel = label, motion = true, className,
}: ComboChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<MountedCombo | null>(null);
  const [forcedColors, setForcedColors] = useState(false);
  const barKeys = barSeries.map((bar) => bar.key).join('\u0000');
  const rows = useMemo(
    () => comboRows(categories, barKeys === '' ? [] : barKeys.split('\u0000'), lineSeries.key, values),
    [categories, barKeys, lineSeries.key, values],
  );
  const tones = resolveTones(
    [...barSeries.map((bar) => bar.tone), lineSeries.tone],
    [...barSeries.map(() => BAR_TONES), LINE_TONES],
  );
  const bars = barSeries.map((bar, index) => ({ key: bar.key, label: bar.label, tone: tones[index] ?? 'brand' }));
  const line = { key: lineSeries.key, label: lineSeries.label, tone: tones[barSeries.length] ?? 'warning' };
  const ownAxis = lineAxis === 'own';
  const lineFormat = ownAxis && formatLine ? formatLine : format;
  const lineExact = ownAxis && formatLine ? formatLine : formatExact;
  const empty = rows.length === 0 || bars.length === 0;
  const reading = (value: number | null, exact: (value: number) => string) => (value === null ? unknownLabel : exact(value));

  /* The latest props, read by the effects below, so inline formatter functions do not remount the chart. */
  const latest = useRef({ rows, bars, line, ownAxis, format, formatExact, lineFormat, lineExact, unknownLabel, motion });
  latest.current = { rows, bars, line, ownAxis, format, formatExact, lineFormat, lineExact, unknownLabel, motion };
  const signature = JSON.stringify([rows, bars, line, ownAxis, unknownLabel, motion]);

  const shapeFor = (palette: ComboPalette): ComboShape => {
    const now = latest.current;
    return {
      rows: now.rows, bars: now.bars, line: now.line, palette, ownAxis: now.ownAxis,
      format: now.format, formatExact: now.formatExact, formatLine: now.lineFormat, formatLineExact: now.lineExact,
      unknownLabel: now.unknownLabel,
      animate: now.motion && !prefersReducedMotion(),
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
    const palette = readTonePalette(element);
    if (!palette) return;
    let cancelled = false;
    let mounted: MountedCombo | null = null;
    void mountCombo(element, shapeFor(palette), () => !cancelled).then((created) => {
      if (!created) return;
      if (cancelled) {
        created.destroy();
        return;
      }
      mounted = created;
      chart.current = created;
      const current = readTonePalette(element);
      if (current) created.update(shapeFor(current));
    });
    const stop = watchTokens(() => {
      const next = readTonePalette(element);
      if (next) mounted?.update(shapeFor(next));
    });
    return () => {
      cancelled = true;
      stop();
      mounted?.destroy();
      chart.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty, forcedColors]);

  useEffect(() => {
    const element = host.current;
    const palette = element ? readTonePalette(element) : null;
    if (palette) chart.current?.update(shapeFor(palette));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  if (empty) return <p className={cn('cb-combo__empty', className)}>{emptyLabel}</p>;

  return <figure className={cn('cb-combo', className)}>
    <ul className="cb-combo__legend" aria-label={label}>
      {bars.map((bar) => <li key={bar.key} data-tone={bar.tone} data-kind="bar">{bar.label}</li>)}
      <li data-tone={line.tone} data-kind="line">{line.label}</li>
    </ul>
    {forcedColors ? null : <div ref={host} className="cb-combo__plot" style={{ height }} role="img" aria-label={label} />}
    <div className="cb-combo__rows"><table>
      <caption>{tableLabel}</caption>
      <thead><tr>
        <th scope="col">{label}</th>
        {bars.map((bar) => <th key={bar.key} scope="col">{bar.label}</th>)}
        <th scope="col">{line.label}</th>
      </tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id}>
        <th scope="row">{row.label}</th>
        {row.bars.map((value, index) => <td key={bars[index]?.key ?? index}>{reading(value, formatExact)}</td>)}
        <td>{reading(row.line, lineExact)}</td>
      </tr>)}</tbody>
    </table></div>
  </figure>;
}

export const ComboChart = /* @__PURE__ */ Object.assign(ComboChartRoot, { Skeleton: ComboChartSkeleton });
