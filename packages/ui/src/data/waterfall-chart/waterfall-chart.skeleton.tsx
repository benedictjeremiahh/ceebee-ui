import { cn } from '../../lib/cn.js';

export interface WaterfallChartSkeletonProps {
  height?: number;
  label?: string;
  className?: string;
}

/** Holds the chart's geometry while the steps load, so the page does not jump when they land. */
export function WaterfallChartSkeleton({ height = 240, label = 'Loading chart', className }: WaterfallChartSkeletonProps) {
  return <div className={cn('cb-waterfall', 'cb-waterfall--skeleton', className)} role="status" aria-label={label}>
    <div className="cb-waterfall__legend" aria-hidden="true"><span className="cb-waterfall__skeleton-fill" /></div>
    <div className="cb-waterfall__plot cb-waterfall__skeleton-fill" style={{ height }} aria-hidden="true" />
  </div>;
}
