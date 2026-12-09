import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ComboChart } from './combo-chart.js';

const categories = [{ id: 'jan', label: 'Jan' }, { id: 'feb', label: 'Feb' }, { id: 'mar', label: 'Mar' }];
const bars = [{ key: 'sales', label: 'Sales' }, { key: 'cost', label: 'Cost' }];
const line = { key: 'margin', label: 'Margin' };
const values = {
  jan: { sales: 120, cost: 80, margin: 33 },
  feb: { sales: null, cost: 70, margin: null },
  mar: { sales: 150, cost: 90, margin: 40 },
};
const exact = (value: number) => `$${value}`;

describe('ComboChart', () => {
  it('states every reading in an accessible table, with unknown readings named', () => {
    render(<ComboChart label="Sales and margin" categories={categories} bars={bars} line={line} values={values}
      format={String} formatExact={exact} tableLabel="Readings" />);
    const rows = within(screen.getByRole('table', { name: 'Readings' })).getAllByRole('row');
    expect(rows[0]).toHaveTextContent('Sales and marginSalesCostMargin');
    expect(rows[1]).toHaveTextContent('Jan$120$80$33');
    expect(rows[2]).toHaveTextContent('FebUnknown$70Unknown');
  });

  it('reads the line with its own format on its own axis', () => {
    render(<ComboChart label="Sales" categories={categories} bars={bars} line={line} values={values}
      format={String} formatExact={exact} lineAxis="own" formatLine={(value) => `${value}%`} />);
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Jan$120$8033%');
  });

  it('gives each series a distinct tone in the legend, and honours a stated one', () => {
    render(<ComboChart label="Sales" categories={categories} bars={[{ ...bars[0]!, tone: 'info' }, bars[1]!]} line={line}
      values={values} format={String} />);
    const items = within(screen.getByRole('list', { name: 'Sales' })).getAllByRole('listitem');
    expect(items.map((item) => item.getAttribute('data-tone'))).toEqual(['info', 'brand', 'warning']);
  });

  it('names the plot by its label', () => {
    render(<ComboChart label="Sales and margin" categories={categories} bars={bars} line={line} values={values} format={String} />);
    expect(screen.getByRole('img', { name: 'Sales and margin' })).toBeInTheDocument();
  });

  it('says so when there are no categories, and draws no plot or table', () => {
    render(<ComboChart label="Sales" categories={[]} bars={bars} line={line} values={{}} format={String} emptyLabel="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('provides a matching skeleton', () => {
    render(<ComboChart.Skeleton label="Loading sales" />);
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading sales');
  });
});
