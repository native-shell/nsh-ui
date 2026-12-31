// Generated from `../pages/chart-bar.tsx` and `tests/samples/chart_bar.rs` by `website/scripts/samples.ts`.

export default {
  grouped: {
    tsx: `import {
  Chart,
  ChartAxis,
  ChartBar,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

const desktop = [
  2140, 2620, 2380, 1870, 2290, 2740, 2510, 2060, 2980, 3310, 3120, 3680,
];

const mobile = [
  1180, 1350, 1720, 1940, 1810, 2230, 2680, 2870, 2540, 2790, 3240, 3460,
];

const visits = months.map((month, i) => ({
  month,
  desktop: desktop[i],
  mobile: mobile[i],
}));

export function ChartBarGrouped() {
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
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartBar />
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
    ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_legend,
    chart_tooltip,
};

const MONTHS: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
    "Nov", "Dec",
];

fn visits() -> Rows {
    Rows::from_columns(
        12,
        [
            (
                "desktop".into(),
                vec![
                    2140.0, 2620.0, 2380.0, 1870.0, 2290.0, 2740.0, 2510.0,
                    2060.0, 2980.0, 3310.0, 3120.0, 3680.0,
                ],
            ),
            (
                "mobile".into(),
                vec![
                    1180.0, 1350.0, 1720.0, 1940.0, 1810.0, 2230.0, 2680.0,
                    2870.0, 2540.0, 2790.0, 3240.0, 3460.0,
                ],
            ),
        ],
    )
}

#[component]
pub fn ChartBarGrouped() -> impl IntoElement {
    chart()
        .data(visits())
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("desktop", "Desktop"),
            ChartSeries::new("mobile", "Mobile"),
        ])
        .accessibility_label("Visits by device")
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left))
        .child(chart_axis())
        .child(chart_bar())
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  single: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartGrid, ChartTooltip } from "nsh-ui";

const week = [
  { day: "Mon", signups: 42 },
  { day: "Tue", signups: 58 },
  { day: "Wed", signups: 73 },
  { day: "Thu", signups: 66 },
  { day: "Fri", signups: 81 },
  { day: "Sat", signups: 35 },
  { day: "Sun", signups: 27 },
];

export function ChartBarSingle() {
  return (
    <Chart
      data={week}
      x="day"
      series={[{ key: "signups", label: "Sign-ups" }]}
      accessibilityLabel="Sign-ups by day"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartBar />
      <ChartTooltip />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_tooltip,
};

const DAYS: [&str; 7] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

fn week() -> Rows {
    Rows::from_columns(
        7,
        [(
            "signups".into(),
            vec![42.0, 58.0, 73.0, 66.0, 81.0, 35.0, 27.0],
        )],
    )
}

#[component]
pub fn ChartBarSingle() -> impl IntoElement {
    chart()
        .data(week())
        .x(RowText::from_fn(|i| DAYS[i].into()))
        .series(vec![ChartSeries::new("signups", "Sign-ups")])
        .accessibility_label("Sign-ups by day")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(chart_bar())
        .child(chart_tooltip())
}`,
  },

  stacked: {
    tsx: `import {
  Chart,
  ChartAxis,
  ChartBar,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const storage = [
  { month: "Mar", photos: 12, videos: 5, files: 3 },
  { month: "Apr", photos: 14, videos: 9, files: 4 },
  { month: "May", photos: 19, videos: 11, files: 4 },
  { month: "Jun", photos: 21, videos: 18, files: 6 },
  { month: "Jul", photos: 27, videos: 22, files: 7 },
  { month: "Aug", photos: 30, videos: 31, files: 9 },
];

export function ChartBarStacked() {
  return (
    <Chart
      data={storage}
      x="month"
      series={[
        { key: "photos", label: "Photos" },
        { key: "videos", label: "Videos" },
        { key: "files", label: "Files" },
      ]}
      format={(v) => \`\${v} GB\`}
      accessibilityLabel="Storage by kind"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartBar stack="all" />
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
    ChartFormat, ChartSeries, chart, chart_axis, chart_bar, chart_grid,
    chart_legend, chart_tooltip,
};

const MONTHS: [&str; 6] = ["Mar", "Apr", "May", "Jun", "Jul", "Aug"];

fn storage() -> Rows {
    Rows::from_columns(
        6,
        [
            ("photos".into(), vec![12.0, 14.0, 19.0, 21.0, 27.0, 30.0]),
            ("videos".into(), vec![5.0, 9.0, 11.0, 18.0, 22.0, 31.0]),
            ("files".into(), vec![3.0, 4.0, 4.0, 6.0, 7.0, 9.0]),
        ],
    )
}

#[component]
pub fn ChartBarStacked() -> impl IntoElement {
    chart()
        .data(storage())
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("photos", "Photos"),
            ChartSeries::new("videos", "Videos"),
            ChartSeries::new("files", "Files"),
        ])
        .format(ChartFormat::from_fn(|v| format!("{v} GB").into()))
        .accessibility_label("Storage by kind")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(chart_bar().stack("all"))
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  segmented: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartTooltip } from "nsh-ui";

const walked = [
  { day: "Mon", steps: 6200 },
  { day: "Tue", steps: 9400 },
  { day: "Wed", steps: 4100 },
  { day: "Thu", steps: 8800 },
  { day: "Fri", steps: 7300 },
  { day: "Sat", steps: 12600 },
  { day: "Sun", steps: 10200 },
];

export function ChartBarSegmented() {
  return (
    <Chart
      data={walked}
      x="day"
      series={[{ key: "steps", label: "Steps" }]}
      accessibilityLabel="Steps by day"
    >
      <ChartAxis />
      <ChartBar variant="segmented" />
      <ChartTooltip />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartBarVariant, ChartSeries, chart, chart_axis, chart_bar, chart_tooltip,
};

const DAYS: [&str; 7] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

fn walked() -> Rows {
    Rows::from_columns(
        7,
        [(
            "steps".into(),
            vec![6200.0, 9400.0, 4100.0, 8800.0, 7300.0, 12600.0, 10200.0],
        )],
    )
}

#[component]
pub fn ChartBarSegmented() -> impl IntoElement {
    chart()
        .data(walked())
        .x(RowText::from_fn(|i| DAYS[i].into()))
        .series(vec![ChartSeries::new("steps", "Steps")])
        .accessibility_label("Steps by day")
        .child(chart_axis())
        .child(chart_bar().variant(ChartBarVariant::Segmented))
        .child(chart_tooltip())
}`,
  },

  across: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartTooltip } from "nsh-ui";

