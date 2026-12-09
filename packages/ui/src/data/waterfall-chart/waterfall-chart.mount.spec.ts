import { describe, expect, it, vi } from 'vitest';

const init = vi.fn();
vi.mock('echarts/core', () => ({ use: vi.fn(), init }));
vi.mock('echarts/charts', () => ({ BarChart: {} }));
vi.mock('echarts/components', () => ({ GridComponent: {}, TooltipComponent: {} }));
vi.mock('echarts/renderers', () => ({ SVGRenderer: {} }));

const { mountWaterfall } = await import('./waterfall-chart.chart.js');

const palette = { text: '', grid: '', surface: '', font: '', increase: '', decrease: '', total: '' };
const shape = {
  bars: [], palette, format: String, formatExact: String, animate: false,
  words: { increase: '', decrease: '', total: '', unknown: '' },
};

describe('mountWaterfall', () => {
  it('creates no chart when its effect was cleaned up while the modules loaded', async () => {
    // React runs an effect twice in development; the first mount must leave the host to the second.
    const mounted = await mountWaterfall(document.createElement('div'), shape, () => false);
    expect(mounted).toBeNull();
    expect(init).not.toHaveBeenCalled();
  });
});
