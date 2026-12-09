import { describe, expect, it, vi } from 'vitest';
import type { ChartPalette, SeriesSpec } from './time-series.types.js';

const added: { kind: string; applied: Record<string, unknown>[] }[] = [];

vi.mock('lightweight-charts', () => {
  const chart = {
    addSeries: (kind: string) => {
      const record = { kind, applied: [] as Record<string, unknown>[] };
      added.push(record);
      return { applyOptions: (options: Record<string, unknown>) => record.applied.push(options), setData: () => {}, priceToCoordinate: () => null };
    },
    applyOptions: () => {},
    timeScale: () => ({ fitContent: () => {}, timeToCoordinate: () => null }),
    subscribeCrosshairMove: () => {},
    subscribeClick: () => {},
    remove: () => {},
  };
  return {
    AreaSeries: 'area', BaselineSeries: 'baseline', LineSeries: 'line',
    ColorType: { Solid: 'solid' }, LineStyle: { Dashed: 1, Solid: 0 },
    createChart: () => chart, createSeriesMarkers: () => ({ setMarkers: () => {} }),
  };
});

const palette: ChartPalette = {
  text: 'rgb(1, 1, 1)', muted: 'rgb(2, 2, 2)', grid: 'rgb(3, 3, 3)', background: 'rgb(4, 4, 4)', font: 'sans-serif',
  series: ['rgb(10, 20, 30)', 'rgb(40, 50, 60)'], above: 'rgb(0, 9, 0)', below: 'rgb(9, 0, 0)',
};
const spec = (key: string, fill?: 'none' | 'area'): SeriesSpec => ({
  key, label: key, colorToken: '--cb-tone-brand', fill, points: [{ day: '2026-01-01', value: 1 }],
});

describe('TimeSeries area fill', () => {
  it('draws only a series that asks for it as an area, and the rest as lines', async () => {
    const { mountTimeSeries } = await import('./time-series.chart.js');
    added.length = 0;
    await mountTimeSeries(document.createElement('div'), { series: [spec('a'), spec('b', 'area')], format: String }, palette);
    expect(added.map((one) => one.kind)).toEqual(['line', 'area']);
  });

  it('fills an area with its own colour at reduced alpha, fading to nothing', async () => {
    const { mountTimeSeries } = await import('./time-series.chart.js');
    added.length = 0;
    await mountTimeSeries(document.createElement('div'), { series: [spec('a'), spec('b', 'area')], format: String }, palette);
    expect(added[1]?.applied[0]).toMatchObject({
      lineColor: 'rgb(40, 50, 60)', topColor: 'rgba(40, 50, 60, 0.28)', bottomColor: 'rgba(40, 50, 60, 0)',
    });
    expect(added[0]?.applied[0]).toMatchObject({ color: 'rgb(10, 20, 30)' });
  });

  it('draws every series as a line when none states a fill', async () => {
    const { mountTimeSeries } = await import('./time-series.chart.js');
    added.length = 0;
    await mountTimeSeries(document.createElement('div'), { series: [spec('a', 'none'), spec('b')], format: String }, palette);
    expect(added.map((one) => one.kind)).toEqual(['line', 'line']);
  });
});
