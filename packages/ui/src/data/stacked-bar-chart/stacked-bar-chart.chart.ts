import type { EChartsType } from 'echarts/core';
import type { ChartTone, TonePalette } from '../chart-tones.js';
import { escapeHtml } from '../waterfall-chart/waterfall-chart.chart.js';
import { stackEndLabel, type StackedRow } from './stacked-bar-chart.math.js';

/**
 * The ECharts half of StackedBarChart, kept out of the component.
 *
 * Everything here is imperative and unobservable from a rendered component: the picture is an SVG
 * the substrate owns. What can be wrong lives in `stacked-bar-chart.math.ts`; this file only hands
 * the substrate numbers that were already decided. Consumers never see an ECharts option.
 */

export type StackedPalette = TonePalette;

export interface StackedSeriesShape {
  key: string;
  label: string;
  tone: ChartTone;
}

export interface StackedShape {
  rows: readonly StackedRow[];
  series: readonly StackedSeriesShape[];
  palette: StackedPalette;
  horizontal: boolean;
  showTotal: boolean;
  format: (value: number) => string;
  formatExact: (value: number) => string;
  unknownLabel: string;
  totalLabel: string;
  animate: boolean;
}

export interface MountedStacked {
  update(shape: StackedShape): void;
  destroy(): void;
}

function tooltipHtml(row: StackedRow | undefined, shape: StackedShape): string {
  if (!row) return '';
  const say = (value: number | null) => escapeHtml(value === null ? shape.unknownLabel : shape.formatExact(value));
  const parts = shape.series.map((part, index) => `${escapeHtml(part.label)}: ${say(row.readings[index] ?? null)}`);
  const total = row.unknown ? shape.unknownLabel : shape.formatExact(row.total);
  return `<strong>${escapeHtml(row.label)}</strong><br/>${parts.join('<br/>')}<br/>${escapeHtml(shape.totalLabel)}: ${escapeHtml(total)}`;
}

function optionFor(shape: StackedShape) {
  const { rows, palette, horizontal } = shape;
  const axisText = { color: palette.text, fontFamily: palette.font };
  const category = {
    type: 'category' as const,
    data: rows.map((row) => row.label),
    inverse: horizontal,
    axisLine: { lineStyle: { color: palette.grid } },
    axisTick: { show: false },
    axisLabel: { ...axisText, interval: 0, hideOverlap: true },
  };
  const value = {
    type: 'value' as const,
    axisLabel: { ...axisText, formatter: (reading: number) => shape.format(reading) },
    splitLine: { lineStyle: { color: palette.grid } },
  };
  const parts = shape.series.map((part, index) => ({
    name: part.label,
    type: 'bar' as const,
    stack: 'parts',
    barMaxWidth: 48,
    data: rows.map((row) => row.drawn[index] ?? null),
    itemStyle: { color: palette.tones[part.tone] },
  }));
  /* The total sits in a stacked bar of zero height at the top of each stack, whose only job is to carry
     a label: it paints nothing, and a stack with no whole truth to state gets no label at all. */
  const ends = {
    name: shape.totalLabel,
    type: 'bar' as const,
    stack: 'parts',
    silent: true,
    data: rows.map((row) => (stackEndLabel(row) === null ? null : 0)),
    itemStyle: { color: 'transparent' },
    label: {
      show: true,
      position: horizontal ? ('right' as const) : ('top' as const),
      color: palette.text,
      fontFamily: palette.font,
      formatter: (params: unknown) => {
        const index = typeof params === 'object' && params !== null && 'dataIndex' in params && typeof params.dataIndex === 'number'
          ? params.dataIndex : -1;
        const row = rows[index];
        const end = row ? stackEndLabel(row) : null;
        if (!end) return '';
        return end.kind === 'unknown' ? shape.unknownLabel : shape.formatExact(end.value);
      },
    },
  };
  return {
    animation: shape.animate,
    textStyle: { fontFamily: palette.font, color: palette.text },
    grid: { left: 8, right: horizontal ? 48 : 8, top: horizontal ? 8 : 24, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis' as const,
      axisPointer: { type: 'shadow' as const },
      backgroundColor: palette.surface,
      borderColor: palette.grid,
      textStyle: { color: palette.text, fontFamily: palette.font },
      formatter: (params: unknown) => {
        const first = Array.isArray(params) ? params[0] : params;
        const index = typeof first === 'object' && first !== null && 'dataIndex' in first && typeof first.dataIndex === 'number'
          ? first.dataIndex : -1;
        return tooltipHtml(rows[index], shape);
      },
    },
    xAxis: horizontal ? value : category,
    yAxis: horizontal ? category : value,
    series: shape.showTotal ? [...parts, ends] : parts,
  };
}

/**
 * Loads ECharts and draws into `host`. The import is dynamic: the module touches the DOM, so a server
 * render must never evaluate it, and a consumer who never shows this chart should not download it.
 * Only the bar chart, grid, tooltip and SVG renderer are registered.
 */
/**
 * `wanted` is asked once the modules have loaded and before the chart is created: an effect that was cleaned up
 * while they loaded (React runs effects twice in development) must not create an instance on the shared host,
 * or the next mount receives that instance and the cleanup disposes it under it.
 */
export async function mountStacked(host: HTMLElement, shape: StackedShape, wanted: () => boolean = () => true): Promise<MountedStacked | null> {
  /* Each module is destructured inside its own import so a bundler keeps only these parts: a namespace taken whole
     from Promise.all keeps every chart and component ECharts has, several megabytes in a single-file page. */
  const [{ init, use }, kinds, parts, { SVGRenderer }] = await Promise.all([
    import('echarts/core').then(({ init, use }) => ({ init, use })),
    import('echarts/charts').then(({ BarChart }) => [BarChart]),
    import('echarts/components').then(({ GridComponent, TooltipComponent }) => [GridComponent, TooltipComponent]),
    import('echarts/renderers').then(({ SVGRenderer }) => ({ SVGRenderer })),
  ]);
  use([...kinds, ...parts, SVGRenderer]);
  if (!wanted()) return null;
  const chart: EChartsType = init(host, undefined, { renderer: 'svg' });
  chart.setOption(optionFor(shape));
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => chart.resize());
  observer?.observe(host);
  return {
    update(next) {
      chart.setOption(optionFor(next), { notMerge: true });
    },
    destroy() {
      observer?.disconnect();
      chart.dispose();
    },
  };
}
