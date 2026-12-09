/**
 * Client entry: everything that animates, listens, or holds state. Published with a
 * "use client" banner so a Next app never has to add one.
 *
 * Most of this surface is the pinned Ant Design 6.6.1 runtime, themed by Ceebee's ThemeProvider and
 * Skins — see THIRD_PARTY_NOTICES.md and docs/component-sources.json for what came from where.
 */
export * from 'antd';
export { Collapse } from './data/collapse/collapse.js';
export type { CollapseProps } from './data/collapse/collapse.js';
export { Worksheet } from './data/worksheet/index.js';
export type { WorksheetCellProps, WorksheetColumn, WorksheetEditCellProps, WorksheetFocusRequest, WorksheetPasteFailure, WorksheetProps } from './data/worksheet/index.js';
export { Button } from './form/button.js';
export type { ButtonProps } from './form/button.js';
export { DatePicker } from './form/date-picker.js';
export type { DatePickerProps } from './form/date-picker.js';
export { Modal } from './overlay/modal.js';
export type { ModalLayer, ModalProps } from './overlay/modal.js';
export { Tooltip } from './overlay/tooltip.js';
export type { TooltipProps } from './overlay/tooltip.js';
export { Drawer } from './overlay/drawer.js';
export type { DrawerProps } from './overlay/drawer.js';
export { FullscreenRegion } from './overlay/fullscreen-region/index.js';
export type { FullscreenRegionLabels, FullscreenRegionProps } from './overlay/fullscreen-region/index.js';
export { FocusRecovery } from './focus/focus-recovery/index.js';
export type { FocusRecoveryProps } from './focus/focus-recovery/index.js';
export { Select } from './form/select.js';
export type { SelectProps } from './form/select.js';
export { InputNumber } from './form/input-number.js';
export type { InputNumberProps } from './form/input-number.js';
export { Tabs } from './nav/tabs.js';
export type { TabsProps } from './nav/tabs.js';
export { Pagination } from './nav/pagination.js';
export type { PaginationProps } from './nav/pagination.js';
export { Dropdown } from './nav/dropdown.js';
export type { DropdownProps } from './nav/dropdown.js';
export { Image } from './media/image.js';
export type { ImageProps, ImagePreviewGroupProps } from './media/image.js';
export { PrintDocument } from './media/print-document.js';
export type { PrintDocumentProps } from './media/print-document.js';
export { ThemeBridge } from './theme/theme-bridge.js';
export type { ThemeBridgeProps } from './theme/theme-bridge.js';
export { CeebeeAntStyleProvider } from './theme/ant-style-provider.js';
export type { CeebeeAntStyleProviderProps } from './theme/ant-style-provider.js';
export { createCeebeeAntStyleCache, extractCeebeeAntStyles } from './theme/ant-style-cache.js';
export type { CeebeeAntStyleCache } from './theme/ant-style-cache.js';

/**
 * The runtime publishes its locales as subpath modules rather than from its main entry, and
 * consumers reach them only through this entry.
 *
 * The `.js` is load-bearing. That package has no `exports` map, so an extensionless subpath resolves
 * only under a bundler; under plain Node ESM it throws ERR_MODULE_NOT_FOUND and takes this whole
 * entry with it. These four specifiers are the CommonJS files, which Node ESM loads through interop.
 * The `es/` twins look tidier and do not resolve — their own imports are extensionless too.
 */
export { default as enUSLocale } from 'antd/locale/en_US.js';
export { default as enUSDatePickerLocale } from 'antd/lib/date-picker/locale/en_US.js';
export { default as idIDLocale } from 'antd/locale/id_ID.js';
export { default as zhCNLocale } from 'antd/locale/zh_CN.js';
export { LabelsProvider, useLabels, DEFAULT_LABELS } from './lib/labels.js';
export type { Labels, LabelsProviderProps } from './lib/labels.js';

export { MotionProvider, useMotionSettings } from './motion/motion-provider.js';
export type { MotionProviderProps, MotionSettings, MotionHelpers, SpringPreset, DurationToken } from './motion/motion-provider.js';

export { ThemeProvider, useTheme } from './theme/theme-provider.js';
export type { ThemeChoice, ThemeProviderProps } from './theme/theme-provider.js';

export { CommandPalette } from './overlay/command-palette.js';
export type { CommandPaletteProps, PaletteCommand } from './overlay/command-palette.js';
export { filterCommands, groupCommands, rankCommand } from './overlay/command.util.js';
export type { Command, RankedCommand } from './overlay/command.util.js';
export { Checklist } from './onboarding/checklist.js';
export type { ChecklistProps, ChecklistTask } from './onboarding/checklist.js';

export { ToastProvider, useToast } from './feedback/toast.js';
export type { ToastProviderProps, ToastOptions, ToastPosition } from './feedback/toast.js';

export { Sidebar, TopBar } from './nav/shell.js';
export type { SidebarProps, TopBarProps, NavItem, NavSection } from './nav/shell.js';

