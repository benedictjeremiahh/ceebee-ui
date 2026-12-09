import { cn } from '../../lib/cn.js';

export interface ComboChartSkeletonProps {
  height?: number;
  label?: string;
  className?: string;
}

/** Holds the chart's geometry while the readings load, so the page does not jump when they land. */
export function ComboChartSkeleton({ height = 240, label = 'Loading chart', className }: ComboChartSkeletonProps) {
  return <div className={cn('cb-combo', 'cb-combo--skeleton', className)} role="status" aria-label={label}>
    <div className="cb-combo__legend" aria-hidden="true"><span className="cb-combo__skeleton-fill" /></div>
    <div className="cb-combo__plot cb-combo__skeleton-fill" style={{ height }} aria-hidden="true" />
  </div>;
}
