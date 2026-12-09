'use client';

import { HeatmapChart } from '@ceebee/ui/client';
import { Demo } from './demo';

const rows = [{ id: 'ana', label: 'Ana' }, { id: 'ben', label: 'Ben' }, { id: 'cy', label: 'Cy' }];
const columns = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((label) => ({ id: label.toLowerCase(), label }));
const hours: Record<string, readonly number[]> = { ana: [6, 7, 8, 5, 3], ben: [4, 2, 6, 7, 1], cy: [0, 3, 5, 8, 6] };
const cells = rows.flatMap((row) => columns.map((column, index) => ({ row: row.id, column: column.id, value: hours[row.id]?.[index] ?? null })));
const hoursFormat = new Intl.NumberFormat('en', { style: 'unit', unit: 'hour', unitDisplay: 'narrow' });

export function HeatmapChartDemo() {
  return <Demo layout="block" code={'<HeatmapChart label="Hours logged" rows={rows} columns={columns} cells={cells}\n  format={hours.format} />'}>
    <HeatmapChart label="Hours logged" rows={rows} columns={columns} cells={cells} format={hoursFormat.format} />
  </Demo>;
}

export function HeatmapChartGapsDemo() {
  const withGaps = cells
    .filter((cell) => !(cell.row === 'cy' && cell.column === 'mon'))
    .map((cell) => (cell.row === 'ben' && cell.column === 'tue' ? { ...cell, value: null } : cell));
  return <Demo layout="block" code={'<HeatmapChart label="Hours logged" rows={rows} columns={columns}\n  cells={cellsWithAnUnknownAndAMissingOne} format={hours.format} tone="info" />'}>
    <HeatmapChart label="Hours logged, with gaps" rows={rows} columns={columns} cells={withGaps} format={hoursFormat.format} tone="info" />
  </Demo>;
}
