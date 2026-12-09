import { cn } from '../../lib/cn.js';

export interface HeatmapChartSkeletonProps {
  height?: number;
  label?: string;
  className?: string;
}

/** Holds the chart's geometry while the readings load, so the page does not jump when they land. */
export function HeatmapChartSkeleton({ height = 216, label = 'Loading chart', className }: HeatmapChartSkeletonProps) {
  return <div className={cn('cb-heatmap', 'cb-heatmap--skeleton', className)} role="status" aria-label={label}>
    <div className="cb-heatmap__plot cb-heatmap__skeleton-fill" style={{ height }} aria-hidden="true" />
    <div className="cb-heatmap__legend" aria-hidden="true"><span className="cb-heatmap__skeleton-fill" /></div>
  </div>;
}
