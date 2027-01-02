<!-- Generated from docs/components/chart.md by `NSH_UI_WRITE=1 cargo test --test skill`: edit that file, not this one. -->

# Chart

## Usage

**Charts are off until an app turns them on.** `Chart` and its parts are the library's Cargo feature `chart`:

```sh
nsh add github:native-shell/nsh-ui --rev main --features chart
```

They are newer than release `0.3.0`: until the next one they come from the default branch, and from then on
`nsh add nsh-ui --features chart` takes them. `nsh.json` lists `"features": ["chart"]` in the library's entry; a
Rust crate says `features = ["chart"]` in its dependency. Without it a build stops at the import, "`nsh-ui` has no export `Chart`", and Rust finds no `chart` in `nsh_ui`.

- How values change along something: visits by month, a measured line beside a forecast, a load read every second.
- Comparing groups: bars side by side, stacked, or lying across when the names are long.
- Choosing on the chart itself: a stretch of days (`ChartBrush`), a goal to set (`ChartReferenceLine` with `draggable`).
- Holding the values against one: a target, a limit, an average (`ChartReferenceLine`).
- Going into a value: a year's months, each opening into its days (`drilldown`).
- One answer to see at a glance, with the rest as its background: the best month or the newest value as it is, another
  row or a whole series with `ChartHighlight`.
- Search terms: chart, graph, plot, line chart, area chart, bar chart, column chart, histogram, stacked, time series,
  sparkline, real-time chart, streaming chart, dashboard, statistics, analytics, brush, range selection, reference line,
  goal, target, threshold, limit, average line, end label, last value, drilldown, drill down, morphing, animated chart,
  highlight, focus, emphasis, spotlight, peak, maximum.

## When not to use

| Need | Use instead |
|---|---|
| One value of a whole (a quota, an upload) | [Progress](progress.md) |
| Exact values to compare or copy | [Table](table.md), [DataTable](data-table.md) |
| A range chosen over a small histogram in a form | [Slider](slider.md) with `histogram` |
| Shares of a whole, a radar, a scatter, a heat map, a tree map | Not covered yet: `nsh/base/plot`'s `Pie`, `RadialLine`, `Dot`, `Cell`, `Treemap` with the app's look |
| Two scales of values on one chart | Not covered yet: `nsh/base/plot` with `y2Scale` |

Not covered yet, and left out on purpose: pies and rings, radar and radial charts, scatter charts, combined value
scales, zooming.

## API

`Chart`, the rows, and what its parts share:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `data` | `data` | `object[]` / `Rows` | required | The rows, a field per series and one for `x` |
| `x` | `x` | `keyof T \| ((d: T, index: number) => string)` / `RowText` | `"x"` | What each row is along their axis: a field with a name or a date's text, or a function giving one (in Rust of the row's index: `Rows` made in Rust hold numbers only). On a `linear` scale and while `live`, a field with a number |
| `series` | `series` | `ChartSeries[]` | required | `{ key, label }`: a field of the rows, and what the legend and the tooltip call it. Its place gives its shade, or its color |
| `variant` | `variant` | `ChartVariant` | `"default"` | `"default"`: the marks in shades of `chart-highlight`, and its full color on what matters ("Highlight"). `"colored"`: each series in a color of its own, without a light |
| `layout` | `layout` | `Axis` | `"horizontal"` | Which way the rows go: `"horizontal"`, from left to right, with the bars standing up; `"vertical"`, from top to bottom, with the bars lying across. `"vertical"` is for bars only |
| `xScale` | `x_scale` | `Scale \| null` | by the marks | The scale along the rows, `nsh/base`'s |
| `yScale` | `y_scale` | `Scale \| null` | round values | The scale of the values: `linear`, with its `domain` or `reverse` |
| `format` | `format` | `((value: number) => string) \| null` / `ChartFormat` | the number | The text of a value, on the axis, in the tooltip, on a bar, in `ChartEndLabel` and on a reference line. Without it, the number as it is, its thousands grouped; an axis's own values have the decimals its steps need |
| `live` | `live` | `boolean` | `false` | The rows are a stream on a numeric `x`: the view follows the newest. Turned off again, it holds the rows it shows |
| `window` | `window` | `number \| null` | — | How much of `x` a live chart shows, in `x`'s units; the value scale then holds the rows in view. Without it, every row but the oldest, which leaves past the edge |
| `rowKey` | `row_key` | `keyof T \| null` | the row's text by `x` | The field that says which row is which when the data, the order or the marks change: its text, or its number ("Morphing") |
| `animated` | `animated` | `boolean` | `true` | Whether the marks move to a change; `false` shows it at once ("Morphing") |
| `interactive` | `interactive` | `boolean` | `true` | Whether the pointer, a finger and the keys show a row |
| `accessibilityLabel` | `accessibility_label` | `string \| null` | — | What screen readers call the chart |
| `crossLineClass` / `crossLineStyle` | `cross_line_class` / `cross_line_style` | | — | The line, or on bars the band, at the row |
| `class` / `style` | `class` / `style` | | — | The chart: its height (`h-44`), margins; merged last |
| `children` | `.child(..)` | elements | — | The parts |

