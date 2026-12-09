---
"@ceebee/ui": minor
---

Add `WaterfallChart` to `@ceebee/ui/client`: a running total built from signed changes and stated totals, with bars that float from where the previous step ended and cross zero when the total goes negative. An unknown change is never drawn as zero and leaves later changes unknown until the next stated total. It is drawn with Apache ECharts, loaded on demand when the chart mounts, and ships a legend, an always-present accessible table, a forced-colors rendering, reduced-motion support and a `WaterfallChart.Skeleton`.

Add `HeatmapChart` to `@ceebee/ui/client`: a grid of readings coloured along a scale from the surface colour to a chosen tone, with unknown readings and missing cells drawn as neutral dashed cells rather than as the low end of the scale. It is drawn with the same on-demand Apache ECharts runtime and ships a legend, an always-present accessible table, a forced-colors rendering, reduced-motion support and a `HeatmapChart.Skeleton`.
