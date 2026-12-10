'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { createCssProbe, watchTokens } from '../../lib/css-probe.js';
import { mountWaterfall, type MountedWaterfall, type WaterfallPalette, type WaterfallShape } from './waterfall-chart.chart.js';
import { waterfallBars, type WaterfallBarKind, type WaterfallStep } from './waterfall-chart.math.js';
import { WaterfallChartSkeleton, type WaterfallChartSkeletonProps } from './waterfall-chart.skeleton.js';

export { WaterfallChartSkeleton };
export type { WaterfallChartSkeletonProps };

export interface WaterfallChartProps {
  /** Accessible name; also the heading of the table. */
  label: string;
  steps: readonly WaterfallStep[];
  /** Axis formatter; may abbreviate. */
  format: (value: number) => string;
  /** Tooltip and table formatter; full precision. Defaults to `format`. */
  formatExact?: (value: number) => string;
  height?: number;
  increaseLabel?: string;
  decreaseLabel?: string;
  totalLabel?: string;
  unknownLabel?: string;
  emptyLabel?: string;
  tableLabel?: string;
  /** Column headings of the table: the kind of each step, its change, and the running total after it. */
  kindColumnLabel?: string;
  changeColumnLabel?: string;
  runningTotalLabel?: string;
  motion?: boolean;
  className?: string;
}

function readPalette(host: HTMLElement): WaterfallPalette | null {
  const probe = createCssProbe(host);
  const text = probe.color('--cb-fg-muted');
  const grid = probe.color('--cb-border');
  const surface = probe.color('--cb-surface');
  const increase = probe.color('--cb-tone-success');
  const decrease = probe.color('--cb-tone-danger');
  const total = probe.color('--cb-tone-brand');
  probe.done();
  const font = getComputedStyle(host).fontFamily;
  /* Without resolved Tokens nothing is drawn rather than inventing colours; the table stands in. */
  if (!text || !grid || !surface || !increase || !decrease || !total || !font) return null;
  return { text, grid, surface, font, increase, decrease, total };
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A running total built from changes: each step floats from where the last one ended, and a total step
 * is drawn from zero. An unknown change is never read as zero; it leaves the running total unknown
 * until the next stated total. The picture is an SVG drawn by the substrate, so the table below it is
 * the chart's other rendering: always present, and shown instead of the plot under forced colors.
 */
function WaterfallChartRoot({
  label, steps, format, formatExact = format, height = 240,
  increaseLabel = 'Increase', decreaseLabel = 'Decrease', totalLabel = 'Total',
  unknownLabel = 'Unknown', emptyLabel = 'No steps', tableLabel = label,
  kindColumnLabel = 'Type', changeColumnLabel = 'Change', runningTotalLabel = 'Running total', motion = true, className,
}: WaterfallChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<MountedWaterfall | null>(null);
  const [forcedColors, setForcedColors] = useState(false);
  const bars = useMemo(() => waterfallBars(steps), [steps]);
  const empty = bars.length === 0;
  const words: Record<WaterfallBarKind, string> = {
    increase: increaseLabel, decrease: decreaseLabel, total: totalLabel, unknown: unknownLabel,
  };
  const reading = (value: number | null) => (value === null ? unknownLabel : formatExact(value));

  /* The latest props, read by the effects below, so inline formatter functions do not remount the chart. */
  const latest = useRef({ bars, format, formatExact, words, motion });
  latest.current = { bars, format, formatExact, words, motion };
  const signature = JSON.stringify([bars, Object.values(words), motion]);

  const shapeFor = (palette: WaterfallPalette): WaterfallShape => ({
    ...latest.current,
    palette,
    animate: latest.current.motion && !prefersReducedMotion(),
  });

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
    const palette = readPalette(element);
    if (!palette) return;
    let cancelled = false;
    let mounted: MountedWaterfall | null = null;
    void mountWaterfall(element, shapeFor(palette), () => !cancelled).then((created) => {
      if (!created) return;
      if (cancelled) {
        created.destroy();
        return;
      }
      mounted = created;
      chart.current = created;
      const current = readPalette(element);
      if (current) created.update(shapeFor(current));
    });
    const stop = watchTokens(() => {
      const next = readPalette(element);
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
    const palette = element ? readPalette(element) : null;
    if (palette) chart.current?.update(shapeFor(palette));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  if (empty) return <p className={cn('cb-waterfall__empty', className)}>{emptyLabel}</p>;

  return <figure className={cn('cb-waterfall', className)}>
    <ul className="cb-waterfall__legend" aria-label={label}>
      <li data-tone="success">{increaseLabel}</li>
      <li data-tone="danger">{decreaseLabel}</li>
      <li data-tone="brand">{totalLabel}</li>
    </ul>
    {forcedColors ? null : <div ref={host} className="cb-waterfall__plot" style={{ height }} role="img" aria-label={label} />}
    <div className="cb-waterfall__rows"><table>
      <caption>{tableLabel}</caption>
      <thead><tr>
        <th scope="col">{label}</th><th scope="col">{kindColumnLabel}</th><th scope="col">{changeColumnLabel}</th><th scope="col">{runningTotalLabel}</th>
      </tr></thead>
      <tbody>{bars.map((bar) => <tr key={bar.id}>
        <th scope="row">{bar.label}</th>
        <td>{words[bar.kind]}</td>
        <td>{bar.kind === 'total' ? '' : reading(bar.value)}</td>
        <td>{reading(bar.running)}</td>
      </tr>)}</tbody>
    </table></div>
  </figure>;
}

export const WaterfallChart = /* @__PURE__ */ Object.assign(WaterfallChartRoot, { Skeleton: WaterfallChartSkeleton });
