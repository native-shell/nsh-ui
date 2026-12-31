// Generated from `../pages/chart-interaction.tsx` and `tests/samples/chart_interaction.rs` by `website/scripts/samples.ts`.

export default {
  zoom: {
    tsx: `import { signal, View } from "nsh";
import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartBrush,
  ChartGrid,
  ChartTooltip,
} from "nsh-ui";

const days = Array.from({ length: 182 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 0, 1 + i)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }),
  visits: Math.round(
    640 +
      i * 3.2 +
      190 * Math.sin(i / 13) +
      60 * Math.sin(i / 4.7) +
      45 * Math.sin(i / 1.9),
  ),
}));

export function ChartInteractionZoom() {
  const range = signal<[number, number]>([62, 118]);
  const series = [{ key: "visits", label: "Visits" }];
  return (
    <View class="w-full gap-3">
      <Chart
        data={days.slice(range()[0], range()[1] + 1)}
        x="day"
        series={series}
        accessibilityLabel="Visits in the chosen days"
      >
        <ChartGrid />
        <ChartAxis />
        <ChartArea />
        <ChartTooltip />
      </Chart>
      <Chart
        data={days}
        x="day"
        series={series}
        interactive={false}
        accessibilityLabel="Visits in half a year"
        class="h-14"
      >
        <ChartArea />
        <ChartBrush
          value={range()}
          onChange={({ value }) => range.set(value)}
        />
      </Chart>
    </View>
  );
}`,
    rust: `use std::ops::Range;

use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartBrushValue, ChartSeries, chart, chart_area, chart_axis, chart_brush,
    chart_grid, chart_tooltip,
};

const MONTHS: [(&str, usize); 6] = [
    ("Jan", 31),
    ("Feb", 28),
    ("Mar", 31),
    ("Apr", 30),
    ("May", 31),
    ("Jun", 30),
];

/// The name of the day \`i\` days after January 1.
fn day(mut i: usize) -> String {
    for (month, days) in MONTHS {
        if i < days {
            return format!("{month} {}", i + 1);
        }
        i -= days;
    }
    // The last of the 182.
    format!("Jul {}", i + 1)
}

/// The visits of the days in \`at\`, of half a year.
fn visits(at: Range<u32>) -> Rows {
    let visits = at.clone().map(|i| {
        let t = f64::from(i);
        let waves = 190.0 * (t / 13.0).sin()
            + 60.0 * (t / 4.7).sin()
            + 45.0 * (t / 1.9).sin();
        (640.0 + t * 3.2 + waves).round()
    });
    Rows::from_columns(at.len(), [("visits".into(), visits.collect())])
}

#[component]
pub fn ChartInteractionZoom() -> impl IntoElement {
    let range = signal(ChartBrushValue::new(62, 118));
    let chosen = move || visits(range.get().start()..range.get().end() + 1);
    let names = move || {
        let from = range.get().start() as usize;
        RowText::from_fn(move |i| day(from + i).into())
    };
    view()
        .w_full()
        .gap_3()
        .child(
            chart()
                .data(chosen)
                .x(names)
                .series(vec![ChartSeries::new("visits", "Visits")])
                .accessibility_label("Visits in the chosen days")
                .child(chart_grid())
                .child(chart_axis())
                .child(chart_area())
                .child(chart_tooltip()),
        )
        .child(
            chart()
                .data(visits(0..182))
                .x(RowText::from_fn(|i| day(i).into()))
                .series(vec![ChartSeries::new("visits", "Visits")])
                .interactive(false)
                .accessibility_label("Visits in half a year")
                .app_class("h-14")
                .child(chart_area())
                .child(
                    chart_brush().value(move || Some(range.get())).on_change(
                        move |value: &ChartBrushValue| range.set(*value),
                    ),
                ),
        )
}`,
  },

  range: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartBrush,
  ChartGrid,
  ChartTooltip,
} from "nsh-ui";

const walked = [
  6200, 9400, 7100, 8800, 5300, 10200, 9700, 6900, 8100, 7600, 9900, 8400,
];

