import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StackedBarChart } from './stacked-bar-chart.js';

const categories = [{ id: 'a', label: 'North' }, { id: 'b', label: 'South' }, { id: 'c', label: 'East' }];
const series = [{ key: 'new', label: 'New' }, { key: 'repeat', label: 'Repeat' }];
const values = {
  a: { new: 30, repeat: 20 },
  b: { new: 15, repeat: null },
  c: { new: 40, repeat: -5 },
};
const exact = (value: number) => `$${value}`;

describe('StackedBarChart', () => {
  it('states every part and the total in an accessible table', () => {
    render(<StackedBarChart label="Orders" categories={categories} series={series} values={values}
      format={String} formatExact={exact} tableLabel="Orders by region" />);
    const rows = within(screen.getByRole('table', { name: 'Orders by region' })).getAllByRole('row');
    expect(rows[0]).toHaveTextContent('OrdersNewRepeatTotal');
    expect(rows[1]).toHaveTextContent('North$30$20$50');
    expect(rows[2]).toHaveTextContent('South$15UnknownUnknown');
  });

  it('keeps a negative part in the table and says so visibly, in the consumer\'s words', () => {
    render(<StackedBarChart label="Orders" categories={categories} series={series} values={values} format={String} formatExact={exact}
      negativeLabel="Negatives are in the table" />);
    expect(screen.getAllByRole('row')[3]).toHaveTextContent('East$40$-5$35');
    expect(screen.getByRole('note')).toHaveTextContent('Negatives are in the table');
  });

  it('shows the default note only while a negative part exists', () => {
    const { rerender } = render(<StackedBarChart label="Orders" categories={categories} series={series} values={values} format={String} />);
    expect(screen.getByRole('note')).toHaveTextContent('Negative values are shown in the table only');
    rerender(<StackedBarChart label="Orders" categories={categories.slice(0, 2)} series={series} values={values} format={String} />);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('gives each part a distinct tone in turn', () => {
    render(<StackedBarChart label="Orders" categories={categories} series={[...series, { key: 'x', label: 'Other', tone: 'brand' }]}
      values={values} format={String} />);
    const items = within(screen.getByRole('list', { name: 'Orders' })).getAllByRole('listitem');
    expect(items.map((item) => item.getAttribute('data-tone'))).toEqual(['success', 'info', 'brand']);
  });

  it('names the total column in the consumer\'s words', () => {
    render(<StackedBarChart label="Orders" categories={categories} series={series} values={values} format={String} totalLabel="All" />);
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Orders', 'New', 'Repeat', 'All']);
  });

  it('says so when there are no categories', () => {
    render(<StackedBarChart label="Orders" categories={[]} series={series} values={{}} format={String} emptyLabel="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('provides a matching skeleton', () => {
    render(<StackedBarChart.Skeleton label="Loading orders" />);
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading orders');
  });
});
