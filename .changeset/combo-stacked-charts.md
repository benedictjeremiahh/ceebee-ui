---
"@ceebee/ui": minor
---

Add `ComboChart` to `@ceebee/ui/client`: one to three bar series and a line on one category axis, with the line optionally on its own right-hand axis and formatter. An unknown reading leaves a gap or breaks the line and is never drawn as zero. It is drawn with the same on-demand Apache ECharts runtime as the other charts and ships a legend, an always-present accessible table, a forced-colors rendering, reduced-motion support and a `ComboChart.Skeleton`.

Add `StackedBarChart` to `@ceebee/ui/client`: the parts of a whole stacked per category, vertical or horizontal, with an optional total at the end of each stack. An unknown part is a gap and makes its total unknown; a negative part is not stacked, is named in a visible note and stays in the table. It uses the same on-demand Apache ECharts runtime and ships a legend, an always-present accessible table, a forced-colors rendering, reduced-motion support and a `StackedBarChart.Skeleton`.

Add an optional `fill: 'area'` to `SeriesSpec` on `TimeSeriesChart`. The series is then drawn as an area, filled with its own Token colour at reduced alpha computed at runtime, instead of a bare line. Existing charts are unchanged (`fill` defaults to `none`).