export { Reveal, Stagger } from './motion/reveal.js';
export type { RevealProps, StaggerProps } from './motion/reveal.js';

export { StickerGroup } from './data/sticker-group/index.js';
export type { StickerGroupProps, StickerGroupSkeletonProps, StickerItem } from './data/sticker-group/index.js';
export { PanZoomCanvas } from './data/pan-zoom-canvas/index.js';
export type { PanZoomCanvasProps, PanZoomCanvasSkeletonProps } from './data/pan-zoom-canvas/index.js';
export { Board } from './data/board/index.js';
export type {
  BoardCard,
  BoardColumn,
  BoardLabels,
  BoardMove,
  BoardMoveResult,
  BoardPosition,
  BoardProps,
  BoardShape,
  BoardSkeletonProps,
} from './data/board/index.js';
export { Schedule } from './data/schedule/index.js';
export type { ScheduleEntry, ScheduleItem, UnscheduledItem, ScheduleLabels, ScheduleProps, ScheduleRow, ScheduleView, ScheduleSkeletonProps } from './data/schedule/index.js';
export { dayToDate, lateRows, lateWeightShare, sameDay, scheduleRows } from './data/schedule/index.js';
export { TimeSeriesChart, TimeSeriesChartSkeleton } from './data/time-series/index.js';
export type {
  Baseline,
  ChartPalette,
  SeriesEmphasis,
  SeriesFill,
  SeriesPoint,
  SeriesSpec,
  TimeSeriesChartProps,
  TimeSeriesChartSkeletonProps,
  ValueRange,
} from './data/time-series/index.js';
export {
  alignRows,
  asDay,
  nearestDay,
  round1,
  seriesPoints,
  seriesSpan,
  valueOn,
} from './data/time-series/index.js';
export { BalanceCurve, BalanceCurveSkeleton } from './data/balance-curve/index.js';
export type { BalanceCurveProps, BalanceCurveSkeletonProps, BalanceReading } from './data/balance-curve/index.js';
export { balanceReading } from './data/balance-curve/index.js';
export { CashFlowChart, cashFlowRows, cashFlowReading } from './data/cash-flow/index.js';
export { GroupedBarChart } from './data/grouped-bar-chart/index.js';
export type { GroupedBarChartProps, BarGroup, BarGroupSeries } from './data/grouped-bar-chart/index.js';
export { WaterfallChart, WaterfallChartSkeleton } from './data/waterfall-chart/index.js';
export type { WaterfallChartProps, WaterfallChartSkeletonProps, WaterfallStep, WaterfallKind } from './data/waterfall-chart/index.js';
export { HeatmapChart, HeatmapChartSkeleton } from './data/heatmap-chart/index.js';
export type { HeatmapChartProps, HeatmapChartSkeletonProps, HeatmapCell } from './data/heatmap-chart/index.js';
export { ComboChart, ComboChartSkeleton } from './data/combo-chart/index.js';
export type { ComboChartProps, ComboChartSkeletonProps, ComboSeries } from './data/combo-chart/index.js';
export { StackedBarChart, StackedBarChartSkeleton } from './data/stacked-bar-chart/index.js';
export type { StackedBarChartProps, StackedBarChartSkeletonProps, StackedBarSeries } from './data/stacked-bar-chart/index.js';
export type { ChartTone } from './data/chart-tones.js';
export { Sparkline, BarMini } from './data/sparkline.js';
export type { SparklineProps, BarMiniProps } from './data/sparkline.js';
export type { CashFlowChartProps, CashFlowPeriod, CashFlowRow, CashFlowReading } from './data/cash-flow/index.js';
export { ProgressCurve, ProgressCurveSkeleton } from './data/progress-curve/index.js';
export type {
  CurvePoint,
  CurveReading,
  ProgressCurveProps,
  ProgressCurveSkeletonProps,
} from './data/progress-curve/index.js';
export { curveRows, readingOn, toPoints } from './data/progress-curve/index.js';
export { Diagram, DiagramEditor, describeSelection, shapesInUse } from './data/diagram/index.js';
export type {
  DiagramEdge,
  DiagramEditorProps,
  DiagramLegendEntry,
  DiagramLink,
  DiagramSelection,
  DiagramSelectionTarget,
  DiagramNode,
  DiagramPosition,
  DiagramProps,
  DiagramRemoval,
  DiagramRenameTarget,
  DiagramAddRequest,
  DiagramPaletteItem,
  DiagramShape,
  DiagramSkeletonProps,
} from './data/diagram/index.js';

export { OrgChart, OrgChartSkeleton } from './data/org-chart/index.js';
export type { OrgChartNode, OrgChartProps } from './data/org-chart/index.js';

export { ExpressionEditor } from './form/expression-editor/expression-editor.js';
export type { ExpressionEditorProps } from './form/expression-editor/expression-editor.js';

export { DragDropProvider, DragDropHandle, DragDropTarget, DragDropStatus } from './data/drag-drop/drag-drop.js';
export type { DragDropMove, DragDropLabels, DragDropProviderProps, DropPosition } from './data/drag-drop/types.js';
