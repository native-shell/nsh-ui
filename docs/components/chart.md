# Chart

Status: implemented

Lines, areas and bars over an app's rows, with axes, a grid, a tooltip and a legend, a live view that scrolls,
reference lines, and a range of the rows to brush: the library's look on `nsh/base/plot`. The marks are drawn in pale
shades of one color, and what matters has all of it.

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

## Built on

`nsh/base/plot`: the scales, the hover, its keys and what screen readers hear. The library chooses the scales, gives
each part its look, keeps the room the labels need, and draws the marks where `nsh/base`'s would be, so that a mark can
be followed from one drawing to the next ("Implementation").

| `nsh/base` | Here | Taken as it is | Named or typed otherwise | Not exposed, and why |
|---|---|---|---|---|
| `Plot` | `Chart` | `data`, `xScale`, `yScale`, `interactive`, `accessibilityLabel`, `onHoverChange({ index })`, `crossLineClass` / `crossLineStyle` | `x` also names the rows, for the axis, the tooltip and screen readers, so it takes a function giving a text, not a number | `y`: `series` names the fields. `y2Scale`, `alignTicks`: one value scale. `colorScale`: a series' place gives its shade or its color. `motion`: the library's (a live view moves evenly). `appearGeneration`: not covered yet. `dotClass`: `hoverDotClass` on the mark. `tooltipContent`, `tooltipPlacement`, `tooltipOffset`: `ChartTooltip`, beside the pointer by default (the plot's is at the `"top"`), its offsets the library's. `accessibilityValue`: the row's name and values, written by the chart |
| `Grid` | `ChartGrid` | `ticks` | — | `x`, `y`: the lines are the value axis's ticks. `scale`: one value scale |
| `PlotAxis` | `ChartAxis` | `ticks`, `tickValues`, `format`, `labelClass` / `labelStyle` | `placement` is NSH's `Placement` (the same four values) | `labelPlacement`: outside, in room the chart keeps. `scale`: one value scale. `tickClass`, `lineClass`: no marks and no line in this look; `ChartGrid` shows where values lie |
| `Line` | `ChartLine` | `curve`, `dot`, `dotClass` / `dotStyle`, `hoverDotClass` / `hoverDotStyle` | `seriesKey` for `y` | `data`, `x`: the chart's. `scale`, `color`: see `Plot` |
| `Area` | `ChartArea` | `curve`, `backgroundClass` / `backgroundStyle`, `hoverDotClass` / `hoverDotStyle` | `seriesKey` for `y1`; `stack`, `Bar`'s, for `y0` | `data`, `x`, `scale`, `color`: as `Line` |
| `Bar` | `ChartBar` | `stack`, `labelClass` / `labelStyle` | `seriesKey` for `value`; `label` is a boolean: the text is the chart's `format` | `base`: 0. `cornerRadii`: `chart-bar-radius`, at the value's end. `stagger`: with the appear. `inactiveOpacity`: the row's band is marked instead. `backgroundClass`: `barClass` paints whole and segmented bars alike |
| `Slider` | `ChartBrush`, `ChartReferenceLine` with `draggable` | `value`, `defaultValue`, `step` (the line's), `onChange({ value })`, `onChangeEnd({ value })`, `thumbClass` / `thumbStyle` (the brush's) | The line's thumb is its `tag`, which it has without `draggable` too. A brush's `value` is two row indices, the first never after the last | `min`, `max`, `axis`, `scale`: the chart's. `disabled`: a line without `draggable` stands still; a brush nobody may move is the app's own mark |

`Rule`, `Dot`, `Cell`, `Pie`, `RadialLine`, `Sankey` and `Treemap` are not used.

### Implementation

- **Every part is a child of `Chart`, in any order**; one drawn later lies over one before it. The marks, the grid, the
  axes, the tooltip and `ChartEndLabel` draw inside the plot. The legend, the brush's ends and a reference line's tag
  are drawn beside it (a plot is one element to screen readers, which would hide them), by a builder each registers
  with the chart.
- **The room around the plot** is computed from the texts of the axes and of the tags beside it, not measured after a
  layout, so the chart is laid out once. From the plot's right edge out come a right axis's labels, `ChartEndLabel`'s
  tags and the reference lines', each in a column of its own. A draggable line's keeps the room of the widest of its
  value, the scale's ends and the steps next to them, so the plot stays as it is under the drag; one that stands still
  keeps its own. While live, the room only grows.
- **A value without a `format`** is written in the fewest digits that read back as it, less what adding leaves at the end
  of a number (0.1 + 0.2 is "0.3"). From 10^15 on and under a millionth it is written with an exponent.
- **A `format` written in JavaScript** answers in the next JS turn: the chart shows then. Its texts are kept, those on
  screen always, and a label whose next text is on the way keeps the last. A part that comes later waits for its own
  texts, and the chart stays.
- **The value scale** runs over round values around what the marks draw. Areas and bars start at 0; a stack counts by
  its total. Values that are all the same lie in the middle of a tenth of their size either way; all zeros run from 0
  to 1. A reference line at rest is on it, and under a drag the scale holds still. With `window` it holds the rows in
  view and the one whose line comes in at the left edge, and moves to its next ends as the view scrolls.
- **The scale along the rows** is `point` for lines and areas, `band` with bars or with `layout="vertical"`, `linear`
  while `live`.
- **The marks are one scene** (`parts/morph/scene.rs`): what each row's bar, or point of a line, is in each series. The
  chart's rows, scales and size give it a goal; at rest the scene is at the goal, and each mark's canvas draws what the
  scene has for it. A canvas takes its fill, stroke, dash and background from its view, so the classes and styles of a
  part work on it as on `nsh/base`'s mark, and a chart at rest looks as with those.
- **Some lines and areas stay `nsh/base`'s**: those of a `live` chart, which scroll on the platform's animator; those
  with more than 4 rows to a pixel's column, of which it draws only what a pixel can show; and those whose numeric `x`
  goes back and forth. Both ways look the same.
- **Bars** are all drawn at the first `ChartBar`'s place, so that no bar of a later one hides a line between the two.
  Their order is that of `series`, whichever mark draws each. Positive values of a stack pile up from 0 and negative
  ones down, with `chart-bar-gap` between two fills.
- **A bar's `label`** is left out when it would touch one already placed, lie over another bar, or pass the chart's
  edge: from the first row on, in the order of the bars, so the same data at the same size always shows the same labels.
  Bars thinner than 2 points have none, and a value of 0, which has no bar. On a stack the label is the total of the
  row, at the stack's end.
- **A reference line, and those at a brush's ends where a label is wider than its bar,** break off at a label they would
  run through, so the number reads on any background, in every frame of a drag.
- **Segments** are about 6 points long with `chart-bar-gap` between them. A bar has as many whole ones as fit it best,
  all its own the same length: its end is where its value is, and no segment is cut.
- **A live view** moves over the usual time between two rows, evenly. The labels along it are the library's own, each
  centered on its tick at all times and cut at the plot's sides (NSH gaps 5).
- **`ChartBrush` and a draggable `ChartReferenceLine`** are `nsh/base`'s `Slider` over the plot, as long as from the
  first row to the last (or as the value scale), so its steps, keys and screen reader actions are the slider's. The
  stretch between a brush's ends is a view of its own that follows the finger (NSH gaps 3). On a `linear` scale the
  brush's slider runs over the rows' `x`: a drag snaps to the nearest row, and a key moves one row however far it is
  (NSH gaps 13). On a band scale each end is a slider of its own, out from the rows' middles by half a band, so both
  say their row's index.
- **A `ChartReferenceLine` that stands still** is no slider at all: its tag is a text at the same place, which takes no
  pointer, no touch and no focus, so what lies under it works as if it were not there.
- **What a brush lights** is drawn over the marks' shades, cut to the stretch between its ends. **What it dims** is
  masked, not painted over: each mark is in a box whose `maskImage` lets 35% through outside the ends, so a chart looks
  the same on a card as on the page. It costs a mask per mark, only while it dims. GPUI draws no masks: there the ends
  alone show it (NSH gaps 15).
- **The parts at the row** are the library's own: the plot's jump from row to row (NSH gaps 16). One animated value, the
  place along the rows, puts all of them, so they are at the same place in every frame; the platform's animator moves
  it, and nothing in the app runs per frame. They are made when a row is first reached and gone after the fade.
- **The tooltip under a pointer** has two animated values for the pointer's place: a move sets them, and nothing is laid
  out or built again until the row changes.
- **A change moves on the engine's own frames**, not on the platform's animator: marks keep their speed when another
  change comes, which the animator's values do not tell (NSH gaps 21). Each number of a mark is on a spring, and the
  labels, the grid and the reference lines take their places from the same springs in the same frame. The springs are
  solved, so the way is the same at any frame rate. The loop runs only while something moves, and asks for no frame at
  rest. On the way a line is drawn as short straight pieces, and as its curve again once nothing moves, all lines in the
  same frame.
- **Many rows**: a change of the rows costs each part one pass over them. For five series, in an optimized build on a
  desktop and without the drawing itself, live lines take about 0.7 ms at 1,000 rows and 2.5 ms at 10,000, live stacked
  areas 3 ms and 9 ms, stacked bars 1 ms and 10 ms. Up to 10,000 rows of lines, or 2,000 of stacked areas, are
  comfortable in a stream; with more, thin them out before the chart, which has fewer points than that across.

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

## Variants and sizes

| | Look |
|---|---|
| Colors | Shades of `chart-highlight`, how much of it by the series' place among those drawn alike. In light: bars and stacked areas 50, 30, 19, 13 and 9%, a single series 28%; lines 72, 46, 34, 26 and 20%, those that are not `dashed` first; the line on a stacked area 55%; the fill under an area that is not stacked from 16% to nothing. In dark up to 20 points more each. A fill has up to 30% more of what is left of a color that stands out less than 3:1 from `background`; a line or a dot of one is darker in light, and lighter in dark, until it does. What is lit has all of the color |
| `variant="colored"` | The series take `chart-1` to `chart-5` by their place. A sixth takes `chart-1` again, and so on: past five, tell them apart by their names, or draw fewer |
| `ChartLine` | `chart-line-width` (2); `dashed`: 5 on, 5 off |
| `ChartArea`, `colored` | Its color from 40% at the top to 5% at the bottom, or, `solid`, 40% throughout in light and 55% in dark, under its line |
| `ChartBar` | The fill, its value end rounded by `chart-bar-radius`; `segmented`: square pieces |
| Gaps | `chart-bar-gap` between bars side by side, between the fills of a stack and between segments |
| Tooltip | The popover's surface, its shadow a menu's |
| `ChartEndLabel` | The dot and the tag in `chart-highlight`, where the series is one that is lit. `colored`: the dot in the series' color; the tag a tint of it, 16% in light and 22% in dark, more where that would not show on `background` and on `card` (1.1:1), as with the palest and the darkest grays. The words are the series' color moved toward `foreground` until they read at 4.5:1 on the tint over both |

One size: the height is `class="h-44"`, the type `chart-font-size`.

## States

| State | Look |
|---|---|
| A row under the pointer, a finger or the keys | The light goes to that row, with its tag; with a `ChartTooltip` the tooltip is there instead of the tag |
| The same in a `colored` chart | With a `ChartTooltip`: the tooltip, a line (or the row's band behind bars) and a dot per line; without one, only `onHoverChange` |
| `interactive={false}` | None of it; no focus stop. The light stays on the row it rests on |
| No rows, or no values | The grid's lines alone, no labels of values |
| One row | A bar no wider than 64 points for each one side by side; a dot for a line or an area |
| A missing value | A line or an area joins its neighbors; a bar is left out; in a stack it counts as zero |
| Negative values | Bars grow down from 0, a stack's negative values pile down; an area fills to 0. Areas that pile up add their values as they are |
| Values outside the app's `domain` | Bars and an area's fill end at the scale's ends; a line has room for its own width past them. The same along the rows. `ChartEndLabel`'s tag rests at the end, without a dot |
| `ChartReferenceLine` outside the app's `domain` | Its line and tag rest at the end it is past, an arrow in the tag; the tag and the screen reader say its value as it is |
| `ChartReferenceLine` without a value, not `draggable` | Nothing drawn, and one warning: there is no value to show, and none the user could set |
| Bars thinner than 2 points | No labels |
| `ChartBrush` | The marks of the rows in it are lit, those outside are in their shades. In a `colored` chart, with `scope="series"` and where the lines are `nsh/base`'s (NSH gaps 25), the marks outside it, their labels too, show at 35%; the grid, the axes and whatever is behind the chart stay as they are. Both end rows are in it: over bars its ends stand at the outer edges of the end bars' bands (4 points out where the bars are apart, so that the handle covers no bar and no label), and one row is one whole band; over lines and areas, at the points |
| `ChartBrush` over fewer than two rows | No handles, nothing lit or dimmed by it |
| `ChartBar` with `live`, or on a scale that is not `band` | Nothing drawn, and one warning |
| Live | The view scrolls; paused (`live` turned off), it holds still |
| `ChartBrush`, a draggable `ChartReferenceLine`: focused | A ring on the handle |
| `ChartReferenceLine`, not `draggable` | The same line and tag; no cursor, no focus stop, no press or touch taken |

## Pointer and touch

- Desktops: the row under the pointer. Phones and tablets: a finger drawn along the rows; one drawn across them
  scrolls the page.
- A brush's ends and a draggable line's tag take a finger from `touch-target` around them, a pointer from 16 and 24
  points. A finger on one moves it, whichever way it goes (NSH gaps 26), so a brush's is around the handle alone, one
  and a half `touch-target` tall; a pointer takes an end anywhere along its line. The stretch between the ends moves
  whole.
- A line that stands still takes neither: the row under its tag or its line shows as anywhere else on the plot.
- The plot is drawn from left to right in right-to-left layouts too, as `nsh/base`'s is; the tooltip's and the
  legend's own rows follow the layout.
- With reduced motion a live view goes to each row at once.

## The tooltip's place

- **Under a pointer** it is 16 points right of it and below it, whichever row that is. Without room on a side it turns
  over to the other one, and comes back only with 12 points to spare, so a hand trembling there does not flip it.
- **Under a finger** it is 24 points over it and to its right (to its left without room there). Near the plot's top it
  is beside the finger, as high as the plot goes.
- **For the keys**, and a screen reader, it is 12 points beside the row's value, the first series' one, also while a
  pointer rests on the plot; the pointer takes it back when it moves.
- **It stays in the plot**, and off the pointer: where it is too tall to be over or under it, it is beside it, and where
  it is too wide for that, over or under, nearer than the 16 or 24 points if the plot has no more. Only one that has
  room on none of the four sides lies on the pointer: one wider and taller than half the plot, such as with values left
  unrounded in a small card (give the chart a `format`). One larger than the plot starts at its left and top.
- **`placement="top"`** keeps it at the plot's top, 12 points beside the row (with `layout="vertical"` at the right end,
  below the row).

## The row's motion

The line (or the band), the dots and the tooltip at the row are always animated:

- **They come** where they are to be: a fade of 120 ms, the tooltip growing from 95% on the side of what it is beside.
  Never from a corner of the plot or from where they were at last.
- **From row to row** the line and the dots glide for 150 ms, eased out, and when the row changes again on the way, from
  wherever they are. The dots run along their lines. The name, the values and what a screen reader hears are the new
  row's at once.
- **The tooltip is where the pointer or the finger is in every frame**, without a glide. Only turning over takes 150 ms,
  and none where it would pass over the pointer. With the keys, and at the `"top"`, it glides with the line.
- **They go** where they are, in 100 ms, with their last words; a row reached meanwhile takes over from there.
- **Live**, they stay under a pointer that rests while the rows pass there: each new row makes another one the user's,
  which `onHoverChange` says, and the line stands still, its dots on the lines going by. The row of the keys, or of a
  finger, keeps its line and dots as the view scrolls, at the marks' pace, and they go once it is past the view's edge.
  A drag of a brush or a reference line holds the row, and the tooltip.
- A line without a value in the row has no dot there. Over bars the row's whole band, in `muted`, lies behind them.
- **With reduced motion** they are there, at the next row and gone at once, without a fade, as the library's popups.

## Highlight

The marks are pale shades of one color, and its full light says what matters: the row with the highest value, until the
user is on another one. It needs no `ChartTooltip`, and takes its place in most charts with one series. A
`ChartHighlight` names another row, lights a whole series, or changes the look of it.

- **Everything is of one color**: the marks, and their swatches in the legend and the tooltip, take shades of
  `chart-highlight` ("Variants and sizes"), on `background`, which the chart is taken to stand on. `barClass`,
  `lineClass` and `backgroundClass` still win over them.
- **The light is on one row** and falls off to its sides, so what lies near it has some of it, and it runs over the
  marks as it passes instead of switching them. Bars side by side and the parts of a stack are all lit, told apart by
  how much of the color they have: 100, 70, 46, 34 and 26%. With a `seriesKey` only that one is.
- **On a line** the same line lies over the paler one in the light's color, full at the point and gone 170 points to its
  sides (less in a narrow chart), dashes kept; under an area it shines into the fill, from the point, or where areas are
  stacked across all of them, told apart as a stack's bars are. At the point are a dot, and a line down to the plot's
  end.
- **A line over a lit bar** is in `chart-highlight-foreground` where it is over it: in the light's color it would be gone
  there.
- **A dashed line is not lit**: a comparison or a forecast is not the answer. It is in the rows where no other line has
  a value, so a forecast can be read past the last measured row, and with a `seriesKey` of its own.
- **The highest mark is the answer**: on a reversed `yScale`, where less is higher, the lowest value.
- **The tag** is words alone while the light rests, in `foreground` on `background`, and on the light's own color while
  the user is on a row, as a page may have many charts and one pointer. `tagClass` and `tagStyle` hold for both. It says
  the value of the highest mark that is lit in the row, over lines and areas the row's name before it, as their axis
  names few rows; not where the rows are numbers on a scale of their own, a stream's seconds say. It is above the mark,
  7 points from a bar and 20 from a point, or from the highest that the point's line is under the tag, so it covers no
  peak beside the point; and it is inside the plot at its sides, clear of the axes there. The room it needs is kept
  above the plot, so nothing moves while the light does. With `layout="vertical"` it is past the bar's end, in room the
  value scale keeps, or inside it where the app's own `domain` leaves none. Above a stack it says the total, or with a
  `seriesKey` that series' value.
- **Beside a `ChartTooltip`** the tag is there at rest, and fades while the user is on a row: the tooltip says the same.
  The tag comes back with its light.
- **Where a `ChartBar` has `label`** there is no tag over the bars: the lit row's labels are in `foreground` and medium,
  the others in `muted-foreground`.
- **The axis's label of the lit row** is in `foreground`.
- **`scope="series"`** lights a whole series: `seriesKey`, or the first. Over the plot it goes to the series under the
  pointer, the fill there or else the nearest line, and each fades into the other. At rest there is no tag; on a row it
  says that series' value there.
- **With a `ChartEndLabel`** the newest value is the answer: its dot and its tag take the light's color, and nothing
  else is lit until the user is on a row, or a `ChartHighlight` names one.
- **While `live`** it is the answer too, and where there is no `ChartEndLabel` the dot and the tag are at the newest
  row. There is no light along the lines (NSH gaps 25).
- **With a `ChartBrush`** the rows in it are the answer: a line is lit from end to end of the stretch, so is an area's
  fill, and every bar in it, several series told apart as the bars of one row are. Nothing else is lit and there is no
  tag until the user is on a row.
- **The swatch of the lit series** in the legend and the tooltip takes the light's color with `scope="series"`, so that
  they say which one it is.

Its motion is one spring (stiffness 210, damping 26): the light, the dot, the line and the tag share its value, so they
are at one place in every frame, and it turns around on the way with the speed it has. It is at the marks where they
are now: when the values, the order or the rows change, it goes with its mark in the same frame ("Morphing"), and the
parts a row opens into come out lit and cool as they spread. At rest it asks for no frame. With `animated={false}` and
with reduced motion it is there at once.

## Drilldown

A row opens into the rows inside it: a month into its days, a day into its hours.

```text
<Chart data={months} x="name" series={series} drilldown={rowsIn(loaded())}
  drilldownPath={path()} onDrilldownPathChange={(e) => path.set(e.drilldownPath)}>
  <ChartBar />
</Chart>
<If when={path().length > 0}>
  <Button onPress={() => path.set(path().slice(0, -1))}>Back</Button>
</If>

// The rows that are here, by path; a new function each time some arrive.
const rowsIn = (loaded: Record<string, Row[]>) => (path: string[]) => loaded[path.join("/")] ?? null;
```

With every row at hand it is a plain function: `drilldown={([month, day]) => (day ? hours(month, day) : days(month))}`.

- **`data` is always the outermost level.** The rows of every level have the same `series`, `x` and `format`. A key
  counts within its level: day "1" of two months are two rows. Equal keys in one level are told apart by their order.
  In Rust a function for `x` names the rows shown only: with one, and no `rowKey`, a path that is set is taken as it is,
  and an open row is called by its key.
- **What is asked, and when.** `drilldown` is asked for the open path and for the row the user is on, not for every
  row. A function written in JavaScript answers in the next JS turn, as `format` does.
- **Loading.** A signal read inside the function is not followed, as with every function prop (NSH gaps 19). Read it in
  the attribute, `drilldown={rowsIn(loaded())}`: each change of it gives the chart a new function, which it asks again. A
  function written in Rust may read signals itself. Until the rows are there the row stays whole and hovered, and it
  opens when they come. If the path changed meanwhile, or the user pressed another row or Escape, late rows open
  nothing. A chart that starts with a row open shows once its function has answered: with `null`, on the level around.
- **A path that leads nowhere** (an unknown key, `[]`, or `null` for now) shows the deepest level that is known, and
  emits nothing. Setting `drilldownPath` never emits.
- **Going back.** One Escape is one level, whichever row the user is on. At the outermost level Escape leaves the row,
  as without `drilldown`, and Android's Back is the app's; with rows open in several charts it is of the one that came
  last. **The chart draws no control for back: the app does**, since touch has no Escape.
- **The row the user is on** in the rows that come: under the mouse the one there, for the keys and a screen reader the
  first one, or on the way back the row they came out of, and none for a finger that is up.
- **A press on the plot** is the chart's while it has a `drilldown`, also on a row that does not open. Without one it goes
  to what is around the chart.
- **`interactive={false}`**: nobody opens a row; `drilldownPath` still does.
- **`live`**: no drilldown, and one warning.
- **What the app gives per level**: a `domain`, a `ChartReferenceLine` and `tickValues` are about one level's values or
  indices. A month's target over its days widens the scale until the days are flat: show it on its own level only.
- **`ChartBrush`** counts the rows shown. One that keeps its own value has it on the level it was set on, and covers
  every row of another; a value of the app's is the app's to change. A press on its stretch opens the row there, a drag
  moves the stretch.

## Morphing

A mark is known by its row's key and its series. It keeps that identity, moves from wherever it is with the speed it has,
and another change may come at any moment on its way. All that an app changes in one turn is one change.

| Change | What is seen |
|---|---|
| A row opens, bars | Its bar cracks into the parts, which spread along the axis; its neighbors move out |
| A row closes | The parts gather into the bar they came from, over several levels at once too |
| Other values, another order, rows that come and go | Each bar goes to its place, one after the other from the first row on; a new one grows from the base line, one that leaves goes back to it. One that changes its sign goes through 0 |
| The same, on a line | The line bends to its new values. Its points never pass each other: in another order each place takes the value of the row that is there now. A new point starts on the line, one that leaves ends on it |
| Another `curve` | The line bends over to it |
| `ChartBar`, `ChartLine` and `ChartArea` in place of each other | Bars become the points of the line, and back |
| `stack` set or left out | The bars pile up, or stand side by side |
| A series that comes or goes | A new one's bars grow from the base line, its line comes with the picture. One that goes is gone at once, and the bars beside it close the gap |
| The value scale | Its lines and labels, the reference lines, the end labels and the bars' labels move with the marks: what stands at a value is there in every frame, and a line breaks off where a bar's label is by now |
| The rows' names | Each stays under its row; one without room fades |
| Another size of the chart, `live` | None: the marks are in place at once, or scroll as they do |
| `variant`, `dot`, a class, a color, `ChartBrush`'s ends | None: they are looks, or the user's |

- **The first rows** are there at once, also when they come after the chart.
- **The row the user is on** keeps its index. Its line, its dots and its tooltip go with its marks, the dots along the
  line; with another row at the same index they go from where they are to that one's place.
- **Under a drag** a reference line is where the hand is.
- **Out of sight**, in the background, scrolled out of the window or without a size, a change is there at once.
- **A line with more than four rows to a pixel's column**, and one that goes back and forth along a `linear` scale, change
  at once: no point of the one can be told from the next, and the other has no one height at a place.
- **More than 250 dots** are one drawing on their way and views again once they rest, which looks the same: so many views
  would not keep up. With a `dotClass` or a `dotStyle` they stay views, as only a view takes those, and a thousand of
  them may miss frames.
- **An end label** goes with the end of its mark; when another row becomes the last, it goes over to that one's.
- **Turned back on its way**, a row that opens closes at once, and the other way round: no bar goes on first to where it
  no longer belongs.

**What cracks and what does not.** The parts are drawn as shares of the bar, so a bar cracks only where they are:

| The row and its parts | It opens |
|---|---|
| Every series' parts add up to the row's value within 0.5% of it; a missing part counts as 0 | Cracking |
| They do not: a mean, a maximum, a total rounded too far | Without a crack: the row goes into the base line as its neighbors leave, and the parts grow out of it. A debug build logs the row, its value and the sum once |
| Parts of both signs in one series | Without a crack: a pile with a hole in it has no such picture |
| All negative, adding up | Cracking, down from 0 |
| A value of 0 with parts, or no value | Without a crack |
| Lines and areas | Never a crack: the row's stretch widens to the plot, and its points start on the curve. Right for means too |

One series that does not add up keeps the whole row from cracking. The seams under the pointer show only on a row that
will crack, so they never promise what does not come; between the pieces of a `"segmented"` bar there are none.

**With reduced motion**, and with `animated={false}`, every change is there at once and ends in the same picture.

With a `drilldown`:

| State | Look |
|---|---|
| A row that opens, under the pointer or reached by the keys | A pointer cursor, and on bars thin seams where it will crack; none where it will not, or before its rows are known |
| A row whose rows are not loaded | As it was; the app shows that it loads |

**For screen readers and the keys** the chart stays one image with a value, and the arrows go through the rows shown.
Return opens the row the keys are on, Escape goes back a level, and the focus stays on the chart; a press with the mouse
gives it the focus, without a ring, so that Escape goes back from there. The value of a row that opens ends with "can be
opened"; the chart's name is followed by the open rows'. A new level is announced once, when the change starts: the path
and the number of its rows; the one it starts with is not. Two accessibility actions, "Open" and "Back", are there while
they do something, on the web not at all (NSH gaps 23): there it is Return and Escape. These words are the library's
(`chart-can-open`, `chart-open`, `chart-back`, `chart-level`), which
`setTranslator` translates.

## Accessibility

- The plot is one image, named by `accessibilityLabel`; its value is the row's name and each series' value. The arrow
  keys, Home and End go through the rows, Escape leaves; a screen reader's increment and decrement do too. Rows that open
  add Return, a level for Escape and two actions ("Morphing").
- The legend's names are read as text.
- A reference line that stands still is read as the text in its tag, its `label` and its value in the chart's `format`;
  it is no stop of the keys. A `draggable` one is a slider, named by `label`, else "Reference line".
- A brush's ends are two sliders, "Range start" and "Range end". These words are the library's (`range-start`,
  `range-end`, `reference-line`), which `setTranslator` translates.
- A brush's ends and a draggable line say their number as it is, without a row's name or the chart's `format` (NSH gaps
  14): show the choice in words beside the chart too.
