'use client';

import { ComboChart } from '@ceebee/ui/client';
import { Demo } from './demo';

const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((label) => ({ id: label.toLowerCase(), label }));
const bars = [{ key: 'revenue', label: 'Revenue' }, { key: 'cost', label: 'Cost' }];
const line = { key: 'margin', label: 'Margin' };
const values = {
  jan: { revenue: 120, cost: 80, margin: 33 },
  feb: { revenue: 135, cost: 90, margin: 33 },
  mar: { revenue: 150, cost: 96, margin: 36 },
  apr: { revenue: 142, cost: 101, margin: 29 },
  may: { revenue: 168, cost: 104, margin: 38 },
  jun: { revenue: 175, cost: 110, margin: 37 },
};
const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const percent = (value: number) => `${value}%`;

export function ComboChartDemo() {
  return <Demo layout="block" code={'<ComboChart label="Revenue, cost and margin" categories={months} bars={bars} line={margin}\n  values={values} format={String} formatExact={money.format}\n  lineAxis="own" formatLine={percent} />'}>
    <ComboChart label="Revenue, cost and margin" categories={categories} bars={bars} line={line} values={values}
      format={String} formatExact={money.format} lineAxis="own" formatLine={percent} />
  </Demo>;
}

export function ComboChartGapsDemo() {
  const withGap = { ...values, mar: { revenue: null, cost: 96, margin: null } };
  return <Demo layout="block" code={'<ComboChart label="Revenue, cost and margin" categories={months} bars={bars} line={margin}\n  values={valuesWithAnUnknownMonth} format={String} formatExact={money.format} />'}>
    <ComboChart label="Revenue and cost, with a gap" categories={categories} bars={bars} line={{ key: 'margin', label: 'Cost per unit' }}
      values={withGap} format={String} formatExact={money.format} />
  </Demo>;
}
