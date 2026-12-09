'use client';

import { WaterfallChart } from '@ceebee/ui/client';
import { Demo } from './demo';

const steps = [
  { id: 'revenue', label: 'Revenue', value: 120 },
  { id: 'materials', label: 'Materials', value: -45 },
  { id: 'labour', label: 'Labour', value: -30 },
  { id: 'overheads', label: 'Overheads', value: -12 },
  { id: 'profit', label: 'Profit', value: 33, kind: 'total' as const },
];
const exact = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function WaterfallChartDemo() {
  return <Demo layout="block" code={'<WaterfallChart label="Profit bridge" steps={steps}\n  format={compact} formatExact={exact.format} />'}>
    <WaterfallChart label="Profit bridge" steps={steps} format={(value) => `${value}`} formatExact={exact.format} />
  </Demo>;
}

export function WaterfallChartUnknownDemo() {
  const withGap = steps.map((step) => (step.id === 'labour' ? { ...step, value: null } : step));
  return <Demo layout="block" code={'<WaterfallChart label="Profit bridge" steps={stepsWithAnUnknownChange}\n  format={compact} formatExact={exact.format} />'}>
    <WaterfallChart label="Profit bridge with an unknown change" steps={withGap} format={(value) => `${value}`} formatExact={exact.format} />
  </Demo>;
}
