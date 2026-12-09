import type { EChartsType } from 'echarts/core';
import type { ChartTone, TonePalette } from '../chart-tones.js';
import { escapeHtml } from '../waterfall-chart/waterfall-chart.chart.js';
import { leftStartsAtZero, lineExtent, type ComboRow } from './combo-chart.math.js';

/**
 * The ECharts half of ComboChart, kept out of the component.
 *
 * Everything here is imperative and unobservable from a rendered component: the picture is an SVG
 * the substrate owns. What can be wrong lives in `combo-chart.math.ts`; this file only hands the
 * substrate numbers that were already decided. Consumers never see an ECharts option.
 */

export type ComboPalette = TonePalette;

export interface ComboSeriesShape {
  key: string;
  label: string;
  tone: ChartTone;
}

export interface ComboShape {
  rows: readonly ComboRow[];
  bars: readonly ComboSeriesShape[];
  line: ComboSeriesShape;
  palette: ComboPalette;
  ownAxis: boolean;
  format: (value: number) => string;
  formatExact: (value: number) => string;
  formatLine: (value: number) => string;
  formatLineExact: (value: number) => string;
  unknownLabel: string;
  animate: boolean;
}

export interface MountedCombo {
  update(shape: ComboShape): void;
  destroy(): void;
}

function tooltipHtml(row: ComboRow | undefined, shape: ComboShape): string {
  if (!row) return '';
  const say = (value: number | null, exact: (value: number) => string) =>
    escapeHtml(value === null ? shape.unknownLabel : exact(value));
  const lines = [
    ...shape.bars.map((bar, index) => `${escapeHtml(bar.label)}: ${say(row.bars[index] ?? null, shape.formatExact)}`),
    `${escapeHtml(shape.line.label)}: ${say(row.line, shape.formatLineExact)}`,
  ];
  return `<strong>${escapeHtml(row.label)}</strong><br/>${lines.join('<br/>')}`;
}

function optionFor(shape: ComboShape) {
  const { rows, palette } = shape;
  const line = lineExtent(rows);
  const axisText = { color: palette.text, fontFamily: palette.font };
  const valueAxis = (formatter: (value: number) => string, extra: object) => ({
    type: 'value' as const,
    axisLabel: { ...axisText, formatter: (value: number) => formatter(value) },
    ...extra,
  });
  /* Bars are read from zero, so a bar axis always includes it. A line on its own axis is not, so that
     axis is fitted to the line unless the line itself touches zero. */
  const left = valueAxis(shape.format, { splitLine: { lineStyle: { color: palette.grid } }, ...(leftStartsAtZero(rows, shape.ownAxis) ? { min: 0 } : {}) });
  const right = valueAxis(shape.formatLine, { splitLine: { show: false }, scale: line !== null && line.min > 0 });
  return {
    animation: shape.animate,
    textStyle: { fontFamily: palette.font, color: palette.text },
    grid: { left: 8, right: 8, top: 12, bottom: 8, containLabel: true },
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
    xAxis: {
      type: 'category' as const,
      data: rows.map((row) => row.label),
      axisLine: { lineStyle: { color: palette.grid } },
      axisTick: { show: false },
      axisLabel: { ...axisText, interval: 0, hideOverlap: true },
    },
    yAxis: shape.ownAxis ? [left, right] : [left],
    series: [
      ...shape.bars.map((bar, index) => ({
        name: bar.label,
        type: 'bar' as const,
        barMaxWidth: 40,
        data: rows.map((row) => row.bars[index] ?? null),
        itemStyle: { color: palette.tones[bar.tone], borderRadius: 2 },
      })),
      {
        name: shape.line.label,
        type: 'line' as const,
        yAxisIndex: shape.ownAxis ? 1 : 0,
        data: rows.map((row) => row.line),
        connectNulls: false,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: palette.tones[shape.line.tone], width: 2 },
        itemStyle: { color: palette.tones[shape.line.tone], borderColor: palette.surface, borderWidth: 1 },
      },
    ],
  };
}

/**
 * Loads ECharts and draws into `host`. The import is dynamic: the module touches the DOM, so a server
 * render must never evaluate it, and a consumer who never shows this chart should not download it.
 * Only the bar and line charts, grid, tooltip and SVG renderer are registered.
 */
/**
 * `wanted` is asked once the modules have loaded and before the chart is created: an effect that was cleaned up
 * while they loaded (React runs effects twice in development) must not create an instance on the shared host,
 * or the next mount receives that instance and the cleanup disposes it under it.
 */
export async function mountCombo(host: HTMLElement, shape: ComboShape, wanted: () => boolean = () => true): Promise<MountedCombo | null> {
  /* Each module is destructured inside its own import so a bundler keeps only these parts: a namespace taken whole
     from Promise.all keeps every chart and component ECharts has, several megabytes in a single-file page. */
  const [{ init, use }, kinds, parts, { SVGRenderer }] = await Promise.all([
    import('echarts/core').then(({ init, use }) => ({ init, use })),
    import('echarts/charts').then(({ BarChart, LineChart }) => [BarChart, LineChart]),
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
