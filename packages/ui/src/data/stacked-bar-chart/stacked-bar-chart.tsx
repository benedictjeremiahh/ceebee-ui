'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { watchTokens } from '../../lib/css-probe.js';
import { prefersReducedMotion, readTonePalette, resolveTones, type ChartTone } from '../chart-tones.js';
import { mountStacked, type MountedStacked, type StackedPalette, type StackedShape } from './stacked-bar-chart.chart.js';
import { hasNegative, stackedRows, type StackedCategory, type StackedValues } from './stacked-bar-chart.math.js';
import { StackedBarChartSkeleton, type StackedBarChartSkeletonProps } from './stacked-bar-chart.skeleton.js';

export { StackedBarChartSkeleton };
export type { StackedBarChartSkeletonProps };

export interface StackedBarSeries {
  key: string;
  label: string;
  tone?: ChartTone;
}

export interface StackedBarChartProps {
  /** Accessible name; also the heading of the table's first column. */
  label: string;
  /** One stack each, in this order. */
  categories: readonly StackedCategory[];
  /** Two to six parts of the whole, stacked in this order. */
  series: readonly StackedBarSeries[];
  /** `values[categoryId][seriesKey]`. A null or missing reading is unknown, never zero. A negative reading is not stacked. */
  values: StackedValues;
  /** Axis formatter; may abbreviate. */
  format: (value: number) => string;
  /** Tooltip, total and table formatter; full precision. Defaults to `format`. */
  formatExact?: (value: number) => string;
  /** Horizontal bars suit long category labels. */
  orientation?: 'vertical' | 'horizontal';
  /** Prints the total at the end of each stack that has a whole truth to state. */
  showTotal?: boolean;
  height?: number;
  unknownLabel?: string;
  emptyLabel?: string;
  tableLabel?: string;
  totalLabel?: string;
  /** Shown while any category has a negative part, which the stack leaves out and the table carries. */
  negativeLabel?: string;
  motion?: boolean;
  className?: string;
}

const TONES: readonly ChartTone[] = ['brand', 'success', 'info', 'warning', 'danger', 'neutral'];

/**
 * The parts of a whole in each category, stacked. Only known, non-negative parts are drawn: an
 * unknown part is a gap in the stack and its total is stated as unknown, and a negative part cannot be
 * a slice of a whole, so it is left out of the picture, named in a visible note and kept in the table.
 * The picture is an SVG drawn by the substrate, so the table below it is the chart's other rendering:
 * always present, and shown instead of the plot under forced colors.
 */
function StackedBarChartRoot({
  label, categories, series: given, values, format, formatExact = format,
  orientation = 'vertical', showTotal = true, height = 240,
  unknownLabel = 'Unknown', emptyLabel = 'No readings', tableLabel = label, totalLabel = 'Total',
  negativeLabel = 'Negative values are shown in the table only', motion = true, className,
}: StackedBarChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<MountedStacked | null>(null);
  const [forcedColors, setForcedColors] = useState(false);
  const keys = given.map((part) => part.key).join('\u0000');
  const rows = useMemo(
    () => stackedRows(categories, keys === '' ? [] : keys.split('\u0000'), values),
    [categories, keys, values],
  );
  const tones = resolveTones(given.map((part) => part.tone), given.map(() => TONES));
  const series = given.map((part, index) => ({ key: part.key, label: part.label, tone: tones[index] ?? 'brand' }));
  const horizontal = orientation === 'horizontal';
  const negative = hasNegative(rows);
  const empty = rows.length === 0 || series.length === 0;
  const reading = (value: number | null) => (value === null ? unknownLabel : formatExact(value));

  /* The latest props, read by the effects below, so inline formatter functions do not remount the chart. */
  const latest = useRef({ rows, series, horizontal, showTotal, format, formatExact, unknownLabel, totalLabel, motion });
  latest.current = { rows, series, horizontal, showTotal, format, formatExact, unknownLabel, totalLabel, motion };
  const signature = JSON.stringify([rows, series, horizontal, showTotal, unknownLabel, totalLabel, motion]);

  const shapeFor = (palette: StackedPalette): StackedShape => {
    const { motion: allowed, ...now } = latest.current;
    return { ...now, palette, animate: allowed && !prefersReducedMotion() };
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
    let mounted: MountedStacked | null = null;
    void mountStacked(element, shapeFor(palette), () => !cancelled).then((created) => {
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

  if (empty) return <p className={cn('cb-stacked__empty', className)}>{emptyLabel}</p>;

  return <figure className={cn('cb-stacked', className)}>
    <ul className="cb-stacked__legend" aria-label={label}>
      {series.map((part) => <li key={part.key} data-tone={part.tone}>{part.label}</li>)}
    </ul>
    {negative ? <p className="cb-stacked__note" role="note">{negativeLabel}</p> : null}
    {forcedColors ? null : <div ref={host} className="cb-stacked__plot" style={{ height }} role="img" aria-label={label} />}
    <div className="cb-stacked__rows"><table>
      <caption>{tableLabel}</caption>
      <thead><tr>
        <th scope="col">{label}</th>
        {series.map((part) => <th key={part.key} scope="col">{part.label}</th>)}
        <th scope="col">{totalLabel}</th>
      </tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id}>
        <th scope="row">{row.label}</th>
        {row.readings.map((value, index) => <td key={series[index]?.key ?? index}>{reading(value)}</td>)}
        <td>{row.unknown ? unknownLabel : formatExact(row.total)}</td>
      </tr>)}</tbody>
    </table></div>
  </figure>;
}

export const StackedBarChart = /* @__PURE__ */ Object.assign(StackedBarChartRoot, { Skeleton: StackedBarChartSkeleton });
