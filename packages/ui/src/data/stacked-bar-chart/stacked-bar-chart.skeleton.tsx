import { cn } from '../../lib/cn.js';

export interface StackedBarChartSkeletonProps {
  height?: number;
  label?: string;
  className?: string;
}

/** Holds the chart's geometry while the readings load, so the page does not jump when they land. */
export function StackedBarChartSkeleton({ height = 240, label = 'Loading chart', className }: StackedBarChartSkeletonProps) {
  return <div className={cn('cb-stacked', 'cb-stacked--skeleton', className)} role="status" aria-label={label}>
    <div className="cb-stacked__legend" aria-hidden="true"><span className="cb-stacked__skeleton-fill" /></div>
    <div className="cb-stacked__plot cb-stacked__skeleton-fill" style={{ height }} aria-hidden="true" />
  </div>;
}
