'use client';

import { StackedBarChart } from '@ceebee/ui/client';
import { Demo } from './demo';

const regions = ['North', 'South', 'East', 'West'].map((label) => ({ id: label.toLowerCase(), label }));
const series = [{ key: 'new', label: 'New' }, { key: 'repeat', label: 'Repeat' }, { key: 'referral', label: 'Referral' }];
const values = {
  north: { new: 30, repeat: 45, referral: 12 },
  south: { new: 22, repeat: 38, referral: 9 },
  east: { new: 41, repeat: 27, referral: 15 },
  west: { new: 18, repeat: 33, referral: 7 },
};
const orders = new Intl.NumberFormat('en');

export function StackedBarChartDemo() {
  return <Demo layout="block" code={'<StackedBarChart label="Orders by region" categories={regions} series={series}\n  values={values} format={orders.format} />'}>
    <StackedBarChart label="Orders by region" categories={regions} series={series} values={values} format={orders.format} />
  </Demo>;
}

export function StackedBarChartHorizontalDemo() {
  return <Demo layout="block" code={'<StackedBarChart label="Orders by region" orientation="horizontal" categories={regions}\n  series={series} values={values} format={orders.format} />'}>
    <StackedBarChart label="Orders by region, horizontal" orientation="horizontal" categories={regions} series={series} values={values} format={orders.format} />
  </Demo>;
}

export function StackedBarChartGapsDemo() {
  const withGaps = { ...values, south: { new: 22, repeat: null, referral: 9 }, west: { new: 18, repeat: 33, referral: -7 } };
  return <Demo layout="block" code={'<StackedBarChart label="Orders by region" categories={regions} series={series}\n  values={valuesWithAnUnknownPartAndANegativeOne} format={orders.format} />'}>
    <StackedBarChart label="Orders by region, with gaps" categories={regions} series={series} values={withGaps} format={orders.format} />
  </Demo>;
}
