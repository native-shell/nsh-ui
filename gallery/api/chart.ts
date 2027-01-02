// Generated from the API tables of `docs/components/chart.md` by `website/scripts/samples.ts`.

export default [
  {
    "name": "Chart",
    "line": "the rows, and what its parts share",
    "props": [
      {
        "name": "`data`",
        "type": "`object[]`",
        "default": "required",
        "description": "The rows, a field per series and one for `x`"
      },
      {
        "name": "`x`",
        "type": "`keyof T | ((d: T, index: number) => string)`",
        "default": "`\"x\"`",
        "description": "What each row is along their axis: a field with a name or a date's text, or a function giving one (in Rust of the row's index: `Rows` made in Rust hold numbers only). On a `linear` scale and while `live`, a field with a number"
      },
      {
        "name": "`series`",
        "type": "`ChartSeries[]`",
        "default": "required",
        "description": "`{ key, label }`: a field of the rows, and what the legend and the tooltip call it. Its place gives its shade, or its color"
      },
      {
        "name": "`variant`",
        "type": "`ChartVariant`",
        "default": "`\"default\"`",
        "description": "`\"default\"`: the marks in shades of `chart-highlight`, and its full color on what matters (\"Highlight\"). `\"colored\"`: each series in a color of its own, without a light"
      },
      {
        "name": "`layout`",
        "type": "`Axis`",
        "default": "`\"horizontal\"`",
        "description": "Which way the rows go: `\"horizontal\"`, from left to right, with the bars standing up; `\"vertical\"`, from top to bottom, with the bars lying across. `\"vertical\"` is for bars only"
      },
      {
        "name": "`xScale`",
        "type": "`Scale | null`",
        "default": "by the marks",
        "description": "The scale along the rows, `nsh/base`'s"
      },
      {
        "name": "`yScale`",
        "type": "`Scale | null`",
        "default": "round values",
        "description": "The scale of the values: `linear`, with its `domain` or `reverse`"
      },
      {
        "name": "`format`",
        "type": "`((value: number) => string) | null`",
        "default": "the number",
        "description": "The text of a value, on the axis, in the tooltip, on a bar, in `ChartEndLabel` and on a reference line. Without it, the number as it is, its thousands grouped; an axis's own values have the decimals its steps need"
      },
      {
        "name": "`live`",
        "type": "`boolean`",
        "default": "`false`",
        "description": "The rows are a stream on a numeric `x`: the view follows the newest. Turned off again, it holds the rows it shows"
      },
      {
        "name": "`window`",
        "type": "`number | null`",
        "default": "—",
        "description": "How much of `x` a live chart shows, in `x`'s units; the value scale then holds the rows in view. Without it, every row but the oldest, which leaves past the edge"
      },
      {
        "name": "`rowKey`",
        "type": "`keyof T | null`",
        "default": "the row's text by `x`",
        "description": "The field that says which row is which when the data, the order or the marks change: its text, or its number (\"Morphing\")"
      },
      {
        "name": "`animated`",
        "type": "`boolean`",
        "default": "`true`",
        "description": "Whether the marks move to a change; `false` shows it at once (\"Morphing\")"
      },
      {
        "name": "`interactive`",
        "type": "`boolean`",
        "default": "`true`",
        "description": "Whether the pointer, a finger and the keys show a row"
      },
      {
        "name": "`accessibilityLabel`",
        "type": "`string | null`",
        "default": "—",
        "description": "What screen readers call the chart"
      },
      {
        "name": "`crossLineClass` / `crossLineStyle`",
        "type": "",
        "default": "—",
        "description": "The line, or on bars the band, at the row"
      },
      {
        "name": "`class` / `style`",
        "type": "",
        "default": "—",
        "description": "The chart: its height (`h-44`), margins; merged last"
      },
      {
        "name": "`children`",
        "type": "elements",
        "default": "—",
        "description": "The parts"
      },
      {
        "name": "`drilldown`",
        "type": "`((path: string[]) => T[] | null) | null`",
        "default": "—",
        "description": "The rows inside the row at `path`, with the fields of `data`. `null`: not loaded yet. `[]`: nothing inside, the row does not open"
      },
      {
        "name": "`drilldownPath`",
        "type": "`string[] | null`",
        "default": "—",
        "description": "The keys of the open rows, the outermost first; `[]` shows `data` (controlled)"
      },
      {
        "name": "`defaultDrilldownPath`",
        "type": "`string[]`",
        "default": "`[]`",
        "description": "The rows open at first, while `drilldownPath` is left out"
      }
    ],
    "events": [
      {
        "name": "`onHoverChange`",
        "payload": "`{ index: number | null }`",
        "when": "The pointer, a finger, the keys or a screen reader came to another row, its index in `data`; `null` when they leave"
      },
      {
        "name": "`onDrilldownPathChange`",
        "payload": "`{ drilldownPath: string[], reason: ChartDrilldownReason }`",
        "when": "The user opened a row or went back. `reason`: `\"press\"` (a pointer, a finger, a screen reader's action), `\"key\"` (Return) or `\"cancel\"` (Escape, Android's Back, a screen reader's action for back)"
      }
    ]
  },
  {
    "name": "ChartGrid",
    "line": "lines across at round values",
    "props": [
      {
        "name": "`ticks`",
        "type": "`number | null`",
        "default": "the axis's",
        "description": "About how many lines"
      },
      {
        "name": "`lineClass` / `lineStyle`",
        "type": "",
        "default": "—",
        "description": "The lines: `stroke-*`"
      }
    ],
    "events": []
  },
  {
    "name": "ChartAxis",
    "line": "the labels along an edge",
    "props": [
      {
        "name": "`placement`",
        "type": "`Placement`",
        "default": "`\"bottom\"`",
        "description": "The edge: `\"bottom\"`, `\"top\"`, `\"left\"`, `\"right\"`"
      },
      {
        "name": "`ticks`",
        "type": "`number | null`",
        "default": "5 for values, as many names as fit",
        "description": "About how many labels"
      },
      {
        "name": "`tickValues`",
        "type": "`number[] | null`",
        "default": "—",
        "description": "The values themselves; along the rows, their indices. One without a row, or off the scale, is left out"
      },
      {
        "name": "`format`",
        "type": "`((value: number, index: number) => string) | null`",
        "default": "the chart's, or `x`",
        "description": "The text of a label, of its value (along the rows, the row's index; on a `linear` scale, its `x`) and its place among the ticks"
      },
      {
        "name": "`labelClass` / `labelStyle`",
        "type": "",
        "default": "—",
        "description": "The labels"
      }
    ],
    "events": []
  },
  {
    "name": "ChartLine",
    "line": "a line through each series' values",
    "props": [
      {
        "name": "`seriesKey`",
        "type": "`string | null`",
        "default": "every series",
        "description": "The series it draws"
      },
      {
        "name": "`curve`",
        "type": "`Curve`",
        "default": "`\"natural\"`",
        "description": "`\"natural\"`, `\"linear\"` or `\"stepAfter\"`"
      },
      {
        "name": "`dot`",
        "type": "`boolean`",
        "default": "`false`",
        "description": "A dot on each point. A series with a single value always has one"
      },
      {
        "name": "`variant`",
        "type": "`ChartLineVariant`",
        "default": "`\"default\"`",
        "description": "`\"default\"`, or `\"dashed\"`: a forecast, a comparison"
      },
      {
        "name": "`lineClass` / `lineStyle`",
        "type": "",
        "default": "—",
        "description": "The line: `stroke-*`"
      },
      {
        "name": "`dotClass` / `dotStyle`",
        "type": "",
        "default": "—",
        "description": "The dots"
      },
      {
        "name": "`hoverDotClass` / `hoverDotStyle`",
        "type": "",
        "default": "—",
        "description": "The dot at the row, with a `ChartTooltip`"
      }
    ],
    "events": []
  },
  {
    "name": "ChartArea",
    "line": "a line over its fill, alone or piled up",
    "props": [
      {
        "name": "`seriesKey`",
        "type": "`string | null`",
        "default": "every series",
        "description": "The series it draws"
      },
      {
        "name": "`curve`",
        "type": "`Curve`",
        "default": "`\"natural\"`",
        "description": "As `ChartLine`'s"
      },
      {
        "name": "`stack`",
        "type": "`string | null`",
        "default": "—",
        "description": "Areas with the same one pile up"
      },
      {
        "name": "`variant`",
        "type": "`ChartAreaVariant`",
        "default": "`\"default\"`",
        "description": "`\"default\"`, fading toward the bottom, or `\"solid\"`"
      },
      {
        "name": "`backgroundClass` / `backgroundStyle`",
        "type": "",
        "default": "—",
        "description": "The fill: `bg-*`"
      },
      {
        "name": "`lineClass` / `lineStyle`",
        "type": "",
        "default": "—",
        "description": "The line on top: `stroke-*`"
      },
      {
        "name": "`hoverDotClass` / `hoverDotStyle`",
        "type": "",
        "default": "—",
        "description": "The dot at the row, with a `ChartTooltip`"
      }
    ],
    "events": []
  },
  {
    "name": "ChartBar",
    "line": "a bar for each value, side by side or piled up",
    "props": [
      {
        "name": "`seriesKey`",
        "type": "`string | null`",
        "default": "every series, side by side",
        "description": "The series it draws"
      },
      {
        "name": "`stack`",
        "type": "`string | null`",
        "default": "—",
        "description": "Bars with the same one pile up"
      },
      {
        "name": "`label`",
        "type": "`boolean`",
        "default": "`false`",
        "description": "The value at each bar's end, the total at a stack's; left out where it does not fit"
      },
      {
        "name": "`variant`",
        "type": "`ChartBarVariant`",
        "default": "`\"default\"`",
        "description": "`\"default\"`, or `\"segmented\"`: cut into even pieces"
      },
      {
        "name": "`barClass` / `barStyle`",
        "type": "",
        "default": "—",
        "description": "The bars: `fill-*`"
      },
      {
        "name": "`labelClass` / `labelStyle`",
        "type": "",
        "default": "—",
        "description": "The values"
      }
    ],
    "events": []
  },
  {
    "name": "ChartTooltip",
    "line": "the row's name and values beside the pointer",
    "props": [
      {
        "name": "`placement`",
        "type": "`ChartTooltipPlacement`",
        "default": "`\"pointer\"`",
        "description": "`\"pointer\"`, beside the pointer wherever it is in the plot, over a finger, and for the keys beside the row's value; or `\"top\"`, at the plot's top beside the row"
      },
      {
        "name": "`nameClass` / `nameStyle`",
        "type": "",
        "default": "—",
        "description": "The row's name"
      },
      {
        "name": "`swatchClass` / `swatchStyle`",
        "type": "",
        "default": "—",
        "description": "A series' color"
      },
      {
        "name": "`labelClass` / `labelStyle`",
        "type": "",
        "default": "—",
        "description": "A series' name"
      },
      {
        "name": "`valueClass` / `valueStyle`",
        "type": "",
        "default": "—",
        "description": "Its value"
      },
      {
        "name": "`children`",
        "type": "elements",
        "default": "—",
        "description": "Content in place of the name and values, for the row `onHoverChange` reported"
      }
    ],
    "events": []
  },
  {
    "name": "ChartLegend",
    "line": "the series' names beside their colors",
    "props": [
      {
        "name": "`placement`",
        "type": "`ChartLegendPlacement`",
        "default": "`\"bottom\"`",
        "description": "`\"bottom\"` or `\"top\"`"
      },
      {
        "name": "`class` / `style`",
        "type": "",
        "default": "—",
        "description": "The row of names, which the chart draws beside the plot"
      },
      {
        "name": "`swatchClass` / `swatchStyle`",
        "type": "",
        "default": "—",
        "description": "A series' color"
      },
      {
        "name": "`labelClass` / `labelStyle`",
        "type": "",
        "default": "—",
        "description": "A series' name"
      }
    ],
    "events": []
  },
  {
    "name": "ChartEndLabel",
    "line": "each series' newest value in a tag at the right edge, beside its mark's end: in a stack, on top of what lies under it",
    "props": [
      {
        "name": "`dotClass` / `dotStyle`",
        "type": "",
        "default": "—",
        "description": "The dot on the newest point"
      },
      {
        "name": "`tagClass` / `tagStyle`",
        "type": "",
        "default": "—",
        "description": "The tag, a tint of the series' color"
      },
      {
        "name": "`labelClass` / `labelStyle`",
        "type": "",
        "default": "—",
        "description": "The value in it"
      }
    ],
    "events": []
  },
  {
    "name": "ChartHighlight",
    "line": "which row or series is lit, and how it looks",
    "props": [
      {
        "name": "`row`",
        "type": "`string | null`",
        "default": "the row with the highest value; the newest where a `ChartEndLabel` says it, or while `live`",
        "description": "The row that is lit while the user is on none, by its key: what `rowKey` says, or its text by `x`, as in `drilldownPath`. A key that none of the rows shown has counts as left out, so a level opened by `drilldown` lights its own highest"
      },
      {
        "name": "`scope`",
        "type": "`ChartHighlightScope`",
        "default": "`\"row\"`",
        "description": "`\"row\"`: the light is on one row. `\"series\"`: it runs along one series, and the others stay as they are"
      },
      {
        "name": "`seriesKey`",
        "type": "`string | null`",
        "default": "every series; with `scope=\"series\"` the first",
        "description": "The series the light falls on. With `scope=\"series\"`, the one that is lit while the pointer is on no other"
      },
      {
        "name": "`lineClass` / `lineStyle`",
        "type": "",
        "default": "—",
        "description": "The line from a point down to the plot's end: `bg-*`"
      },
      {
        "name": "`dotClass` / `dotStyle`",
        "type": "",
        "default": "—",
        "description": "The dot on the point"
      },
      {
        "name": "`tagClass` / `tagStyle`",
        "type": "",
        "default": "—",
        "description": "The tag at the lit mark"
      },
      {
        "name": "`nameClass` / `nameStyle`",
        "type": "",
        "default": "—",
        "description": "The row's name in it, over lines and areas"
      },
      {
        "name": "`valueClass` / `valueStyle`",
        "type": "",
        "default": "—",
        "description": "The value in it"
      }
    ],
    "events": []
  },
  {
    "name": "ChartBrush",
    "line": "a stretch of the rows between two ends to drag",
    "props": [
      {
        "name": "`value`",
        "type": "`[start: number, end: number] | null`",
        "default": "—",
        "description": "The first and the last row, by their indices, in either order (controlled)"
      },
      {
        "name": "`defaultValue`",
        "type": "`[start: number, end: number] | null`",
        "default": "every row",
        "description": "The rows at first, while `value` is left out"
      },
      {
        "name": "`onChange`",
        "type": "event `{ value }`: `[start: number, end: number]`",
        "default": "—",
        "description": "The user moved it: a drag, a key, a screen reader's action"
      },
      {
        "name": "`onChangeEnd`",
        "type": "event `{ value }`: `[start: number, end: number]`",
        "default": "—",
        "description": "The user let go, or a key moved it"
      },
      {
        "name": "`lineClass` / `lineStyle`",
        "type": "",
        "default": "—",
        "description": "The line at each end: `bg-*`, `w-*` in whole points, so that it is as wide wherever it stands"
      },
      {
        "name": "`thumbClass` / `thumbStyle`",
        "type": "",
        "default": "—",
        "description": "The handle on it"
      }
    ],
    "events": []
  },
  {
    "name": "ChartReferenceLine",
    "line": "a line at a value, named in a tag beside the plot, for the user to drag if the app says so",
    "props": [
      {
        "name": "`value`",
        "type": "`number | null`",
        "default": "—",
        "description": "Where it is (controlled)"
      },
      {
        "name": "`defaultValue`",
        "type": "`number | null`",
        "default": "—",
        "description": "Where it is at first, while `value` is left out. Without either, a draggable line starts at the scale's end, and one that stands still is not drawn"
      },
      {
        "name": "`draggable`",
        "type": "`boolean`",
        "default": "`false`",
        "description": "The user moves it: by its tag with a pointer or a finger, by the keys, and by a screen reader's actions"
      },
      {
        "name": "`step`",
        "type": "`number | null`",
        "default": "a tenth of a tick",
        "description": "What a drag and a key move it by"
      },
      {
        "name": "`label`",
        "type": "`string | null`",
        "default": "—",
        "description": "What it is called, before its value"
      },
      {
        "name": "`onChange`",
        "type": "event `{ value }`: `number`",
        "default": "—",
        "description": "The user moved it: a drag, a key, a screen reader's action"
      },
      {
        "name": "`onChangeEnd`",
        "type": "event `{ value }`: `number`",
        "default": "—",
        "description": "The user let go, or a key moved it"
      },
      {
        "name": "`lineClass` / `lineStyle`",
        "type": "",
        "default": "—",
        "description": "The line: `stroke-*`"
      },
      {
        "name": "`tagClass` / `tagStyle`",
        "type": "",
        "default": "—",
        "description": "The tag, which is the handle of a draggable line"
      },
      {
        "name": "`labelClass` / `labelStyle`",
        "type": "",
        "default": "—",
        "description": "The words in it"
      }
    ],
    "events": []
  }
];
