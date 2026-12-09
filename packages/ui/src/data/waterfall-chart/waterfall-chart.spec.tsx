import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { escapeHtml } from './waterfall-chart.chart.js';
import { WaterfallChart } from './waterfall-chart.js';

const steps = [
  { id: 'revenue', label: 'Revenue', value: 120 },
  { id: 'materials', label: 'Materials', value: -45 },
  { id: 'labour', label: 'Labour', value: null },
  { id: 'profit', label: 'Profit', value: 33, kind: 'total' as const },
];
const exact = (value: number) => `$${value}`;

describe('WaterfallChart', () => {
  it('states every step, its kind and its running total in an accessible table', () => {
    render(<WaterfallChart label="Profit bridge" steps={steps} format={String} formatExact={exact} tableLabel="Bridge steps" />);
    const rows = within(screen.getByRole('table', { name: 'Bridge steps' })).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('RevenueIncrease$120$120');
    expect(rows[2]).toHaveTextContent('MaterialsDecrease$-45$75');
    expect(rows[3]).toHaveTextContent('LabourUnknownUnknownUnknown');
    expect(rows[4]).toHaveTextContent('ProfitTotal$33');
  });

  it('exposes its label as the accessible name of the plot', () => {
    render(<WaterfallChart label="Profit bridge" steps={steps} format={String} />);
    expect(screen.getByRole('img', { name: 'Profit bridge' })).toBeInTheDocument();
  });

  it('names the table columns in the consumer\'s words', () => {
    render(<WaterfallChart label="Laba" steps={steps} format={String} kindColumnLabel="Jenis" changeColumnLabel="Perubahan" runningTotalLabel="Saldo berjalan" />);
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Laba', 'Jenis', 'Perubahan', 'Saldo berjalan']);
  });

  it('lists the legend words, which can be renamed', () => {
    render(<WaterfallChart label="Bridge" steps={steps} format={String} increaseLabel="Gain" decreaseLabel="Loss" totalLabel="Subtotal" />);
    const legend = screen.getByRole('list', { name: 'Bridge' });
    expect(within(legend).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Gain', 'Loss', 'Subtotal']);
  });

  it('says so when there are no steps, and draws no plot or table', () => {
    render(<WaterfallChart label="Bridge" steps={[]} format={String} emptyLabel="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('provides a matching skeleton', () => {
    render(<WaterfallChart.Skeleton label="Loading bridge" />);
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading bridge');
  });
});

describe('escapeHtml', () => {
  it('neutralises markup in a step label before it reaches the tooltip', () => {
    expect(escapeHtml('<b>"A" & \'B\'</b>')).toBe('&lt;b&gt;&quot;A&quot; &amp; &#39;B&#39;&lt;/b&gt;');
  });
});
