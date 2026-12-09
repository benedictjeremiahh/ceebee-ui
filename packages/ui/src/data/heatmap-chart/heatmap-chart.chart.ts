import type { EChartsType } from 'echarts/core';
import { mixColours, type HeatmapAxisItem, type HeatmapGridCell, type Rgba } from './heatmap-chart.math.js';

/**
 * The ECharts half of HeatmapChart, kept out of the component.
 *
 * Everything here is imperative and unobservable from a rendered component: the picture is an SVG
 * the substrate owns. What can be wrong lives in `heatmap-chart.math.ts`; this file only hands the
 * substrate colours and positions that were already decided. The colour scale is interpolated here
 * from Token colours, so the VisualMap component is not used and nothing is hard-coded.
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

function itemFor(cell: HeatmapGridCell, palette: HeatmapPalette) {
  const base = { borderColor: palette.grid, borderWidth: 1 };
  const style = cell.state === 'value' && cell.position !== null
    ? { ...base, color: mixColours(palette.low, palette.high, cell.position) }
    : cell.state === 'unknown'
      ? { ...base, color: palette.grid, borderType: 'dashed' as const }
      : { ...base, color: 'transparent', borderType: 'dashed' as const };
  return { value: [cell.columnIndex, cell.rowIndex, cell.value ?? 0], itemStyle: style };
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
      type: 'heatmap' as const,
      data: shape.cells.map((cell) => itemFor(cell, palette)),
      label: { show: false },
      emphasis: { itemStyle: { borderColor: palette.text, borderWidth: 1 } },
    }],
  };
}

/**
 * Loads ECharts and draws into `host`. The import is dynamic: the module touches the DOM, so a server
 * render must never evaluate it, and a consumer who never shows this chart should not download it.
 * Only the heatmap chart, grid, tooltip and SVG renderer are registered.
 */
export async function mountHeatmap(host: HTMLElement, shape: HeatmapShape): Promise<MountedHeatmap> {
  const [core, charts, components, renderers] = await Promise.all([
    import('echarts/core'),
    import('echarts/charts'),
    import('echarts/components'),
    import('echarts/renderers'),
  ]);
  core.use([charts.HeatmapChart, components.GridComponent, components.TooltipComponent, renderers.SVGRenderer]);
  const chart: EChartsType = core.init(host, undefined, { renderer: 'svg' });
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