- Color is never the only sign with a tooltip or a legend, but the default look is shades of one color, and `chart-1` to
  `chart-5` are grays: with more than three series in one chart, choose colors in the theme and `variant="colored"`.

## Tokens

Generated from the code's declarations (`NSH_UI_WRITE=1 cargo test --test tokens`); a test keeps it current.
Values are those of `nsh/base`'s default theme.

<!-- tokens:chart -->
| Token | Type | Derived default | Value |
|---|---|---|---|
| `chart-height` | length | `spacing × 60` | 240 |
| `chart-font-size` | length | `12` | 12 |
| `chart-axis-foreground` | color | `muted-foreground` |  |
| `chart-axis-gap` | length | `spacing × 2` | 8 |
| `chart-grid` | color | `border` |  |
| `chart-line-width` | length | `2` | 2 |
| `chart-bar-radius` | length | `4` | 4 |
| `chart-bar-gap` | length | `2` | 2 |
| `chart-dot-size` | length | `8` | 8 |
| `chart-highlight` | color | `primary` |  |
| `chart-highlight-foreground` | color | `primary-foreground` |  |
<!-- /tokens -->

- Other tokens it reads: `chart-1` to `chart-5`, `background`, `foreground`, `muted`, `muted-foreground`, `border`,
  `border-width`, `popover`, `popover-foreground`, `font-weight-semibold`, `radius-md`, `ring`, `ring-width`,
  `touch-target`, `spacing`.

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

