# Third-party notices

`@ceebee/ui` includes software from the projects below. Most are MIT-licensed; the one Apache-2.0
dependency names its licence in its own section.

## Ant Design

Copyright © 2015-present Ant UED

`@ceebee/ui/client` re-exports the Ant Design 6.6.1 runtime, themed by Ceebee's Tokens and Skins.
Ant Design is licensed under the MIT License, and its copyright notice is retained here.

The documentation's examples are vendored verbatim from Ant Design 6.6.1 at commit
`164a310f742f801c49b3ff748b2823d5596104bd`, differing only by the client directive and the
`@ceebee/ui/client` import path. `docs/component-sources.json` records the lineage per component.

## @ant-design/icons

Copyright © 2015-present Ant UED

Icon components come from `@ant-design/icons` 6.x, a peer dependency. It is licensed under the MIT
License.

## React Flow (@xyflow/react)

Copyright © 2019-present webkid GmbH

`Diagram` and `DiagramEditor` in `@ceebee/ui/client` are built on the `@xyflow/react` 12.11.6 runtime,
a dependency. Its base stylesheet is included in `styles.css`, and its appearance is set by Ceebee's
Tokens. React Flow is licensed under the MIT License, and its copyright notice is retained here.

## dayjs

Copyright © 2018-present iamkun

Date and time components use `dayjs` 1.11.18 as their date engine. It is licensed under the MIT
License.

## SVAR React Gantt

Copyright © 2025 XB Software Sp. z o.o

`Schedule` in `@ceebee/ui/client` draws its grid and bars with `@svar-ui/react-gantt` 2.8.0, a
dependency. Its base stylesheet is included in `styles.css`, and its appearance is set by Ceebee's
Tokens through the substrate's `--wx-*` custom properties. It is licensed under the MIT License, and
its copyright notice is retained here.

The package manifest carries `"productTrial": true`, but that is build metadata: the published licence
is MIT, there is no runtime licence key, and no trial watermark is present in the bundle. Its **PRO**
edition gates other features — vertical markers, critical path, baselines, auto-scheduling — and
`Schedule` does not use them; see the component's documentation page for what the free build does not
draw.

## @dnd-kit

Copyright © 2021, Claudéric Demers

`Board` in `@ceebee/ui/client` uses `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0 and
`@dnd-kit/utilities` 3.2.2 as its drag-and-drop runtime. They are licensed under the MIT License.

## Lightweight Charts™

Copyright © 2023 TradingView, Inc.

`ProgressCurve` in `@ceebee/ui/client` draws its canvas with `lightweight-charts` 5.2.1, a
dependency loaded on demand. It is licensed under the **Apache License, Version 2.0**; a copy is in
the package at `node_modules/lightweight-charts/LICENSE`, and the attribution is retained here
rather than painted into a consumer's chart, where the library's `attributionLogo` option is turned
off.

## Apache ECharts

Copyright 2017-2026 The Apache Software Foundation

`WaterfallChart`, `HeatmapChart`, `ComboChart` and `StackedBarChart` in `@ceebee/ui/client` draw their SVG with `echarts`
6.1.0, a dependency loaded on demand, registering only the bar, line or custom chart, grid, tooltip and
SVG renderer modules. ECharts is licensed
under the **Apache License, Version 2.0**; its licence and NOTICE are in the package at
`node_modules/echarts/LICENSE` and `node_modules/echarts/NOTICE`.

ECharts depends on `zrender` 6.1.0, its 2D rendering engine, which is licensed under the
**BSD 3-Clause License** (Copyright (c) 2017, Baidu Inc.; a copy is in the package at
`node_modules/zrender/LICENSE`).

## react-organizational-chart

Copyright (c) 2020 Daniel Hauser

`OrgChart` uses `react-organizational-chart` 2.2.1 for nested-list layout and hierarchy connectors.
The dependency is MIT-licensed. Ceebee supplies token values, cards and native-button branch
disclosure; it does not reproduce the dependency's connector geometry.

## React Data Grid

Worksheet uses the pinned react-data-grid 7.0.0-beta.57 runtime and its base stylesheet.
Keyboard navigation, grid accessibility, selection and cell editing remain upstream-owned.
The package is MIT licensed; its exact published copyright and license follow.

The MIT License (MIT)

Original work Copyright (c) 2014 Prometheus Research
Modified work Copyright 2015 Adazzle

For the original source code please see https://github.com/prometheusresearch-archive/react-grid

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## CodeMirror 6 and Lezer highlighting

`@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language` and
`@lezer/highlight` power ExpressionEditor. License: MIT.
CodeMirror: Copyright (C) 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others.
Lezer highlighting: Copyright (C) 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others.
Source: https://code.haverbeke.berlin/codemirror and https://github.com/lezer-parser/highlight.


Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
