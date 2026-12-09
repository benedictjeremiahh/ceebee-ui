import type { EChartsType } from 'echarts/core';
import { mixColours, type HeatmapAxisItem, type HeatmapGridCell, type Rgba } from './heatmap-chart.math.js';

/**
 * The ECharts half of HeatmapChart, kept out of the component.
 *
 * Everything here is imperative and unobservable from a rendered component: the picture is an SVG
 * the substrate owns. What can be wrong lives in `heatmap-chart.math.ts`; this file only hands the
 * substrate colours and positions that were already decided. The colour scale is interpolated here
 * from Token colours, and each cell is a rectangle of a custom series, so ECharts' VisualMap is not
 * needed and nothing is hard-coded.
 */

export interface HeatmapPalette {
  text: string;
  grid: string;
  surface: string;
  font: string;
  low: Rgba;
  high: Rgba;
}

export interface HeatmapShape {
  rows: readonly HeatmapAxisItem[];
  columns: readonly HeatmapAxisItem[];
  cells: readonly HeatmapGridCell[];
  palette: HeatmapPalette;
  formatExact: (value: number) => string;
  words: { unknown: string; empty: string };
  animate: boolean;
}

export interface MountedHeatmap {
  update(shape: HeatmapShape): void;
  destroy(): void;
}

const HTML_ESCAPES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

function tooltipHtml(cell: HeatmapGridCell | undefined, shape: HeatmapShape): string {
  if (!cell) return '';
  const row = shape.rows[cell.rowIndex]?.label ?? '';
  const column = shape.columns[cell.columnIndex]?.label ?? '';
  const reading = cell.state === 'value' && cell.value !== null ? shape.formatExact(cell.value)
    : cell.state === 'unknown' ? shape.words.unknown : shape.words.empty;
  return `<strong>${escapeHtml(row)}</strong><br/>${escapeHtml(column)}: ${escapeHtml(reading)}`;
}

function styleFor(cell: HeatmapGridCell | undefined, palette: HeatmapPalette) {
  const base = { stroke: palette.grid, lineWidth: 1 };
  if (cell?.state === 'value' && cell.position !== null) return { ...base, fill: mixColours(palette.low, palette.high, cell.position) };
  if (cell?.state === 'unknown') return { ...base, fill: palette.grid, lineDash: [3, 3] };
  return { ...base, fill: 'transparent', lineDash: [3, 3] };
}

interface CellApi {
  value(dimension: number): unknown;
  coord(point: number[]): number[];
  size?: (point: number[]) => number[] | number;
}

/**
 * One rectangle per cell, coloured here. ECharts' own heatmap series refuses to draw without its
 * VisualMap component, which would take the colours away from the Tokens, so cells are a custom series.
 */
function cellShape(shape: HeatmapShape) {
  return (params: { dataIndex: number }, api: CellApi) => {
    const x = Number(api.value(0));
    const y = Number(api.value(1));
    const [cx = 0, cy = 0] = api.coord([x, y]);
    const size = api.size?.([1, 1]);
    const [width = 0, height = 0] = Array.isArray(size) ? size : [size ?? 0, size ?? 0];
    return {
      type: 'rect' as const,
      shape: { x: cx - width / 2 + 1, y: cy - height / 2 + 1, width: Math.max(0, width - 2), height: Math.max(0, height - 2) },
      style: styleFor(shape.cells[params.dataIndex], shape.palette),
    };
  };
}

function optionFor(shape: HeatmapShape) {
  const { palette } = shape;
  return {
    animation: shape.animate,
    textStyle: { fontFamily: palette.font, color: palette.text },
    grid: { left: 8, right: 8, top: 8, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'item' as const,
      backgroundColor: palette.surface,
      borderColor: palette.grid,
      textStyle: { color: palette.text, fontFamily: palette.font },
      formatter: (params: unknown) => {
        const index = typeof params === 'object' && params !== null && 'dataIndex' in params && typeof params.dataIndex === 'number'
          ? params.dataIndex : -1;
        return tooltipHtml(shape.cells[index], shape);
      },
    },
    xAxis: {
      type: 'category' as const,
      data: shape.columns.map((column) => column.label),
      splitArea: { show: false },
      axisLine: { lineStyle: { color: palette.grid } },
      axisTick: { show: false },
      axisLabel: { color: palette.text, interval: 0, hideOverlap: true },
    },
    yAxis: {
      type: 'category' as const,
      inverse: true,
      data: shape.rows.map((row) => row.label),
      splitArea: { show: false },
      axisLine: { lineStyle: { color: palette.grid } },
      axisTick: { show: false },
      axisLabel: { color: palette.text, interval: 0 },
    },
    series: [{
      type: 'custom' as const,
      renderItem: cellShape(shape),
      encode: { x: 0, y: 1, tooltip: 2 },
      data: shape.cells.map((cell) => [cell.columnIndex, cell.rowIndex, cell.value ?? 0]),
    }],
  };
}

/**
 * Loads ECharts and draws into `host`. The import is dynamic: the module touches the DOM, so a server
 * render must never evaluate it, and a consumer who never shows this chart should not download it.
 * Only the custom chart, grid, tooltip and SVG renderer are registered.
 */
/**
 * `wanted` is asked once the modules have loaded and before the chart is created: an effect that was cleaned up
 * while they loaded (React runs effects twice in development) must not create an instance on the shared host,
 * or the next mount receives that instance and the cleanup disposes it under it.
 */
export async function mountHeatmap(host: HTMLElement, shape: HeatmapShape, wanted: () => boolean = () => true): Promise<MountedHeatmap | null> {
  /* Each module is destructured inside its own import so a bundler keeps only these parts: a namespace taken whole
     from Promise.all keeps every chart and component ECharts has, several megabytes in a single-file page. */
  const [{ init, use }, kinds, parts, { SVGRenderer }] = await Promise.all([
    import('echarts/core').then(({ init, use }) => ({ init, use })),
    import('echarts/charts').then(({ CustomChart }) => [CustomChart]),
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