## NSH gaps

1. ★ **`Bar`s take their places in the order the plot hears of them**, which is reversed for bars made inside one
   component or one region. Reproduction, on `nsh/base/plot` alone:

   ```rust
   // `v` then `w`: the plot draws `w` on the left of `v` in each band.
   let keys = signal(vec!["v", "w"]);
   plot().data(rows).x_scale(Some(Scale::Band(Default::default()))).child(
       each(move || keys.get(), |k| *k, |k, _| bar().value(Some(RowAccessor::from(k.get())))),
   )
   ```

   The library draws its bars itself, by the order of `series`, and does not use `Bar`.
2. ★ **A stack has no gap between its bars and piles negative values onto the positive ones** (its running sum goes
   up, then back down over them). The library's own bars have both.
3. **`Slider` does not drag the stretch between a range's thumbs.** The library's own view does, inside the plot. The
   keys move one end at a time.
4. **`Area` has no `stack`**: the library adds the values itself.
5. ★ **An axis's first and last labels along x move inward to stay within the plot.** Right for a chart at rest, but
   on a view that scrolls each label stops being centered as it nears an edge, then jumps by half its width. The
   library draws a live chart's labels itself. An option to keep them centered would replace it.
6. **Labels outside a y axis inset the plot's own scale**, by an amount nothing outside the plot can read, so a
   handle beside it could not line up. The library lays them out inside and moves them out.
