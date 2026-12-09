import type { EChartsType } from 'echarts/core';
import { waterfallSegments, type WaterfallBar, type WaterfallBarKind } from './waterfall-chart.math.js';

/**
 * The ECharts half of WaterfallChart, kept out of the component.
 *
 * Everything here is imperative and unobservable from a rendered component: the picture is an SVG
 * the substrate owns. What can be wrong lives in `waterfall-chart.math.ts`; this file only hands the
 * substrate numbers that were already decided. Consumers never see an ECharts option.
 */

export interface WaterfallPalette {
  text: string;
  grid: string;
  surface: string;
  font: string;
  increase: string;
  decrease: string;
  total: string;
}

export interface WaterfallShape {
  bars: readonly WaterfallBar[];
  palette: WaterfallPalette;
  format: (value: number) => string;
  formatExact: (value: number) => string;
  words: Readonly<Record<WaterfallBarKind, string>>;
  animate: boolean;
}

export interface MountedWaterfall {
  update(shape: WaterfallShape): void;
  destroy(): void;
}

const HTML_ESCAPES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

const VISIBLE: readonly { kind: Exclude<WaterfallBarKind, 'unknown'>; colour: keyof WaterfallPalette }[] = [
  { kind: 'increase', colour: 'increase' },
  { kind: 'decrease', colour: 'decrease' },
  { kind: 'total', colour: 'total' },
];

function tooltipHtml(bar: WaterfallBar | undefined, shape: WaterfallShape): string {
  if (!bar) return '';
  const reading = bar.value === null ? shape.words.unknown : shape.formatExact(bar.value);
  return `<strong>${escapeHtml(bar.label)}</strong><br/>${escapeHtml(shape.words[bar.kind])}: ${escapeHtml(reading)}`;
}

/** Builds the stacked-bar option: a transparent base under increase, decrease and total series. */
function optionFor(shape: WaterfallShape) {
  const { bars, palette } = shape;
  const segments = bars.map(waterfallSegments);
  const side = (pick: (piece: NonNullable<(typeof segments)[number]>) => number) => (kind: WaterfallBarKind) =>
    bars.map((bar, index) => {
      const piece = segments[index];
      return piece && bar.kind === kind ? pick(piece) : 0;
    });
  const up = side((piece) => piece.up);
  const down = side((piece) => piece.down);
  const stacked = (name: string, data: number[], color?: string) => ({
    name,
    type: 'bar' as const,
    stack: 'waterfall',
    barMaxWidth: 48,
    silent: color === undefined,
    data,
    itemStyle: color === undefined ? { color: 'transparent' } : { color, borderRadius: 2 },
  });
  return {
    animation: shape.animate,
    textStyle: { fontFamily: palette.font, color: palette.text },
    grid: { left: 8, right: 8, top: 12, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis' as const,
      axisPointer: { type: 'none' as const },
      backgroundColor: palette.surface,
      borderColor: palette.grid,
      textStyle: { color: palette.text, fontFamily: palette.font },
      formatter: (params: unknown) => {
        const first = Array.isArray(params) ? params[0] : params;
        const index = typeof first === 'object' && first !== null && 'dataIndex' in first && typeof first.dataIndex === 'number'
          ? first.dataIndex : -1;
        return tooltipHtml(bars[index], shape);
      },
    },
    xAxis: {
      type: 'category' as const,
      data: bars.map((bar) => bar.label),
      axisLine: { lineStyle: { color: palette.grid } },
      axisTick: { show: false },
      axisLabel: { color: palette.text, interval: 0, hideOverlap: true },
    },
    yAxis: {
      type: 'value' as const,
      axisLabel: { color: palette.text, formatter: (value: number) => shape.format(value) },
      splitLine: { lineStyle: { color: palette.grid } },
    },
    series: [
      stacked('base', bars.map((bar, index) => segments[index]?.base ?? 0)),
      ...VISIBLE.flatMap(({ kind, colour }) => [
        stacked(`${kind}-up`, up(kind), palette[colour]),
        stacked(`${kind}-down`, down(kind), palette[colour]),
      ]),
    ],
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
export async function mountWaterfall(host: HTMLElement, shape: WaterfallShape, wanted: () => boolean = () => true): Promise<MountedWaterfall | null> {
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