const pages = [
  { page: "Getting started", reads: 8420 },
  { page: "Components", reads: 6310 },
  { page: "Theming", reads: 4870 },
  { page: "Icons", reads: 2950 },
  { page: "Changelog", reads: 1680 },
];

export function ChartBarAcross() {
  return (
    <Chart
      data={pages}
      x="page"
      layout="vertical"
      series={[{ key: "reads", label: "Reads" }]}
      accessibilityLabel="Most read pages"
    >
      <ChartAxis placement="left" />
      <ChartBar label />
      <ChartTooltip />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    geometry::Axis,
    overlay::Placement,
    prelude::*,
};
use nsh_ui::{ChartSeries, chart, chart_axis, chart_bar, chart_tooltip};

const PAGES: [&str; 5] = [
    "Getting started",
    "Components",
    "Theming",
    "Icons",
    "Changelog",
];

fn reads() -> Rows {
    Rows::from_columns(
        5,
        [("reads".into(), vec![8420.0, 6310.0, 4870.0, 2950.0, 1680.0])],
    )
}

#[component]
pub fn ChartBarAcross() -> impl IntoElement {
    chart()
        .data(reads())
        .x(RowText::from_fn(|i| PAGES[i].into()))
        .layout(Axis::Vertical)
        .series(vec![ChartSeries::new("reads", "Reads")])
        .accessibility_label("Most read pages")
        .child(chart_axis().placement(Placement::Left))
        .child(chart_bar().label(true))
        .child(chart_tooltip())
}`,
  },

  days: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartGrid, ChartTooltip } from "nsh-ui";

const days = Array.from({ length: 90 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 3, 1 + i));
  const weekend = date.getUTCDay() % 6 === 0;
  return {
    day: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
    visits: Math.round(
      (320 + i * 3 + 90 * Math.sin(i / 9)) * (weekend ? 0.55 : 1) +
        ((i * 37) % 60),
    ),
  };
});

export function ChartBarDays() {
  return (
    <Chart
      data={days}
      x="day"
      series={[{ key: "visits", label: "Visits" }]}
      accessibilityLabel="Visits in 90 days"
    >
      <ChartGrid ticks={4} />
      <ChartAxis tickValues={[0, 30, 61]} />
      <ChartBar />
      <ChartTooltip />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_tooltip,
};

const MONTHS: [(&str, usize); 3] = [("Apr", 30), ("May", 31), ("Jun", 30)];

/// The name of the day \`i\` days after April 1.
fn day(mut i: usize) -> String {
    for (month, days) in MONTHS {
        if i < days {
            return format!("{month} {}", i + 1);
        }
        i -= days;
    }
    String::new()
}

/// 90 days: a week's rhythm on a slow rise.
fn visits() -> Rows {
    let visits = (0..90).map(|i| {
        // April 1 was a Wednesday.
        let weekend = (i + 3) % 7 % 6 == 0;
        let t = f64::from(i);
        let usual = 320.0 + t * 3.0 + 90.0 * (t / 9.0).sin();
        let rest = f64::from(i * 37 % 60);
        (usual * if weekend { 0.55 } else { 1.0 } + rest).round()
    });
    Rows::from_columns(90, [("visits".into(), visits.collect())])
}

#[component]
pub fn ChartBarDays() -> impl IntoElement {
    chart()
        .data(visits())
        .x(RowText::from_fn(|i| day(i).into()))
        .series(vec![ChartSeries::new("visits", "Visits")])
        .accessibility_label("Visits in 90 days")
        .child(chart_grid().ticks(4))
        .child(chart_axis().tick_values(vec![0.0, 30.0, 61.0]))
        .child(chart_bar())
        .child(chart_tooltip())
}`,
  },

  totals: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartLegend, ChartTooltip } from "nsh-ui";