| Event | Payload | When |
|---|---|---|
| `onHoverChange` | `{ index: number \| null }` | The pointer, a finger, the keys or a screen reader came to another row, its index in `data`; `null` when they leave |

For "Drilldown":

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `drilldown` | `drilldown` | `((path: string[]) => T[] \| null) \| null` / `ChartDrilldown` | — | The rows inside the row at `path`, with the fields of `data`. `null`: not loaded yet. `[]`: nothing inside, the row does not open |
| `drilldownPath` | `drilldown_path` | `string[] \| null` | — | The keys of the open rows, the outermost first; `[]` shows `data` (controlled) |
| `defaultDrilldownPath` | `default_drilldown_path` | `string[]` | `[]` | The rows open at first, while `drilldownPath` is left out |

| Event | Payload | When |
|---|---|---|
| `onDrilldownPathChange` | `{ drilldownPath: string[], reason: ChartDrilldownReason }` | The user opened a row or went back. `reason`: `"press"` (a pointer, a finger, a screen reader's action), `"key"` (Return) or `"cancel"` (Escape, Android's Back, a screen reader's action for back) |

With a row open, `onHoverChange`'s index is one of the rows shown, not of `data`; `drilldownPath` says which they are.

`ChartGrid`, lines across at round values:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `ticks` | `ticks` | `number \| null` | the axis's | About how many lines |
| `lineClass` / `lineStyle` | `line_class` / `line_style` | | — | The lines: `stroke-*` |

`ChartAxis`, the labels along an edge:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `placement` | `placement` | `Placement` | `"bottom"` | The edge: `"bottom"`, `"top"`, `"left"`, `"right"` |
| `ticks` | `ticks` | `number \| null` | 5 for values, as many names as fit | About how many labels |
| `tickValues` | `tick_values` | `number[] \| null` | — | The values themselves; along the rows, their indices. One without a row, or off the scale, is left out |
| `format` | `format` | `((value: number, index: number) => string) \| null` / `ChartTickFormat` | the chart's, or `x` | The text of a label, of its value (along the rows, the row's index; on a `linear` scale, its `x`) and its place among the ticks |
| `labelClass` / `labelStyle` | `label_class` / `label_style` | | — | The labels |

`ChartLine`, a line through each series' values:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `seriesKey` | `series_key` | `string \| null` | every series | The series it draws |
| `curve` | `curve` | `Curve` | `"natural"` | `"natural"`, `"linear"` or `"stepAfter"` |
| `dot` | `dot` | `boolean` | `false` | A dot on each point. A series with a single value always has one |
| `variant` | `variant` | `ChartLineVariant` | `"default"` | `"default"`, or `"dashed"`: a forecast, a comparison |
| `lineClass` / `lineStyle` | `line_class` / `line_style` | | — | The line: `stroke-*` |
| `dotClass` / `dotStyle` | `dot_class` / `dot_style` | | — | The dots |
| `hoverDotClass` / `hoverDotStyle` | `hover_dot_class` / `hover_dot_style` | | — | The dot at the row, with a `ChartTooltip` |

`ChartArea`, a line over its fill, alone or piled up:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `seriesKey` | `series_key` | `string \| null` | every series | The series it draws |
| `curve` | `curve` | `Curve` | `"natural"` | As `ChartLine`'s |
| `stack` | `stack` | `string \| null` | — | Areas with the same one pile up |
| `variant` | `variant` | `ChartAreaVariant` | `"default"` | `"default"`, fading toward the bottom, or `"solid"` |
| `backgroundClass` / `backgroundStyle` | `background_class` / `background_style` | | — | The fill: `bg-*` |
| `lineClass` / `lineStyle` | `line_class` / `line_style` | | — | The line on top: `stroke-*` |
| `hoverDotClass` / `hoverDotStyle` | `hover_dot_class` / `hover_dot_style` | | — | The dot at the row, with a `ChartTooltip` |

