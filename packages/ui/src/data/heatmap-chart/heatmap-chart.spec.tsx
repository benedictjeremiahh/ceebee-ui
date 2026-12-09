import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { escapeHtml } from './heatmap-chart.chart.js';
import { HeatmapChart } from './heatmap-chart.js';

const rows = [{ id: 'ana', label: 'Ana' }, { id: 'ben', label: 'Ben' }, { id: 'cy', label: 'Cy' }];
const columns = [{ id: 'mon', label: 'Mon' }, { id: 'tue', label: 'Tue' }, { id: 'wed', label: 'Wed' }];
const cells = [
  { row: 'ana', column: 'mon', value: 2 },
  { row: 'ana', column: 'tue', value: 8 },
  { row: 'ben', column: 'mon', value: null },
  { row: 'cy', column: 'wed', value: 5 },
];
const exact = (value: number) => `${value} h`;

describe('HeatmapChart', () => {
  it('states every cell in an accessible table, saying unknown only for null', () => {
    render(<HeatmapChart label="Hours" rows={rows} columns={columns} cells={cells} format={String} formatExact={exact} tableLabel="Hours by person" />);
    const table = screen.getByRole('table', { name: 'Hours by person' });
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Hours', 'Mon', 'Tue', 'Wed']);
    const body = within(table).getAllByRole('row');
    expect(body[1]).toHaveTextContent('Ana2 h8 hNo reading');
    expect(body[2]).toHaveTextContent('BenUnknownNo readingNo reading');
    expect(body[3]).toHaveTextContent('CyNo readingNo reading5 h');
  });

  it('exposes its label as the accessible name of the plot', () => {
    render(<HeatmapChart label="Hours" rows={rows} columns={columns} cells={cells} format={String} />);
    expect(screen.getByRole('img', { name: 'Hours' })).toBeInTheDocument();
  });

  it('shows the scale ends with their values and the no-reading swatch, in the consumer\'s words', () => {
    const { container } = render(<HeatmapChart label="Hours" rows={rows} columns={columns} cells={cells} format={exact}
      lowLabel="Fewer" highLabel="More" emptyCellLabel="Nothing logged" />);
    const legend = container.querySelector('.cb-heatmap__legend');
    expect(legend).toHaveTextContent('Fewer 2 hMore 8 hNothing logged');
  });

  it('names the corner header in the consumer\'s words', () => {
    render(<HeatmapChart label="Hours" rows={rows} columns={columns} cells={cells} format={String} rowHeaderLabel="Person" />);
    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('Person');
  });

  it('says so when there are no rows or columns, and draws no plot or table', () => {
    render(<HeatmapChart label="Hours" rows={[]} columns={columns} cells={[]} format={String} emptyLabel="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('provides a matching skeleton', () => {
    render(<HeatmapChart.Skeleton label="Loading hours" />);
    expect(screen.getByRole('status')).toHaveAccessibleName('Loading hours');
  });
});

describe('escapeHtml', () => {
  it('neutralises markup in a label before it reaches the tooltip', () => {
    expect(escapeHtml('<b>"A" & \'B\'</b>')).toBe('&lt;b&gt;&quot;A&quot; &amp; &#39;B&#39;&lt;/b&gt;');
  });
});