const quarters = [
  { quarter: "Q1", returning: 410, first: 230 },
  { quarter: "Q2", returning: 520, first: 180 },
  { quarter: "Q3", returning: 480, first: 390 },
  { quarter: "Q4", returning: 690, first: 310 },
];

export function ChartBarTotals() {
  return (
    <Chart
      data={quarters}
      x="quarter"
      series={[
        { key: "returning", label: "Returning" },
        { key: "first", label: "First visit" },
      ]}
      accessibilityLabel="Readers by quarter"
    >
      <ChartAxis />
      <ChartBar stack="all" label />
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
    ChartSeries, chart, chart_axis, chart_bar, chart_legend, chart_tooltip,
};

const QUARTERS: [&str; 4] = ["Q1", "Q2", "Q3", "Q4"];

fn readers() -> Rows {
    Rows::from_columns(
        4,
        [
            ("returning".into(), vec![410.0, 520.0, 480.0, 690.0]),
            ("first".into(), vec![230.0, 180.0, 390.0, 310.0]),
        ],
    )
}

#[component]
pub fn ChartBarTotals() -> impl IntoElement {
    chart()
        .data(readers())
        .x(RowText::from_fn(|i| QUARTERS[i].into()))
        .series(vec![
            ChartSeries::new("returning", "Returning"),
            ChartSeries::new("first", "First visit"),
        ])
        .accessibility_label("Readers by quarter")
        .child(chart_axis())
        .child(chart_bar().stack("all").label(true))
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  withLine: {
    tsx: `import {
  Chart,
  ChartAxis,
  ChartBar,
  ChartGrid,
  ChartLegend,
  ChartLine,
  ChartTooltip,
} from "nsh-ui";

const sold = [18, 26, 22, 34, 29, 41, 38, 30, 46, 52];

const orders = sold.map((n, i) => {
  const last = sold.slice(Math.max(0, i - 2), i + 1);
  return {
    week: \`W\${i + 1}\`,
    orders: n,
    average: Math.round(last.reduce((a, b) => a + b) / last.length),
  };
});

export function ChartBarWithLine() {
  return (
    <Chart
      data={orders}
      x="week"
      series={[
        { key: "orders", label: "Orders" },
        { key: "average", label: "Average of 3 weeks" },
      ]}
      accessibilityLabel="Orders and their average"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartBar seriesKey="orders" barClass="fill-chart-1/45" />
      <ChartLine seriesKey="average" />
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
    ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_legend,
    chart_line, chart_tooltip,
};

const SOLD: [f64; 10] =
    [18.0, 26.0, 22.0, 34.0, 29.0, 41.0, 38.0, 30.0, 46.0, 52.0];

fn orders() -> Rows {
    let average = (0..SOLD.len()).map(|i| {
        let last = &SOLD[i.saturating_sub(2)..=i];
        (last.iter().sum::<f64>() / last.len() as f64).round()
    });
    Rows::from_columns(
        SOLD.len(),
        [
            ("orders".into(), SOLD.to_vec()),
            ("average".into(), average.collect()),
        ],
    )
}

#[component]
pub fn ChartBarWithLine() -> impl IntoElement {
    chart()
        .data(orders())
        .x(RowText::from_fn(|i| format!("W{}", i + 1).into()))
        .series(vec![
            ChartSeries::new("orders", "Orders"),
            ChartSeries::new("average", "Average of 3 weeks"),
        ])
        .accessibility_label("Orders and their average")
        .child(chart_grid().ticks(4))
        .child(chart_axis())
        .child(
            chart_bar()
                .series_key("orders")
                .bar_class("fill-chart-1/45"),
        )
        .child(chart_line().series_key("average"))
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  standingOut: {
    tsx: `import { signal, Text } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartTooltip } from "nsh-ui";

const releases = [
  { version: "2.0", downloads: 3100 },
  { version: "2.1", downloads: 3800 },
  { version: "2.2", downloads: 3400 },
  { version: "2.3", downloads: 4600 },
  { version: "3.0", downloads: 7900 },
  { version: "3.1", downloads: 5200 },
  { version: "3.2", downloads: 4900 },
];

const most = Math.max(...releases.map((r) => r.downloads));

const ranked = releases.map((r) => ({
  version: r.version,
  best: r.downloads === most ? r.downloads : null,
  others: r.downloads === most ? null : r.downloads,
}));

export function ChartBarStandingOut() {
  const at = signal(0);
  return (
    <Chart
      data={ranked}
      x="version"
      series={[
        { key: "best", label: "Most downloads" },
        { key: "others", label: "Downloads" },
      ]}
      accessibilityLabel="Downloads by version"
      onHoverChange={({ index }) => index !== null && at.set(index)}
      crossLineClass="bg-chart-1/10"
    >
      <ChartAxis />
      <ChartBar seriesKey="best" stack="all" label barClass="fill-chart-1" />
      <ChartBar seriesKey="others" stack="all" barClass="fill-chart-1/30" />
      <ChartTooltip>
        <Text class="text-xs text-muted-foreground">{\`Version \${releases[at()].version}\`}</Text>
        <Text class="text-xs font-medium tabular-nums text-popover-foreground">
          {\`\${releases[at()].downloads.toLocaleString("en-US")} downloads\`}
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
use nsh_ui::{ChartSeries, chart, chart_axis, chart_bar, chart_tooltip};

const RELEASES: [(&str, u32); 7] = [
    ("2.0", 3100),
    ("2.1", 3800),
    ("2.2", 3400),
    ("2.3", 4600),
    ("3.0", 7900),
    ("3.1", 5200),
    ("3.2", 4900),
];

/// A row is in one series or the other, so that each has its own color.
fn ranked() -> Rows {
    let most = RELEASES.iter().map(|r| r.1).max();
    let of = |best: bool| {
        RELEASES
            .iter()
            .map(|r| {
                if (Some(r.1) == most) == best {
                    f64::from(r.1)
                } else {
                    f64::NAN
                }
            })
            .collect()
    };
    Rows::from_columns(
        RELEASES.len(),
        [("best".into(), of(true)), ("others".into(), of(false))],
    )
}

#[component]
pub fn ChartBarStandingOut() -> impl IntoElement {
    let at = signal(0);
    let version = move || format!("Version {}", RELEASES[at.get()].0);
    let downloads = move || {
        let n = RELEASES[at.get()].1;
        format!("{},{:03} downloads", n / 1000, n % 1000)
    };
    chart()
        .data(ranked())
        .x(RowText::from_fn(|i| RELEASES[i].0.into()))
        .series(vec![
            ChartSeries::new("best", "Most downloads"),
            ChartSeries::new("others", "Downloads"),
        ])
        .accessibility_label("Downloads by version")
        .on_hover_change(move |index: &Option<u32>| {
            if let Some(i) = index {
                at.set(*i as usize);
            }
        })
        .cross_line_class("bg-chart-1/10")
        .child(chart_axis())
        .child(
            chart_bar()
                .series_key("best")
                .stack("all")
                .label(true)
                .bar_class("fill-chart-1"),
        )
        .child(
            chart_bar()
                .series_key("others")
                .stack("all")
                .bar_class("fill-chart-1/30"),
        )
        .child(
            chart_tooltip()
                .child(
                    text(version)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text(downloads)
                        .text_xs()
                        .font_weight(FontWeight::MEDIUM)
                        .tabular_nums()
                        .text_color(move || theme().popover_foreground),
                ),
        )
}`,
  },

  signed: {
    tsx: `import {
  Chart,
  ChartAxis,
  ChartBar,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

const joined = [32, 41, 28, 14, 36, 47, 39, 22, 30];

const left = [-12, -18, -26, -33, -15, -9, -21, -28, -14];

const members = joined.map((n, i) => ({
  month: months[i],
  joined: n,
  left: left[i],
}));

export function ChartBarSigned() {
  return (
    <Chart
      data={members}
      x="month"
      series={[
        { key: "joined", label: "Joined" },
        { key: "left", label: "Left" },
      ]}
      accessibilityLabel="Members who joined and left"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartBar stack="all" />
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
    ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_legend,
    chart_tooltip,
};

const MONTHS: [&str; 9] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep",
];

fn members() -> Rows {
    Rows::from_columns(
        9,
        [
            (
                "joined".into(),
                vec![32.0, 41.0, 28.0, 14.0, 36.0, 47.0, 39.0, 22.0, 30.0],
            ),
            (
                "left".into(),
                vec![
                    -12.0, -18.0, -26.0, -33.0, -15.0, -9.0, -21.0, -28.0,
                    -14.0,
                ],
            ),
        ],
    )
}

#[component]
pub fn ChartBarSigned() -> impl IntoElement {
    chart()
        .data(members())
        .x(RowText::from_fn(|i| MONTHS[i].into()))
        .series(vec![
            ChartSeries::new("joined", "Joined"),
            ChartSeries::new("left", "Left"),
        ])
        .accessibility_label("Members who joined and left")
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left))
        .child(chart_axis())
        .child(chart_bar().stack("all"))
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  acrossStacked: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartLegend, ChartTooltip } from "nsh-ui";

const tasks = [
  { team: "Design", done: 14, doing: 5, open: 3 },
  { team: "Web", done: 21, doing: 8, open: 9 },
  { team: "iOS", done: 11, doing: 9, open: 12 },
  { team: "Android", done: 9, doing: 6, open: 17 },
];

export function ChartBarAcrossStacked() {
  return (
    <Chart
      data={tasks}
      x="team"
      layout="vertical"
      series={[
        { key: "done", label: "Done" },
        { key: "doing", label: "Doing" },
        { key: "open", label: "Open" },
      ]}
      accessibilityLabel="Tasks by team"
    >
      <ChartAxis placement="left" />
      <ChartBar stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    geometry::Axis,
    overlay::Placement,
    prelude::*,
};
use nsh_ui::{
    ChartSeries, chart, chart_axis, chart_bar, chart_legend, chart_tooltip,
};

const TEAMS: [&str; 4] = ["Design", "Web", "iOS", "Android"];

fn tasks() -> Rows {
    Rows::from_columns(
        4,
        [
            ("done".into(), vec![14.0, 21.0, 11.0, 9.0]),
            ("doing".into(), vec![5.0, 8.0, 9.0, 6.0]),
            ("open".into(), vec![3.0, 9.0, 12.0, 17.0]),
        ],
    )
}

#[component]
pub fn ChartBarAcrossStacked() -> impl IntoElement {
    chart()
        .data(tasks())
        .x(RowText::from_fn(|i| TEAMS[i].into()))
        .layout(Axis::Vertical)
        .series(vec![
            ChartSeries::new("done", "Done"),
            ChartSeries::new("doing", "Doing"),
            ChartSeries::new("open", "Open"),
        ])
        .accessibility_label("Tasks by team")
        .child(chart_axis().placement(Placement::Left))
        .child(chart_bar().stack("all"))
        .child(chart_tooltip())
        .child(chart_legend())
}`,
  },

  values: {
    tsx: `import { Chart, ChartAxis, ChartBar, ChartTooltip } from "nsh-ui";

const loading = [
  { page: "Home", seconds: 0.8 },
  { page: "Search", seconds: 1.4 },
  { page: "Cart", seconds: 1.1 },
  { page: "Account", seconds: 1.9 },
  { page: "Help", seconds: 0.6 },
];

export function ChartBarValues() {
  return (
    <Chart
      data={loading}
      x="page"
      series={[{ key: "seconds", label: "Loads in" }]}
      format={(v) => \`\${v.toFixed(1)} s\`}
      accessibilityLabel="How long pages take to load"
    >
      <ChartAxis />
      <ChartBar label />
      <ChartTooltip />
    </Chart>
  );
}`,
    rust: `use nsh_core::{
    element::{RowText, Rows},
    prelude::*,
};
use nsh_ui::{
    ChartFormat, ChartSeries, chart, chart_axis, chart_bar, chart_tooltip,
};

const PAGES: [&str; 5] = ["Home", "Search", "Cart", "Account", "Help"];

fn loading() -> Rows {
    Rows::from_columns(5, [("seconds".into(), vec![0.8, 1.4, 1.1, 1.9, 0.6])])
}

#[component]
pub fn ChartBarValues() -> impl IntoElement {
    chart()
        .data(loading())
        .x(RowText::from_fn(|i| PAGES[i].into()))
        .series(vec![ChartSeries::new("seconds", "Loads in")])
        .format(ChartFormat::from_fn(|v| format!("{v:.1} s").into()))
        .accessibility_label("How long pages take to load")
        .child(chart_axis())
        .child(chart_bar().label(true))
        .child(chart_tooltip())
}`,
  },

  ownTooltip: {
    tsx: `import { signal, Text, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartGrid, ChartTooltip } from "nsh-ui";

const hours = [38, 64, 97, 142, 188, 231, 246, 219, 176, 158, 121, 74, 41].map(
  (visitors, i) => ({
    hour: \`\${i + 9}:00\`,
    visitors,
  }),
);

const usual = hours.reduce((sum, h) => sum + h.visitors, 0) / hours.length;

export function ChartBarOwnTooltip() {
  const at = signal(0);
  const over = () => Math.round((hours[at()].visitors / usual - 1) * 100);
  return (
    <Chart
      data={hours}
      x="hour"
      series={[{ key: "visitors", label: "Visitors" }]}
      accessibilityLabel="Visitors by hour"
      onHoverChange={({ index }) => index !== null && at.set(index)}
      crossLineClass="bg-chart-1/10"
    >
      <ChartGrid ticks={4} />
      <ChartAxis ticks={4} />
      <ChartBar />
      <ChartTooltip>
        <View class="gap-1">
          <Text class="text-lg font-semibold tabular-nums text-popover-foreground">
            {\`\${hours[at()].visitors}\`}
          </Text>
          <Text class="text-xs text-muted-foreground">
            {\`\${Math.abs(over())}% \${over() < 0 ? "under" : "over"} the day's average\`}
          </Text>
        </View>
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
    ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_tooltip,
};

const VISITORS: [f64; 13] = [
    38.0, 64.0, 97.0, 142.0, 188.0, 231.0, 246.0, 219.0, 176.0, 158.0, 121.0,
    74.0, 41.0,
];

#[component]
pub fn ChartBarOwnTooltip() -> impl IntoElement {
    let at = signal(0);
    let usual = VISITORS.iter().sum::<f64>() / VISITORS.len() as f64;
    let compared = move || {
        let over = ((VISITORS[at.get()] / usual - 1.0) * 100.0).round();
        let side = if over < 0.0 { "under" } else { "over" };
        format!("{}% {side} the day's average", over.abs())
    };
    chart()
        .data(Rows::from_columns(
            VISITORS.len(),
            [("visitors".into(), VISITORS.to_vec())],
        ))
        .x(RowText::from_fn(|i| format!("{}:00", i + 9).into()))
        .series(vec![ChartSeries::new("visitors", "Visitors")])
        .accessibility_label("Visitors by hour")
        .on_hover_change(move |index: &Option<u32>| {
            if let Some(i) = index {
                at.set(*i as usize);
            }
        })
        .cross_line_class("bg-chart-1/10")
        .child(chart_grid().ticks(4))
        .child(chart_axis().ticks(4))
        .child(chart_bar())
        .child(
            chart_tooltip().child(
                view()
                    .gap_1()
                    .child(
                        text(move || VISITORS[at.get()].to_string())
                            .text_lg()
                            .font_weight(FontWeight::SEMIBOLD)
                            .tabular_nums()
                            .text_color(move || theme().popover_foreground),
                    )
                    .child(
                        text(compared)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            ),
        )
}`,
  },
};