`ChartBar`, a bar for each value, side by side or piled up:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `seriesKey` | `series_key` | `string \| null` | every series, side by side | The series it draws |
| `stack` | `stack` | `string \| null` | — | Bars with the same one pile up |
| `label` | `label` | `boolean` | `false` | The value at each bar's end, the total at a stack's; left out where it does not fit |
| `variant` | `variant` | `ChartBarVariant` | `"default"` | `"default"`, or `"segmented"`: cut into even pieces |
| `barClass` / `barStyle` | `bar_class` / `bar_style` | | — | The bars: `fill-*` |
| `labelClass` / `labelStyle` | `label_class` / `label_style` | | — | The values |

`ChartTooltip`, the row's name and values beside the pointer:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `placement` | `placement` | `ChartTooltipPlacement` | `"pointer"` | `"pointer"`, beside the pointer wherever it is in the plot, over a finger, and for the keys beside the row's value; or `"top"`, at the plot's top beside the row |
| `nameClass` / `nameStyle` | `name_class` / `name_style` | | — | The row's name |
| `swatchClass` / `swatchStyle` | `swatch_class` / `swatch_style` | | — | A series' color |
| `labelClass` / `labelStyle` | `label_class` / `label_style` | | — | A series' name |
| `valueClass` / `valueStyle` | `value_class` / `value_style` | | — | Its value |
| `children` | `.child(..)` | elements | — | Content in place of the name and values, for the row `onHoverChange` reported |

`ChartLegend`, the series' names beside their colors:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `placement` | `placement` | `ChartLegendPlacement` | `"bottom"` | `"bottom"` or `"top"` |
| `class` / `style` | `class` / `style` | | — | The row of names, which the chart draws beside the plot |
| `swatchClass` / `swatchStyle` | `swatch_class` / `swatch_style` | | — | A series' color |
| `labelClass` / `labelStyle` | `label_class` / `label_style` | | — | A series' name |

`ChartEndLabel`, each series' newest value in a tag at the right edge, beside its mark's end: in a stack, on top of what
lies under it:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `dotClass` / `dotStyle` | `dot_class` / `dot_style` | | — | The dot on the newest point |
| `tagClass` / `tagStyle` | `tag_class` / `tag_style` | | — | The tag, a tint of the series' color |
| `labelClass` / `labelStyle` | `label_class` / `label_style` | | — | The value in it |

`ChartHighlight`, which row or series is lit, and how it looks:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `row` | `row` | `string \| null` | the row with the highest value; the newest where a `ChartEndLabel` says it, or while `live` | The row that is lit while the user is on none, by its key: what `rowKey` says, or its text by `x`, as in `drilldownPath`. A key that none of the rows shown has counts as left out, so a level opened by `drilldown` lights its own highest |
| `scope` | `scope` | `ChartHighlightScope` | `"row"` | `"row"`: the light is on one row. `"series"`: it runs along one series, and the others stay as they are |
| `seriesKey` | `series_key` | `string \| null` | every series; with `scope="series"` the first | The series the light falls on. With `scope="series"`, the one that is lit while the pointer is on no other |
| `lineClass` / `lineStyle` | `line_class` / `line_style` | | — | The line from a point down to the plot's end: `bg-*` |
| `dotClass` / `dotStyle` | `dot_class` / `dot_style` | | — | The dot on the point |
| `tagClass` / `tagStyle` | `tag_class` / `tag_style` | | — | The tag at the lit mark |
| `nameClass` / `nameStyle` | `name_class` / `name_style` | | — | The row's name in it, over lines and areas |
| `valueClass` / `valueStyle` | `value_class` / `value_style` | | — | The value in it |

A chart without a `ChartHighlight` has the same light at its defaults ("Highlight"); in a `colored` chart one lights
nothing and logs one warning.