const steps = walked.map((steps, i) => ({ day: \`Jun \${i + 1}\`, steps }));

const thousands = (v: number) =>
  Math.abs(v) >= 1000 ? \`\${(v / 1000).toFixed(1)}k\` : \`\${Math.round(v)}\`;

export function ChartInteractionRange() {
  const range = signal<[number, number]>([3, 8]);
  const sum = () =>
    steps.slice(range()[0], range()[1] + 1).reduce((a, r) => a + r.steps, 0);
  return (
    <View class="w-full gap-3">
      <Text class="text-sm text-muted-foreground">
        {\`\${steps[range()[0]].day} to \${steps[range()[1]].day}: \${thousands(sum())} steps\`}
      </Text>
      <Chart
        data={steps}
        x="day"
        series={[{ key: "steps", label: "Steps" }]}
        format={thousands}
        accessibilityLabel="Steps, with a range"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartArea />
        <ChartTooltip />
        <ChartBrush
          value={range()}
          onChange={({ value }) => range.set(value)}
        />
      </Chart>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartBrushValue, ChartFormat, ChartSeries, chart, chart_area, chart_axis,
    chart_brush, chart_grid, chart_tooltip,
};

const STEPS: [f64; 12] = [
    6200.0, 9400.0, 7100.0, 8800.0, 5300.0, 10200.0, 9700.0, 6900.0, 8100.0,
    7600.0, 9900.0, 8400.0,
];

fn thousands(v: f64) -> String {
    if v.abs() >= 1000.0 {
        format!("{:.1}k", v / 1000.0)
    } else {
        format!("{v:.0}")
    }
}

#[component]
pub fn ChartInteractionRange() -> impl IntoElement {
    let range = signal(ChartBrushValue::new(3, 8));
    let said = move || {
        let (from, to) = (range.get().start(), range.get().end());
        let sum: f64 = STEPS[from as usize..=to as usize].iter().sum();
        format!(
            "Jun {} to Jun {}: {} steps",
            from + 1,
            to + 1,
            thousands(sum)
        )
    };
    view()
        .w_full()
        .gap_3()
        .child(
            text(said)
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
        .child(
            chart()
                .data(Rows::from_columns(
                    12,
                    [("steps".into(), STEPS.to_vec())],
                ))
                .x(RowText::from_fn(|i| format!("Jun {}", i + 1).into()))
                .series(vec![ChartSeries::new("steps", "Steps")])
                .format(ChartFormat::from_fn(|v| thousands(v).into()))
                .accessibility_label("Steps, with a range")
                .child(chart_grid().ticks(4))
                .child(chart_axis())
                .child(chart_area())
                .child(chart_tooltip())
                .child(
                    chart_brush().value(move || Some(range.get())).on_change(
                        move |value: &ChartBrushValue| range.set(*value),
                    ),
                ),
        )
}`,
  },

  goal: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Chart,
  ChartAxis,
  ChartBar,
  ChartGrid,
  ChartReferenceLine,
} from "nsh-ui";

const walked = [
  6200, 9400, 7100, 8800, 5300, 10200, 9700, 6900, 8100, 7600, 9900, 8400,
];

const steps = walked.map((steps, i) => ({ day: \`Jun \${i + 1}\`, steps }));

const thousands = (v: number) =>
  Math.abs(v) >= 1000 ? \`\${(v / 1000).toFixed(1)}k\` : \`\${Math.round(v)}\`;

export function ChartInteractionGoal() {
  const goal = signal(8000);
  const met = () => steps.filter((r) => r.steps >= goal()).length;
  return (
    <View class="w-full gap-3">
      <Text class="text-sm text-muted-foreground">{\`\${met()} of 12 days reached \${thousands(goal())} steps\`}</Text>
      <Chart
        data={steps}
        x="day"
        series={[{ key: "steps", label: "Steps" }]}
        format={thousands}
        accessibilityLabel="Steps, with a goal"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartBar />
        <ChartReferenceLine
          draggable
          value={goal()}
          step={100}
          label="Goal"
          onChange={({ value }) => goal.set(value)}
        />
      </Chart>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartFormat, ChartSeries, chart, chart_axis, chart_bar, chart_grid,
    chart_reference_line,
};

const STEPS: [f64; 12] = [
    6200.0, 9400.0, 7100.0, 8800.0, 5300.0, 10200.0, 9700.0, 6900.0, 8100.0,
    7600.0, 9900.0, 8400.0,
];

fn thousands(v: f64) -> String {
    if v.abs() >= 1000.0 {
        format!("{:.1}k", v / 1000.0)
    } else {
        format!("{v:.0}")
    }
}

#[component]
pub fn ChartInteractionGoal() -> impl IntoElement {
    let goal = signal(8000.0);
    let said = move || {
        let met = STEPS.iter().filter(|s| **s >= goal.get()).count();
        format!("{met} of 12 days reached {} steps", thousands(goal.get()))
    };
    view()
        .w_full()
        .gap_3()
        .child(
            text(said)
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
        .child(
            chart()
                .data(Rows::from_columns(
                    12,
                    [("steps".into(), STEPS.to_vec())],
                ))
                .x(RowText::from_fn(|i| format!("Jun {}", i + 1).into()))
                .series(vec![ChartSeries::new("steps", "Steps")])
                .format(ChartFormat::from_fn(|v| thousands(v).into()))
                .accessibility_label("Steps, with a goal")
                .child(chart_grid().ticks(4))
                .child(chart_axis())
                .child(chart_bar())
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .value(move || Some(goal.get()))
                        .step(100.0)
                        .label("Goal")
                        .on_change(move |value: &f64| goal.set(*value)),
                ),
        )
}`,
  },

  period: {
    tsx: `import { signal, View } from "nsh";
import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartTooltip,
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-ui";

const days = Array.from({ length: 182 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 0, 1 + i)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }),
  visits: Math.round(
    640 +
      i * 3.2 +
      190 * Math.sin(i / 13) +
      60 * Math.sin(i / 4.7) +
      45 * Math.sin(i / 1.9),
  ),
}));

const periods = [
  { value: "week", label: "Week", rows: 7 },
  { value: "month", label: "Month", rows: 30 },
  { value: "half", label: "Half a year", rows: 182 },
];

export function ChartInteractionPeriod() {
  const period = signal("month");
  const rows = () =>
    days.slice(-periods.find((p) => p.value === period())!.rows);
  return (
    <View class="w-full gap-3">
      <ToggleGroup
        size="sm"
        spacing={2}
        role="radiogroup"
        value={[period()]}
        onChange={({ value }) => value[0] && period.set(value[0])}
        accessibilityLabel="Period"
        class="self-start"
      >
        {periods.map((p) => (
          <ToggleGroupItem value={p.value}>{p.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Chart
        data={rows()}
        x="day"
        series={[{ key: "visits", label: "Visits" }]}
        accessibilityLabel="Visits in the period"
      >
        <ChartGrid ticks={4} />
        <ChartAxis ticks={3} />
        <ChartArea />
        <ChartTooltip />
      </Chart>
    </View>
  );
}`,
    rust: `use std::ops::Range;

use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, Size, chart, chart_area, chart_axis, chart_grid,
    chart_tooltip, toggle_group, toggle_group_item,
};

const PERIODS: [(&str, &str, u32); 3] = [
    ("week", "Week", 7),
    ("month", "Month", 30),
    ("half", "Half a year", 182),
];

const MONTHS: [(&str, usize); 6] = [
    ("Jan", 31),
    ("Feb", 28),
    ("Mar", 31),
    ("Apr", 30),
    ("May", 31),
    ("Jun", 30),
];

/// The name of the day \`i\` days after January 1.
fn day(mut i: usize) -> String {
    for (month, days) in MONTHS {
        if i < days {
            return format!("{month} {}", i + 1);
        }
        i -= days;
    }
    // The last of the 182.
    format!("Jul {}", i + 1)
}

/// The visits of the days in \`at\`, of half a year.
fn visits(at: Range<u32>) -> Rows {
    let visits = at.clone().map(|i| {
        let t = f64::from(i);
        let waves = 190.0 * (t / 13.0).sin()
            + 60.0 * (t / 4.7).sin()
            + 45.0 * (t / 1.9).sin();
        (640.0 + t * 3.2 + waves).round()
    });
    Rows::from_columns(at.len(), [("visits".into(), visits.collect())])
}

#[component]
pub fn ChartInteractionPeriod() -> impl IntoElement {
    let period = signal(SharedString::from("month"));
    let first = move || {
        let chosen = PERIODS.iter().find(|p| period.get() == p.0);
        182 - chosen.map_or(182, |p| p.2)
    };
    let names = move || {
        let first = first() as usize;
        RowText::from_fn(move |i| day(first + i).into())
    };
    view()
        .w_full()
        .gap_3()
        .child(
            toggle_group()
                .size(Size::Sm)
                .spacing(2.0)
                .role(AccessibilityRole::Radiogroup)
                .value(move || Some(vec![period.get()]))
                .on_change(move |value: &Vec<SharedString>| {
                    if let Some(value) = value.first() {
                        period.set(value.clone());
                    }
                })
                .accessibility_label("Period")
                .app_class("self-start")
                .children(PERIODS.map(|(value, label, _)| {
                    toggle_group_item().value(value).child(label)
                })),
        )
        .child(
            chart()
                .data(move || visits(first()..182))
                .x(names)
                .series(vec![ChartSeries::new("visits", "Visits")])
                .accessibility_label("Visits in the period")
                .child(chart_grid().ticks(4))
                .child(chart_axis().ticks(3))
                .child(chart_area())
                .child(chart_tooltip()),
        )
}`,
  },

  readAbove: {
    tsx: `import { signal, Text, View } from "nsh";
import { Chart, ChartBar, ChartTooltip } from "nsh-ui";

const orders = [31, 38, 35, 46, 42, 55, 61, 57, 68, 74, 66, 79].map((n, i) => ({
  day: \`May \${i + 1}\`,
  orders: n,
}));

export function ChartInteractionReadAbove() {
  const at = signal<number | null>(null);
  const row = () => orders[at() ?? orders.length - 1];
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tabular-nums text-foreground">{\`\${row().orders}\`}</Text>
        <Text class="text-sm text-muted-foreground">{\`orders on \${row().day}\`}</Text>
      </View>
      <Chart
        data={orders}
        x="day"
        series={[{ key: "orders", label: "Orders" }]}
        onHoverChange={({ index }) => at.set(index)}
        accessibilityLabel="Orders by day"
      >
        <ChartBar />
        <ChartTooltip class="hidden" />
      </Chart>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{ChartSeries, chart, chart_bar, chart_tooltip};

const ORDERS: [f64; 12] = [
    31.0, 38.0, 35.0, 46.0, 42.0, 55.0, 61.0, 57.0, 68.0, 74.0, 66.0, 79.0,
];

#[component]
pub fn ChartInteractionReadAbove() -> impl IntoElement {
    let at = signal(None::<u32>);
    let row = move || at.get().map_or(ORDERS.len() - 1, |i| i as usize);
    view()
        .w_full()
        .gap_3()
        .child(
            view()
                .h_8()
                .flex_row()
                .items_baseline()
                .gap_2()
                .child(
                    text(move || ORDERS[row()].to_string())
                        .text_2xl()
                        .font_weight(FontWeight::SEMIBOLD)
                        .tabular_nums()
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || format!("orders on May {}", row() + 1))
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            chart()
                .data(Rows::from_columns(
                    12,
                    [("orders".into(), ORDERS.to_vec())],
                ))
                .x(RowText::from_fn(|i| format!("May {}", i + 1).into()))
                .series(vec![ChartSeries::new("orders", "Orders")])
                .on_hover_change(move |index: &Option<u32>| at.set(*index))
                .accessibility_label("Orders by day")
                .child(chart_bar())
                .child(chart_tooltip().app_class("hidden")),
        )
}`,
  },

  series: {
    tsx: `import { signal, View } from "nsh";
import {
  Chart,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartLine,
  ChartTooltip,
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-ui";

const devices = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 61 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 74 },
  { month: "Apr", desktop: 173, mobile: 190, tablet: 58 },
  { month: "May", desktop: 209, mobile: 130, tablet: 90 },
  { month: "Jun", desktop: 264, mobile: 140, tablet: 82 },
  { month: "Jul", desktop: 290, mobile: 165, tablet: 77 },
];

const kinds = [
  { key: "desktop", label: "Desktop" },
  { key: "mobile", label: "Mobile" },
  { key: "tablet", label: "Tablet" },
];

export function ChartInteractionSeries() {
  const shown = signal(["desktop", "mobile"]);
  return (
    <View class="w-full gap-3">
      <ToggleGroup
        size="sm"
        spacing={2}
        multiple
        value={shown()}
        onChange={({ value }) => value.length > 0 && shown.set(value)}
        accessibilityLabel="Devices"
        class="self-start"
      >
        {kinds.map((k) => (
          <ToggleGroupItem value={k.key}>{k.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Chart
        data={devices}
        x="month"
        series={kinds}
        accessibilityLabel="Visits by device"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <Each of={shown()}>{(key) => <ChartLine seriesKey={key()} />}</Each>
        <ChartTooltip />
        <ChartLegend />
      </Chart>
    </View>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, Size, chart, chart_axis, chart_grid, chart_legend, chart_line,
    chart_tooltip, toggle_group, toggle_group_item,
};

const MONTHS: [&str; 7] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const KINDS: [(&str, &str); 3] = [
    ("desktop", "Desktop"),
    ("mobile", "Mobile"),
    ("tablet", "Tablet"),
];

fn devices() -> Rows {
    Rows::from_columns(
        7,
        [
            (
                "desktop".into(),
                vec![186.0, 305.0, 237.0, 173.0, 209.0, 264.0, 290.0],
            ),
            (
                "mobile".into(),
                vec![80.0, 200.0, 120.0, 190.0, 130.0, 140.0, 165.0],
            ),
            (
                "tablet".into(),
                vec![42.0, 61.0, 74.0, 58.0, 90.0, 82.0, 77.0],
            ),
        ],
    )
}

#[component]
pub fn ChartInteractionSeries() -> impl IntoElement {
    let shown = signal(vec![SharedString::from("desktop"), "mobile".into()]);
    view()
        .w_full()
        .gap_3()
        .child(
            toggle_group()
                .size(Size::Sm)
                .spacing(2.0)
                .multiple(true)
                .value(move || Some(shown.get()))
                .on_change(move |value: &Vec<SharedString>| {
                    if !value.is_empty() {
                        shown.set(value.clone());
                    }
                })
                .accessibility_label("Devices")
                .app_class("self-start")
                .children(KINDS.map(|(value, label)| {
                    toggle_group_item().value(value).child(label)
                })),
        )
        .child(
            chart()
                .data(devices())
                .x(RowText::from_fn(|i| MONTHS[i].into()))
                .series(
                    KINDS
                        .map(|(key, label)| ChartSeries::new(key, label))
                        .to_vec(),
                )
                .accessibility_label("Visits by device")
                .child(chart_grid().ticks(4))
                .child(chart_axis())
                .child(each(
                    move || shown.get(),
                    |key| key.clone(),
                    |key, _| chart_line().series_key(key.get()),
                ))
                .child(chart_tooltip())
                .child(chart_legend()),
        )
}`,
  },

  ownTooltip: {
    tsx: `import { signal, Text } from "nsh";
import {
  Chart,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartLine,
  ChartTooltip,
} from "nsh-ui";

const devices = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 61 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 74 },
  { month: "Apr", desktop: 173, mobile: 190, tablet: 58 },
  { month: "May", desktop: 209, mobile: 130, tablet: 90 },
  { month: "Jun", desktop: 264, mobile: 140, tablet: 82 },
  { month: "Jul", desktop: 290, mobile: 165, tablet: 77 },
];

const kinds = [
  { key: "desktop", label: "Desktop" },
  { key: "mobile", label: "Mobile" },
  { key: "tablet", label: "Tablet" },
];

export function ChartInteractionOwnTooltip() {
  const at = signal(0);
  const row = () => devices[at()];
  return (
    <Chart
      data={devices}
      x="month"
      series={kinds.slice(0, 2)}
      onHoverChange={({ index }) => index !== null && at.set(index)}
      accessibilityLabel="Visits, summed in the tooltip"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartLine dot />
      <ChartTooltip placement="pointer">
        <Text class="text-xs text-popover-foreground">
          {\`\${row().desktop + row().mobile} visits in \${row().month}\`}
        </Text>
      </ChartTooltip>
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, ChartTooltipPlacement, chart, chart_axis, chart_grid,
    chart_legend, chart_line, chart_tooltip,
};

const MONTHS: [&str; 7] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const DESKTOP: [f64; 7] = [186.0, 305.0, 237.0, 173.0, 209.0, 264.0, 290.0];
const MOBILE: [f64; 7] = [80.0, 200.0, 120.0, 190.0, 130.0, 140.0, 165.0];

#[component]
pub fn ChartInteractionOwnTooltip() -> impl IntoElement {
    let at = signal(0);
    let said = move || {
        let i = at.get();
        format!("{} visits in {}", DESKTOP[i] + MOBILE[i], MONTHS[i])
    };
    chart()
        .data(Rows::from_columns(
            7,
            [
                ("desktop".into(), DESKTOP.to_vec()),
                ("mobile".into(), MOBILE.to_vec()),
            ],
        ))
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("desktop", "Desktop"),
            ChartSeries::new("mobile", "Mobile"),
        ])
        .on_hover_change(move |index: &Option<u32>| {
            if let Some(i) = index {
                at.set(*i as usize);
            }
        })
        .accessibility_label("Visits, summed in the tooltip")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(chart_line().dot(true))
        .child(
            chart_tooltip()
                .placement(ChartTooltipPlacement::Pointer)
                .child(
                    text(said)
                        .text_xs()
                        .text_color(move || theme().popover_foreground),
                ),
        )
        .child(chart_legend())
}`,
  },
};
