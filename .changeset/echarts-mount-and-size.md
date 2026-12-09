---
"@ceebee/ui": patch
---

Fix `WaterfallChart` and `HeatmapChart` (and the new charts) staying blank when React runs an effect twice in development: a mount cleaned up while ECharts loaded no longer creates an instance the next mount then loses. Load only the ECharts parts each chart uses, so a bundler drops the rest; a single-file page that draws these charts shrank by about half a megabyte. On a shared axis, `ComboChart` now lowers the axis below zero when the line goes there, instead of drawing those points off the plot.