`ChartBrush`, a stretch of the rows between two ends to drag:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `value` | `value` | `[start: number, end: number] \| null` / `ChartBrushValue` | — | The first and the last row, by their indices, in either order (controlled) |
| `defaultValue` | `default_value` | `[start: number, end: number] \| null` | every row | The rows at first, while `value` is left out |
| `onChange` | `on_change` | event `{ value }`: `[start: number, end: number]` | — | The user moved it: a drag, a key, a screen reader's action |
| `onChangeEnd` | `on_change_end` | event `{ value }`: `[start: number, end: number]` | — | The user let go, or a key moved it |
| `lineClass` / `lineStyle` | `line_class` / `line_style` | | — | The line at each end: `bg-*`, `w-*` in whole points, so that it is as wide wherever it stands |
| `thumbClass` / `thumbStyle` | `thumb_class` / `thumb_style` | | — | The handle on it |

`ChartReferenceLine`, a line at a value, named in a tag beside the plot, for the user to drag if the app says so:

| TSX | Rust | Type | Default | Description |
|---|---|---|---|---|
| `value` | `value` | `number \| null` | — | Where it is (controlled) |
| `defaultValue` | `default_value` | `number \| null` | — | Where it is at first, while `value` is left out. Without either, a draggable line starts at the scale's end, and one that stands still is not drawn |
| `draggable` | `draggable` | `boolean` | `false` | The user moves it: by its tag with a pointer or a finger, by the keys, and by a screen reader's actions |
| `step` | `step` | `number \| null` | a tenth of a tick | What a drag and a key move it by |
| `label` | `label` | `string \| null` | — | What it is called, before its value |
| `onChange` | `on_change` | event `{ value }`: `number` | — | The user moved it: a drag, a key, a screen reader's action |
| `onChangeEnd` | `on_change_end` | event `{ value }`: `number` | — | The user let go, or a key moved it |
| `lineClass` / `lineStyle` | `line_class` / `line_style` | | — | The line: `stroke-*` |
| `tagClass` / `tagStyle` | `tag_class` / `tag_style` | | — | The tag, which is the handle of a draggable line |
| `labelClass` / `labelStyle` | `label_class` / `label_style` | | — | The words in it |

### Parts

| Part | Of | What | Customize with |
|---|---|---|---|
| root | `Chart` | The chart, as wide as its parent and `chart-height` tall | `class` / `style` |
| crossLine | `Chart` | The line or band at the row | `crossLineClass` / `crossLineStyle` |
| line | `ChartGrid`, `ChartLine`, `ChartArea`, `ChartReferenceLine`, `ChartBrush`, `ChartHighlight` | What is drawn as a line | `lineClass` / `lineStyle` |
| label | `ChartAxis`, `ChartBar`, `ChartTooltip`, `ChartLegend`, `ChartEndLabel`, `ChartReferenceLine` | A text | `labelClass` / `labelStyle` |
| dot, hoverDot | `ChartLine`, `ChartArea`, `ChartEndLabel`, `ChartHighlight` | A point's dot, the one at the row | `dotClass`, `hoverDotClass` and their styles |
| background | `ChartArea` | The fill | `backgroundClass` / `backgroundStyle` |
| bar | `ChartBar` | The bars | `barClass` / `barStyle` |
| root | `ChartTooltip` | The box | `class` / `style` |
| name, value | `ChartTooltip`, `ChartHighlight` | The row's name, a series' value | `nameClass`, `valueClass` and their styles |
| root | `ChartLegend` | The row of names | `class` / `style` |
| swatch | `ChartTooltip`, `ChartLegend` | A series' color | `swatchClass` / `swatchStyle` |
| tag | `ChartEndLabel`, `ChartReferenceLine`, `ChartHighlight` | The newest value's tag; the line's, which is the handle of a `draggable` one; the lit mark's | `tagClass` / `tagStyle` |
| thumb | `ChartBrush` | The handle at an end | `thumbClass` / `thumbStyle` |

The other roots (`ChartGrid`, `ChartAxis`, the marks, `ChartEndLabel`, `ChartBrush`, `ChartReferenceLine`,
`ChartHighlight`) are boxes over the plot without a look of their own.

## Examples

TSX:

