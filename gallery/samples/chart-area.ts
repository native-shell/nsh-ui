// Generated from `../pages/chart-area.tsx` and `tests/samples/chart_area.rs` by `website/scripts/samples.ts`.

export default {
  single: {
    tsx: `import { Chart, ChartArea, ChartAxis, ChartGrid } from "nsh-ui";

const days = Array.from({ length: 30 }, (_, i) => ({
  day: \`Jun \${i + 1}\`,
  visitors: Math.round(
    1180 +
      i * 34 +
      240 * Math.sin(i / 4.2) -
      (i % 7 > 4 ? 310 : 0) +
      ((i * 47) % 130),
  ),
}));

export function ChartAreaSingle() {
  return (
    <Chart
      data={days}
      x="day"
      series={[{ key: "visitors", label: "Visitors" }]}
      accessibilityLabel="Visitors by day"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartArea />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    overlay::Placement,
    prelude::*,
};
use nsh_ui::{ChartSeries, chart, chart_area, chart_axis, chart_grid};

/// 30 days: a slow rise with a dip on weekends.
fn days() -> Rows {
    let visitors = (0..30).map(|i| {
        let t = f64::from(i);
        let dip = if i % 7 > 4 { 310.0 } else { 0.0 };
        let rest = f64::from(i * 47 % 130);
        (1180.0 + t * 34.0 + 240.0 * (t / 4.2).sin() - dip + rest).round()
    });
    Rows::from_columns(30, [("visitors".into(), visitors.collect())])
}

#[component]
pub fn ChartAreaSingle() -> impl IntoElement {
    chart()
        .data(days())
        .x(RowText::from_fn(|i| format!("Jun {}", i + 1).into()))
        .series(vec![ChartSeries::new("visitors", "Visitors")])
        .accessibility_label("Visitors by day")
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left))
        .child(chart_axis())
        .child(chart_area())
}`,
  },

  stacked: {
    tsx: `import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const sources = [
  { month: "Jan", search: 320, direct: 210, links: 90 },
  { month: "Feb", search: 380, direct: 230, links: 140 },
  { month: "Mar", search: 350, direct: 260, links: 210 },
  { month: "Apr", search: 460, direct: 240, links: 180 },
  { month: "May", search: 520, direct: 290, links: 160 },
  { month: "Jun", search: 490, direct: 340, links: 240 },
  { month: "Jul", search: 580, direct: 360, links: 310 },
  { month: "Aug", search: 640, direct: 350, links: 280 },
];

export function ChartAreaStacked() {
  return (
    <Chart
      data={sources}
      x="month"
      series={[
        { key: "search", label: "Search" },
        { key: "direct", label: "Direct" },
        { key: "links", label: "Links" },
      ]}
      accessibilityLabel="Visits by source"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, chart, chart_area, chart_axis, chart_grid, chart_legend,
    chart_tooltip,
};

const MONTHS: [&str; 8] =
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

fn sources() -> Rows {
    Rows::from_columns(
        8,
        [
            (
                "search".into(),
                vec![320.0, 380.0, 350.0, 460.0, 520.0, 490.0, 580.0, 640.0],
            ),
            (
                "direct".into(),
                vec![210.0, 230.0, 260.0, 240.0, 290.0, 340.0, 360.0, 350.0],
            ),
            (
                "links".into(),
                vec![90.0, 140.0, 210.0, 180.0, 160.0, 240.0, 310.0, 280.0],
            ),
        ],
    )
}

#[component]
pub fn ChartAreaStacked() -> impl IntoElement {
    chart()
        .data(sources())
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("search", "Search"),
            ChartSeries::new("direct", "Direct"),
            ChartSeries::new("links", "Links"),
        ])
        .accessibility_label("Visits by source")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(chart_area().stack("all"))
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  besideNumber: {
    tsx: `import { Text, View } from "nsh";
import { Chart, ChartArea } from "nsh-ui";

const sales = [31, 38, 35, 46, 42, 55, 61, 57, 68, 74].map((orders, i) => ({
  day: \`May \${i + 1}\`,
  orders,
}));

export function ChartAreaBesideNumber() {
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tabular-nums text-foreground">
          {\`\${sales.reduce((sum, d) => sum + d.orders, 0)}\`}
        </Text>
        <Text class="text-sm text-muted-foreground">orders in 10 days</Text>
      </View>
      <Chart
        data={sales}
        x="day"
        series={[{ key: "orders", label: "Orders" }]}
        accessibilityLabel="Orders by day"
      >
        <ChartArea />
      </Chart>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{ChartSeries, chart, chart_area};

const ORDERS: [f64; 10] =
    [31.0, 38.0, 35.0, 46.0, 42.0, 55.0, 61.0, 57.0, 68.0, 74.0];

#[component]
pub fn ChartAreaBesideNumber() -> impl IntoElement {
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
                    text(ORDERS.iter().sum::<f64>().to_string())
                        .text_2xl()
                        .font_weight(FontWeight::SEMIBOLD)
                        .tabular_nums()
                        .text_color(move || theme().foreground),
                )
                .child(
                    text("orders in 10 days")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            chart()
                .data(Rows::from_columns(
                    10,
                    [("orders".into(), ORDERS.to_vec())],
                ))
                .x(RowText::from_fn(|i| format!("May {}", i + 1).into()))
                .series(vec![ChartSeries::new("orders", "Orders")])
                .accessibility_label("Orders by day")
                .child(chart_area()),
        )
}`,
  },

  overlapping: {
    tsx: `import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const today = [12, 9, 7, 16, 48, 92, 118, 104, 126, 139, 97, 58];

const usual = [18, 11, 8, 12, 36, 71, 94, 101, 98, 88, 74, 41];

const hours = today.map((n, i) => ({
  hour: \`\${i * 2}:00\`,
  today: n,
  usual: usual[i],
}));

export function ChartAreaOverlapping() {
  return (
    <Chart
      data={hours}
      x="hour"
      series={[
        { key: "today", label: "Today" },
        { key: "usual", label: "Usual" },
      ]}
      accessibilityLabel="Orders today and on a usual day"
    >
      <ChartGrid ticks={4} />
      <ChartAxis ticks={4} />
      <ChartArea />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, chart, chart_area, chart_axis, chart_grid, chart_legend,
    chart_tooltip,
};

fn hours() -> Rows {
    Rows::from_columns(
        12,
        [
            (
                "today".into(),
                vec![
                    12.0, 9.0, 7.0, 16.0, 48.0, 92.0, 118.0, 104.0, 126.0,
                    139.0, 97.0, 58.0,
                ],
            ),
            (
                "usual".into(),
                vec![
                    18.0, 11.0, 8.0, 12.0, 36.0, 71.0, 94.0, 101.0, 98.0, 88.0,
                    74.0, 41.0,
                ],
            ),
        ],
    )
}

#[component]
pub fn ChartAreaOverlapping() -> impl IntoElement {
    chart()
        .data(hours())
        .x(RowText::from_fn(|i| format!("{}:00", i * 2).into()))
        .series(vec![
            ChartSeries::new("today", "Today"),
            ChartSeries::new("usual", "Usual"),
        ])
        .accessibility_label("Orders today and on a usual day")
        .child(chart_grid().ticks(4))
        .child(chart_axis().ticks(4))
        .child(chart_area())
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  solid: {
    tsx: `import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const visits = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 264, mobile: 140 },
  { month: "Jul", desktop: 290, mobile: 165 },
];

export function ChartAreaSolid() {
  return (
    <Chart
      data={visits}
      x="month"
      series={[
        { key: "desktop", label: "Desktop" },
        { key: "mobile", label: "Mobile" },
      ]}
      accessibilityLabel="Visits by device"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea curve="linear" variant="solid" stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartAreaVariant, ChartCurve, ChartSeries, chart, chart_area, chart_axis,
    chart_grid, chart_legend, chart_tooltip,
};

const MONTHS: [&str; 7] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

fn visits() -> Rows {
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
        ],
    )
}

#[component]
pub fn ChartAreaSolid() -> impl IntoElement {
    chart()
        .data(visits())
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("desktop", "Desktop"),
            ChartSeries::new("mobile", "Mobile"),
        ])
        .accessibility_label("Visits by device")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(
            chart_area()
                .curve(ChartCurve::Linear)
                .variant(ChartAreaVariant::Solid)
                .stack("all"),
        )
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  signed: {
    tsx: `import { Chart, ChartArea, ChartAxis, ChartGrid } from "nsh-ui";

const change = [6, 14, 19, 11, -4, -16, -22, -13, 3, 17, 28, 24].map(
  (members, i) => ({
    week: \`W\${i + 1}\`,
    members,
  }),
);

export function ChartAreaSigned() {
  return (
    <Chart
      data={change}
      x="week"
      series={[{ key: "members", label: "Change" }]}
      format={(v) => (v > 0 ? \`+\${v}\` : \`\${v}\`)}
      accessibilityLabel="Change in members by week"
    >
      <ChartGrid ticks={4} />
      <ChartAxis placement="left" ticks={4} />
      <ChartAxis />
      <ChartArea />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    overlay::Placement,
    prelude::*,
};
use nsh_ui::{
    ChartFormat, ChartSeries, chart, chart_area, chart_axis, chart_grid,
};

fn change() -> Rows {
    Rows::from_columns(
        12,
        [(
            "members".into(),
            vec![
                6.0, 14.0, 19.0, 11.0, -4.0, -16.0, -22.0, -13.0, 3.0, 17.0,
                28.0, 24.0,
            ],
        )],
    )
}

#[component]
pub fn ChartAreaSigned() -> impl IntoElement {
    chart()
        .data(change())
        .x(RowText::from_fn(|i| format!("W{}", i + 1).into()))
        .series(vec![ChartSeries::new("members", "Change")])
        .format(ChartFormat::from_fn(|v| {
            if v > 0.0 {
                format!("+{v}")
            } else {
                v.to_string()
            }
            .into()
        }))
        .accessibility_label("Change in members by week")
        .child(chart_grid().ticks(4))
        .child(chart_axis().placement(Placement::Left).ticks(4))
        .child(chart_axis())
        .child(chart_area())
}`,
  },

  plan: {
    tsx: `import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartLine,
  ChartTooltip,
} from "nsh-ui";

const pages = [4, 11, 19, 24, 38, 47, 61, null, null, null].map(
  (written, i) => ({
    week: \`W\${i + 1}\`,
    written,
    planned: (i + 1) * 10,
  }),
);

export function ChartAreaPlan() {
  return (
    <Chart
      data={pages}
      x="week"
      series={[
        { key: "written", label: "Written" },
        { key: "planned", label: "Planned" },
      ]}
      accessibilityLabel="Pages written, and planned"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea seriesKey="written" />
      <ChartLine seriesKey="planned" curve="linear" variant="dashed" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartCurve, ChartLineVariant, ChartSeries, chart, chart_area, chart_axis,
    chart_grid, chart_legend, chart_line, chart_tooltip,
};

/// A week that is not over has no number.
fn pages() -> Rows {
    Rows::from_columns(
        10,
        [
            (
                "written".into(),
                vec![
                    4.0,
                    11.0,
                    19.0,
                    24.0,
                    38.0,
                    47.0,
                    61.0,
                    f64::NAN,
                    f64::NAN,
                    f64::NAN,
                ],
            ),
            (
                "planned".into(),
                vec![
                    10.0, 20.0, 30.0, 40.0, 50.0, 60.0, 70.0, 80.0, 90.0, 100.0,
                ],
            ),
        ],
    )
}

#[component]
pub fn ChartAreaPlan() -> impl IntoElement {
    chart()
        .data(pages())
        .x(RowText::from_fn(|i| format!("W{}", i + 1).into()))
        .series(vec![
            ChartSeries::new("written", "Written"),
            ChartSeries::new("planned", "Planned"),
        ])
        .accessibility_label("Pages written, and planned")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(chart_area().series_key("written"))
        .child(
            chart_line()
                .series_key("planned")
                .curve(ChartCurve::Linear)
                .variant(ChartLineVariant::Dashed),
        )
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  band: {
    tsx: `import { signal, Text } from "nsh";
import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartHighlight,
  ChartLine,
  ChartTooltip,
} from "nsh-ui";

const mean = [4, 5, 9, 13, 18, 22, 25, 24, 20, 14, 9, 5];

const swing = [5, 6, 8, 9, 10, 9, 8, 8, 8, 7, 6, 5];

const climate = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
  .split(" ")
  .map((month, i) => ({
    month,
    mean: mean[i],
    low: mean[i] - swing[i] / 2,
    between: swing[i],
  }));

export function ChartAreaBand() {
  const at = signal(0);
  const row = () => climate[at()];
  return (
    <Chart
      data={climate}
      x="month"
      series={[
        { key: "mean", label: "Mean" },
        { key: "low", label: "Low" },
        { key: "between", label: "Range" },
      ]}
      format={(v) => \`\${v}°\`}
      onHoverChange={({ index }) => index !== null && at.set(index)}
      accessibilityLabel="Temperature by month"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea
        seriesKey="low"
        stack="band"
        variant="solid"
        backgroundClass="bg-transparent"
        lineClass="stroke-transparent"
        hoverDotClass="hidden"
      />
      <ChartArea
        seriesKey="between"
        stack="band"
        variant="solid"
        backgroundClass="bg-chart-highlight/15"
        lineClass="stroke-transparent"
        hoverDotClass="hidden"
      />
      <ChartLine seriesKey="mean" />
      <ChartHighlight seriesKey="mean" />
      <ChartTooltip>
        <Text class="text-xs text-muted-foreground">{row().month}</Text>
        <Text class="text-xs font-medium tabular-nums text-popover-foreground">
          {\`\${row().low}° to \${row().low + row().between}°\`}
        </Text>
      </ChartTooltip>
    </Chart>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartAreaVariant, ChartFormat, ChartSeries, chart, chart_area, chart_axis,
    chart_grid, chart_highlight, chart_line, chart_tooltip,
};

const MONTHS: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
    "Nov", "Dec",
];

/// The mean of each month, and from its coldest hour to its warmest.
const MEAN: [f64; 12] = [
    4.0, 5.0, 9.0, 13.0, 18.0, 22.0, 25.0, 24.0, 20.0, 14.0, 9.0, 5.0,
];
const SWING: [f64; 12] =
    [5.0, 6.0, 8.0, 9.0, 10.0, 9.0, 8.0, 8.0, 8.0, 7.0, 6.0, 5.0];

fn low(i: usize) -> f64 {
    MEAN[i] - SWING[i] / 2.0
}

fn climate() -> Rows {
    Rows::from_columns(
        12,
        [
            ("mean".into(), MEAN.to_vec()),
            ("low".into(), (0..12).map(low).collect()),
            ("between".into(), SWING.to_vec()),
        ],
    )
}

#[component]
pub fn ChartAreaBand() -> impl IntoElement {
    let at = signal(0);
    let swing = move || {
        let i = at.get();
        format!("{}° to {}°", low(i), low(i) + SWING[i])
    };
    chart()
        .data(climate())
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("mean", "Mean"),
            ChartSeries::new("low", "Low"),
            ChartSeries::new("between", "Range"),
        ])
        .format(ChartFormat::from_fn(|v| format!("{v}°").into()))
        .on_hover_change(move |index: &Option<u32>| {
            if let Some(i) = index {
                at.set(*i as usize);
            }
        })
        .accessibility_label("Temperature by month")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(
            chart_area()
                .series_key("low")
                .stack("band")
                .variant(ChartAreaVariant::Solid)
                .background_class("bg-transparent")
                .line_class("stroke-transparent")
                .hover_dot_class("hidden"),
        )
        .child(
            chart_area()
                .series_key("between")
                .stack("band")
                .variant(ChartAreaVariant::Solid)
                .background_class("bg-chart-highlight/15")
                .line_class("stroke-transparent")
                .hover_dot_class("hidden"),
        )
        .child(chart_line().series_key("mean"))
        .child(chart_highlight().series_key("mean"))
        .child(
            chart_tooltip()
                .child(
                    text(move || MONTHS[at.get()])
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text(swing)
                        .text_xs()
                        .font_weight(FontWeight::MEDIUM)
                        .tabular_nums()
                        .text_color(move || theme().popover_foreground),
                ),
        )
}`,
  },

  steps: {
    tsx: `import { Chart, ChartArea, ChartAxis, ChartGrid } from "nsh-ui";

const stock = [90, 74, 58, 41, 23, 95, 82, 66, 44, 30, 12, 100, 87, 87].map(
  (left, i) => ({
    day: \`Mar \${i + 1}\`,
    left,
  }),
);

export function ChartAreaSteps() {
  return (
    <Chart
      data={stock}
      x="day"
      series={[{ key: "left", label: "In stock" }]}
      accessibilityLabel="Stock by day"
    >
      <ChartGrid />
      <ChartAxis placement="left" ticks={4} />
      <ChartAxis ticks={4} />
      <ChartArea curve="stepAfter" />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    overlay::Placement,
    prelude::*,
};
use nsh_ui::{
    ChartCurve, ChartSeries, chart, chart_area, chart_axis, chart_grid,
};

fn stock() -> Rows {
    Rows::from_columns(
        14,
        [(
            "left".into(),
            vec![
                90.0, 74.0, 58.0, 41.0, 23.0, 95.0, 82.0, 66.0, 44.0, 30.0,
                12.0, 100.0, 87.0, 87.0,
            ],
        )],
    )
}

#[component]
pub fn ChartAreaSteps() -> impl IntoElement {
    chart()
        .data(stock())
        .x(RowText::from_fn(|i| format!("Mar {}", i + 1).into()))
        .series(vec![ChartSeries::new("left", "In stock")])
        .accessibility_label("Stock by day")
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left).ticks(4))
        .child(chart_axis().ticks(4))
        .child(chart_area().curve(ChartCurve::StepAfter))
}`,
  },

  shares: {
    tsx: `import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartHighlight,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const shares = [
  [62, 30, 8],
  [71, 41, 12],
  [66, 52, 14],
  [74, 60, 21],
  [70, 78, 24],
  [81, 92, 38],
  [77, 108, 49],
].map(([print, tablet, phone], i) => {
  const whole = (print + tablet + phone) / 100;
  return {
    year: \`\${2020 + i}\`,
    print: print / whole,
    tablet: tablet / whole,
    phone: phone / whole,
  };
});

export function ChartAreaShares() {
  return (
    <Chart
      data={shares}
      x="year"
      series={[
        { key: "print", label: "Print" },
        { key: "tablet", label: "Tablet" },
        { key: "phone", label: "Phone" },
      ]}
      yScale={{ type: "linear", domain: [0, 100] }}
      format={(v) => \`\${v.toFixed(0)}%\`}
      accessibilityLabel="How people read, in shares"
    >
      <ChartAxis placement="left" ticks={3} />
      <ChartAxis />
      <ChartArea variant="solid" stack="all" />
      <ChartHighlight scope="series" seriesKey="phone" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    overlay::Placement,
    prelude::*,
};
use nsh_ui::{
    ChartAreaVariant, ChartFormat, ChartHighlightScope, ChartScale,
    ChartSeries, chart, chart_area, chart_axis, chart_highlight, chart_legend,
    chart_tooltip,
};

/// The readers of each year: in print, on a tablet and on a phone.
const READERS: [[f64; 3]; 7] = [
    [62.0, 30.0, 8.0],
    [71.0, 41.0, 12.0],
    [66.0, 52.0, 14.0],
    [74.0, 60.0, 21.0],
    [70.0, 78.0, 24.0],
    [81.0, 92.0, 38.0],
    [77.0, 108.0, 49.0],
];

/// Each year's parts, as shares of its whole.
fn shares() -> Rows {
    let of = |part: usize| {
        READERS
            .iter()
            .map(|year| year[part] / (year.iter().sum::<f64>() / 100.0))
            .collect()
    };
    Rows::from_columns(
        7,
        [
            ("print".into(), of(0)),
            ("tablet".into(), of(1)),
            ("phone".into(), of(2)),
        ],
    )
}

#[component]
pub fn ChartAreaShares() -> impl IntoElement {
    chart()
        .data(shares())
        .x(RowText::from_fn(|i| (2020 + i).to_string().into()))
        .series(vec![
            ChartSeries::new("print", "Print"),
            ChartSeries::new("tablet", "Tablet"),
            ChartSeries::new("phone", "Phone"),
        ])
        .y_scale(ChartScale::Linear {
            domain: Some([0.0, 100.0]),
            reverse: false,
        })
        .format(ChartFormat::from_fn(|v| format!("{v:.0}%").into()))
        .accessibility_label("How people read, in shares")
        .child(chart_axis().placement(Placement::Left).ticks(3))
        .child(chart_axis())
        .child(chart_area().variant(ChartAreaVariant::Solid).stack("all"))
        .child(
            chart_highlight()
                .scope(ChartHighlightScope::Series)
                .series_key("phone"),
        )
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },
};