7. **A missing value is joined across**: `Line` and `Area` have no option to leave a gap (d3's `defined`).
8. **`strokeDasharray` has no class and no builder**: `lineStyle` sets it.
9. **`onHoverChange` is not reported when rows go under a still pointer.** In a stream the library finds the row there
   itself with each new row, and keeps the one of the keys or a finger by its `x`, whatever its index is by then, until
   it leaves the view.
10. **A plot's scales are private**: the library keeps a copy of where rows and values go, for the tooltip and the
    handles. Headless tests hold it to the marks as drawn, within a point.
11. **A bar has one background for all its rows**, so segments of each bar's own length cannot be one. The library's
    own bars are cut one by one.
12. **`Rows` made in Rust hold numbers only** (`Rows::from_columns`), so a Rust app names its rows with a function of
    the index (`x(RowText::from_fn(..))`) where a TSX app names a field.
13. **`Slider` has one even `step`, and does not tell a key from a drag**: over rows an uneven way apart no step is
    right. The library gives it a step too fine to see and takes a change of exactly one step, outside a drag, as a key.
    Stops of the app's own (`stops={[0, 1, 2, 10]}`), which drags snap to and keys go through, would replace it.
14. ★ **`Slider` says its value to a screen reader only as its number**: a brush's ends say the row's index, or on a
    `linear` scale its `x`, not the row's name, and a draggable reference line its number without the chart's `format`.
    Needed: a text of the value for each thumb (`accessibilityValueText`, ARIA's `aria-valuetext`), a function of the
    value.
15. **`maskImage` is not drawn on GPUI**: a brush there does not dim the rows outside it.
16. ★ **A plot's cross line and dots jump from row to row** under a pointer: they glide only for the keys, with a spring
    of the plot's own, and nothing outside can animate them or read where they are. The library draws both. A duration
    or an animated place of the row (`hoverPosition`, an `AnimatedValue`) would replace that.
17. **A plot does not say where the finger on it is, nor whether the keys changed the row**: `onHoverChange` has the
    index alone. The library listens to the touches around the plot, and takes a row that changes without a move of the
    pointer for the keys'.
18. **A plot's motion moves its scale only**, and it knows a mark by its row's index: no key of a row, and no mark that
    comes out of another. The library draws the marks that morph itself, on canvases that take the app's classes from
    their view.
19. **A function prop does not follow the signals it reads**, so an app that loads rows has to give a new function. A
    call that is tracked would replace that.
20. **A canvas takes no text style, border or size from its view.** Labels and dots stay views, which the library moves.
21. **A spring has no delay, and an animated value cannot be read at once.** With both, a recording could be driven by
    the platform instead of again in each frame of a change.
22. **A long curve that jumps up and down is slow to stroke on macOS**: Core Graphics takes the longer over one path the
    more often its curves cross the same height, so a line of 500 rows that go from one end of the scale to the other
    each time holds up the frame that draws it, with or without motion. The same rows in a steady line take about a
    millisecond. Stroking such a path in parts, or as straight pieces, would replace that.
23. **The web has no accessibility actions** (`accessibilityActions`), so a screen reader there opens a row and goes back
    by the keys alone.
24. **A plot keeps the row it is on to itself**: with other rows in place its keys go on from an index of the old ones,
    and nothing outside can set it. With a `drilldown` the chart finds the row under the mouse and takes the keys itself.
    A controlled `hoverIndex` would replace that.
25. **`Line` takes one color for its stroke**, no gradient, and a mask that would let only a part of a second one show is
    not drawn everywhere (15). So where the lines are `nsh/base`'s, in a `live` chart and one of very many rows, the
    light has its line, dot and tag at the row, and there is none along the line.
26. **`Slider` takes a finger as it lands on a thumb**, before it is known to go along the slider, so a page cannot be
    scrolled from there. Waiting for the way the finger goes, as its track could, would let a brush's ends take one all
    along their lines.

## Decisions

1. **`window` and `step`** are props: how much of a stream shows and how finely a line moves are the app's data, not
   a look. Without `window` a live chart hides its oldest row, so that it can leave past the edge.
2. **`layout="vertical"` is for bars.** `ChartLine`, `ChartArea`, `ChartEndLabel` and `ChartBrush` draw nothing there
   and log one warning. So does `ChartBrush` on a reversed `xScale` or over rows whose numeric `x` goes back, and
   `ChartBar` in a `live` chart, whose scale has no bands. A `ChartReferenceLine` works both ways.
3. **A missing value is joined**, as `nsh/base` does, and counts as zero in a stack. A gap is an NSH gap (7).
4. **The charts are a Cargo feature, `chart`, off by default**, which turns on `nsh/base`'s `plot`. A native host holds
   every component the library registers, used or not: the gallery's macOS release binary without a chart on any page is
   31,585,760 bytes with the feature off and 33,124,992 with it on (1.54 MB more, 4.9 %). The web links what an app
   imports, and grows by 3 KB. The charts' tokens are declared either way: they cost nothing until read,
   `themes/default.json` stays one file, and a theme file or a `ThemeScope` that sets one is right in every app.
5. **`chart-1` to `chart-5` keep their defaults**, the source's grays. The first is pale on white: an app with
   `colored` charts sets its own.
6. **No color props** (P5): a series' place gives its shade or its color; `lineClass`, `barClass` and `backgroundClass`
   with a mark per series give another.
7. **`Placement` and `Axis` are NSH's** (X4). `Curve`, `Scale` and the tick format are `nsh/base/plot`'s, exported at
   the crate root as `ChartCurve`, `ChartScale` and `ChartTickFormat`: their own names say nothing there. `Chart`'s
   `format` is a type of its own, `ChartFormat`: a value in a tooltip or on a bar has no index. The placements
   of the tooltip and the legend are the component's, as their values are not NSH's four.
8. **The label of a stack is its total**: at the end of the stack, the last series' own value would read as the
   stack's.
9. **Segments fit the bar, not a unit**: segments of one unit each would leave a cut one at most values, or round the
   value.
10. **A legend does not hide series.** It is text; an app that switches series has its own controls.
11. **`x` is NSH's `RowText`** (X2), a field or a function giving a text, not a field's name alone: in Rust there is no
    other way to name rows (NSH gap 12). It has a default, the field `x`, only because a `RowText` needs one.
12. **Bars follow the order of `series`**, as the legend and the tooltip do, also where a mark per series is written in
    another order.
13. **A reference line at rest widens the automatic value scale**, so that it is where its value says. The app's own
    `domain` stays as given: there it says its value from the edge.
14. **The tooltip is beside the pointer by default**, where `nsh/base`'s is at the top: the values are read where the eye
    already is, on a tall plot and a wide row too. `placement="top"` leaves the marks under the pointer free instead.
15. **The parts have the names of the established chart libraries**, where one of ours says the same thing, and
    `nsh/base/plot`'s where it has one (A1):
    - `ChartBrush`: Recharts' `Brush`, and the brush of D3 and visx. "Range" is also a slider's, a calendar's and a
      scale's. What a screen reader says stays "Range start" and "Range end": it is about the rows, not the part.
    - `ChartReferenceLine`: Recharts' `ReferenceLine` and MUI X's `ChartsReferenceLine`. A goal is one use of it; a
      limit, a target or an average are others. A reference line stands still in those libraries, so it does here, and
      `draggable` (N2, D3) adds the user's hand.
    - `ChartEndLabel`: ECharts' `endLabel`, a label at the line's end that follows it. "Value" is what the bars' labels
      and the tooltip show too.
    - `layout`: Recharts' name with its values, `"vertical"` for rows that go down and bars that lie across. nivo has
      the name too, but its values say which way the bars go, so the table above says both in words. `axis` read like
      `ChartAxis`, a part. Its type stays NSH's `Axis` (X4).
16. **A reference line without a value is not drawn, unless it is `draggable`.** At the scale's end, where a draggable
    one waits for the user, a line that stands still would state a limit nobody gave. It warns once, as the other parts
    that draw nothing.
17. **`drilldown` is a function of the path** (D4, X3), not a field of nested rows: rows can be loaded, and the levels
    need no type of their own.
18. **The path is a value, not an open state**: the event reports it under the prop's name, `drilldownPath` (C1, C4),
    with a reason beside it, as Escape and a press are not the same to an app.
19. **`animated` is `true` by default, an exception to D3**, by which a boolean's default is `false`. Moving to a change
    is what the chart does: one that is told nothing does it, and the switch is there to turn it off. `still` or
    `noAnimation` would keep the default `false`, but say it as a negation, which N2 rules out.
20. **0.5%** covers totals rounded for show, and no more.
21. **The control for back is the app's** (L4): where it stands and what it says are the page's.
22. **One color is the default, and a color each is a `variant`** (P5, D3): a chart is looked at for one thing in it,
    and one color, full there and pale elsewhere, says which. Colors tell series apart, which shades do for the two or
    three most charts have; where they are what the chart is about, the app asks for them. `ChartHighlight` is a part of
    its own, since it has a look to style; without one the light is there at its defaults, as a chart that says nothing
    should have the library's look.
23. **It has no event**: `onHoverChange` tells the row the user is on, and the row it rests on is the app's `row`.
24. **The highest value is the default**, since most charts are looked at for it. What else is the answer (the lowest, the
    last, today) the app names with `row`, as no rule of the library's could.
25. **The light is drawn in the chart's own frames**, not on the platform's animator as "The row's motion" is: it is on
    marks that move on those frames, and would lag behind them by one otherwise.