```tsx
import { signal } from "nsh";
import {
  Chart, ChartArea, ChartAxis, ChartBar, ChartBrush, ChartEndLabel, ChartGrid, ChartHighlight, ChartLegend, ChartLine,
  ChartReferenceLine, ChartTooltip,
} from "nsh-ui";

const visits = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
];
const series = [
  { key: "desktop", label: "Desktop" },
  { key: "mobile", label: "Mobile" },
];

<Chart data={visits} x="month" series={series} accessibilityLabel="Visits by device">
  <ChartGrid />
  <ChartAxis placement="left" />
  <ChartAxis />
  <ChartArea stack="all" />
  <ChartTooltip />
  <ChartLegend />
</Chart>

// Bars across, their values at their ends.
<Chart data={visits} x="month" layout="vertical" series={series.slice(0, 1)} class="h-44">
  <ChartAxis placement="left" />
  <ChartBar label />
</Chart>

// The best month in the theme's color and the others in a shade of it, until the user is on another.
<Chart data={visits} x="month" series={series.slice(0, 1)}>
  <ChartAxis />
  <ChartBar />
</Chart>

// This month instead of the best.
<Chart data={visits} x="month" series={series.slice(0, 1)}>
  <ChartAxis />
  <ChartBar />
  <ChartHighlight row="Mar" />
</Chart>

// Each series in a color of its own, chart-1 and chart-2.
<Chart variant="colored" data={visits} x="month" series={series}>
  <ChartAxis />
  <ChartBar />
  <ChartLegend />
</Chart>

// One series among several.
<Chart data={visits} x="month" series={series}>
  <ChartAxis />
  <ChartArea stack="all" />
  <ChartHighlight scope="series" seriesKey="mobile" />
  <ChartLegend />
</Chart>

// A stream: the last 60 seconds, paused by `live={false}`.
const load = signal([{ t: 0, cpu: 31 }]);

<Chart data={load()} x="t" series={[{ key: "cpu", label: "CPU" }]} live window={60} format={(v) => `${v}%`}>
  <ChartAxis placement="left" />
  <ChartAxis />
  <ChartLine curve="linear" />
  <ChartEndLabel />
</Chart>

// A limit the values are held against.
<Chart data={visits} x="month" series={series}>
  <ChartAxis />
  <ChartLine />
  <ChartReferenceLine label="Limit" value={280} />
</Chart>

// A stretch of the rows, and a goal to drag.
const range = signal<[number, number]>([0, 1]);

<Chart data={visits} x="month" series={series.slice(0, 1)}>
  <ChartAxis />
  <ChartBar />
  <ChartBrush value={range()} onChange={({ value }) => range.set(value)} />
  <ChartReferenceLine draggable label="Goal" defaultValue={200} step={10} onChangeEnd={({ value }) => console.log(value)} />
</Chart>
```

Rust:

```rust
use nsh_core::{element::{RowText, Rows}, prelude::*};
use nsh_ui::{
    ChartSeries, chart, chart_area, chart_axis, chart_bar, chart_grid, chart_highlight, chart_legend, chart_tooltip,
};

let visits = Rows::from_columns(3, [
    ("desktop".into(), vec![186.0, 305.0, 237.0]),
    ("mobile".into(), vec![80.0, 200.0, 120.0]),
]);

chart()
    .data(visits.clone())
    .x(RowText::from_fn(|i| ["Jan", "Feb", "Mar"][i].into()))
    .series(vec![
        ChartSeries::new("desktop", "Desktop"),
        ChartSeries::new("mobile", "Mobile"),
    ])
    .accessibility_label("Visits by device")
    .child(chart_grid())
    .child(chart_axis().placement(Placement::Left))
    .child(chart_axis())
    .child(chart_area().stack("all"))
    .child(chart_tooltip())
    .child(chart_legend());

// This month in the theme's color, and the others in a shade of it.
chart()
    .data(visits)
    .x(RowText::from_fn(|i| ["Jan", "Feb", "Mar"][i].into()))
    .series(vec![ChartSeries::new("desktop", "Desktop")])
    .child(chart_axis())
    .child(chart_bar())
    .child(chart_highlight().row("Mar"))
```

## Tokens

What a theme file or a `ThemeScope` can set for it (types, derived defaults and values in the full spec; how tokens work in [Theming](theming.md)): `chart-height`, `chart-font-size`, `chart-axis-foreground`, `chart-axis-gap`, `chart-grid`, `chart-line-width`, `chart-bar-radius`, `chart-bar-gap`, `chart-dot-size`, `chart-highlight`, `chart-highlight-foreground`.

## Full spec

[docs/components/chart.md](https://github.com/native-shell/nsh-ui/blob/main/docs/components/chart.md) also has how it is built on `nsh/base`, its variants, sizes, states, accessibility, tokens, NSH gaps and design decisions.
