// Generated from `../pages/chart-live.tsx` and `tests/samples/chart_live.rs` by `website/scripts/samples.ts`.

export default {
  live: {
    tsx: `import { cleanup, signal, Text, View } from "nsh";
import {
  Button,
  Chart,
  ChartArea,
  ChartAxis,
  ChartEndLabel,
  ChartGrid,
} from "nsh-ui";

function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(
    () => rows.set([...rows().slice(1), row(next++)]),
    ms,
  );
  cleanup(() => clearInterval(timer));
  return rows;
}

export function ChartLiveLive() {
  const rows = stream(1000, 46, (t) => ({
    t,
    load: Math.round(
      50 +
        21 * Math.sin(t / 5) +
        13 * Math.sin(t / 2.3) +
        6 * Math.sin(t * 1.7),
    ),
  }));
  const live = signal(true);
  return (
    <View class="w-full gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm text-muted-foreground">The last 40 seconds</Text>
        <Button variant="outline" size="sm" onPress={() => live.set(!live())}>
          {live() ? "Pause" : "Resume"}
        </Button>
      </View>
      <Chart
        data={rows()}
        x="t"
        series={[{ key: "load", label: "Load" }]}
        live={live()}
        window={40}
        yScale={{ type: "linear", domain: [0, 100] }}
        format={(v) => \`\${v.toFixed(0)}%\`}
        accessibilityLabel="Load"
      >
        <ChartGrid />
        <ChartAxis placement="left" />
        <ChartAxis format={(v) => \`\${v.toFixed(0)}s\`} />
        <ChartArea />
        <ChartEndLabel />
      </Chart>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_base::theme;
use nsh_core::{element::Rows, overlay::Placement, prelude::*};
use nsh_ui::{
    ButtonVariant, ChartFormat, ChartScale, ChartSeries, ChartTickFormat,
    PressEvent, Size, button, chart, chart_area, chart_axis, chart_end_label,
    chart_grid,
};

/// The load of each second: \`46\` rows from \`first\` on.
fn rows(first: u32) -> Rows {
    let t: Vec<f64> = (first..first + 46).map(f64::from).collect();
    let load = t
        .iter()
        .map(|t| {
            (50.0
                + 21.0 * (t / 5.0).sin()
                + 13.0 * (t / 2.3).sin()
                + 6.0 * (t * 1.7).sin())
            .round()
        })
        .collect();
    Rows::from_columns(46, [("t".into(), t), ("load".into(), load)])
}

#[component]
pub fn ChartLiveLive() -> impl IntoElement {
    let first = signal(0);
    set_interval(Duration::from_millis(1000), move || {
        first.update(|t| *t += 1)
    });
    let live = signal(true);
    view()
        .w_full()
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text("The last 40 seconds")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(Size::Sm)
                        .on_press(move |_: &PressEvent| {
                            live.update(|l| *l = !*l)
                        })
                        .child(text(move || {
                            if live.get() { "Pause" } else { "Resume" }
                        })),
                ),
        )
        .child(
            chart()
                .data(move || rows(first.get()))
                .x("t")
                .series(vec![ChartSeries::new("load", "Load")])
                .live(move || live.get())
                .window(40.0)
                .y_scale(ChartScale::Linear {
                    domain: Some([0.0, 100.0]),
                    reverse: false,
                })
                .format(ChartFormat::from_fn(|v| format!("{v:.0}%").into()))
                .accessibility_label("Load")
                .child(chart_grid())
                .child(chart_axis().placement(Placement::Left))
                .child(chart_axis().format(ChartTickFormat::from_fn(|v, _| {
                    format!("{v:.0}s").into()
                })))
                .child(chart_area())
                .child(chart_end_label()),
        )
}`,
  },

  two: {
    tsx: `import { cleanup, signal } from "nsh";
import {
  Chart,
  ChartEndLabel,
  ChartGrid,
  ChartLegend,
  ChartLine,
  ChartTooltip,
} from "nsh-ui";

function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(
    () => rows.set([...rows().slice(1), row(next++)]),
    ms,
  );
  cleanup(() => clearInterval(timer));
  return rows;
}

export function ChartLiveTwo() {
  const rows = stream(1000, 34, (t) => ({
    t,
    down: Math.round(64 + 14 * Math.sin(t / 6) + 9 * Math.sin(t / 1.9)),
    up: Math.round(27 + 8 * Math.sin(t / 4) + 5 * Math.sin(t / 1.3)),
  }));
  return (
    <Chart
      data={rows()}
      x="t"
      series={[
        { key: "down", label: "Download" },
        { key: "up", label: "Upload" },
      ]}
      live
      window={30}
      yScale={{ type: "linear", domain: [0, 100] }}
      accessibilityLabel="Download and upload, in megabits"
    >
      <ChartGrid />
      <ChartLine />
      <ChartEndLabel />
      <ChartTooltip nameClass="hidden" />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::{element::Rows, prelude::*};
use nsh_ui::{
    ChartScale, ChartSeries, chart, chart_end_label, chart_grid, chart_legend,
    chart_line, chart_tooltip,
};

/// What came down and went up in each second: \`34\` rows from \`first\` on.
fn rows(first: u32) -> Rows {
    let t: Vec<f64> = (first..first + 34).map(f64::from).collect();
    let down = t
        .iter()
        .map(|t| {
            (64.0 + 14.0 * (t / 6.0).sin() + 9.0 * (t / 1.9).sin()).round()
        })
        .collect();
    let up = t
        .iter()
        .map(|t| (27.0 + 8.0 * (t / 4.0).sin() + 5.0 * (t / 1.3).sin()).round())
        .collect();
    Rows::from_columns(
        34,
        [("t".into(), t), ("down".into(), down), ("up".into(), up)],
    )
}

#[component]
pub fn ChartLiveTwo() -> impl IntoElement {
    let first = signal(0);
    set_interval(Duration::from_millis(1000), move || {
        first.update(|t| *t += 1)
    });
    chart()
        .data(move || rows(first.get()))
        .x("t")
        .series(vec![
            ChartSeries::new("down", "Download"),
            ChartSeries::new("up", "Upload"),
        ])
        .live(true)
        .window(30.0)
        .y_scale(ChartScale::Linear {
            domain: Some([0.0, 100.0]),
            reverse: false,
        })
        .accessibility_label("Download and upload, in megabits")
        .child(chart_grid())
        .child(chart_line())
        .child(chart_end_label())
        .child(chart_tooltip().name_class("hidden"))
        .child(chart_legend())
}`,
  },

  number: {
    tsx: `import { cleanup, signal, Text, View } from "nsh";
import { Chart, ChartArea, ChartHighlight } from "nsh-ui";

function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(
    () => rows.set([...rows().slice(1), row(next++)]),
    ms,
  );
  cleanup(() => clearInterval(timer));
  return rows;
}

export function ChartLiveNumber() {
  const rows = stream(500, 46, (t) => ({
    t,
    requests: Math.round(
      420 + 90 * Math.sin(t / 7) + 60 * Math.sin(t / 2.9) + ((t * 31) % 40),
    ),
  }));
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tabular-nums text-foreground">{\`\${rows().at(-1)!.requests}\`}</Text>
        <Text class="text-sm text-muted-foreground">requests a second</Text>
      </View>
      <Chart
        data={rows()}
        x="t"
        series={[{ key: "requests", label: "Requests" }]}
        live
        window={40}
        accessibilityLabel="Requests a second"
      >
        <ChartArea />
        {/* The number above says it while the user is on no row. */}
        <ChartHighlight tagClass="hidden" />
      </Chart>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_base::theme;
use nsh_core::{element::Rows, prelude::*};
use nsh_ui::{ChartSeries, chart, chart_area, chart_highlight};

const ROWS: u32 = 46;

/// The requests in the second before \`t\`.
fn requests(t: u32) -> f64 {
    let rest = f64::from(t * 31 % 40);
    let t = f64::from(t);
    (420.0 + 90.0 * (t / 7.0).sin() + 60.0 * (t / 2.9).sin() + rest).round()
}

/// The newest rows, from \`first\` on.
fn rows(first: u32) -> Rows {
    let t = first..first + ROWS;
    Rows::from_columns(
        ROWS as usize,
        [
            ("t".into(), t.clone().map(f64::from).collect()),
            ("requests".into(), t.map(requests).collect()),
        ],
    )
}

#[component]
pub fn ChartLiveNumber() -> impl IntoElement {
    let first = signal(0);
    set_interval(Duration::from_millis(500), move || {
        first.update(|t| *t += 1)
    });
    let newest = move || requests(first.get() + ROWS - 1).to_string();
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
                    text(newest)
                        .text_2xl()
                        .font_weight(FontWeight::SEMIBOLD)
                        .tabular_nums()
                        .text_color(move || theme().foreground),
                )
                .child(
                    text("requests a second")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            chart()
                .data(move || rows(first.get()))
                .x("t")
                .series(vec![ChartSeries::new("requests", "Requests")])
                .live(true)
                .window(40.0)
                .accessibility_label("Requests a second")
                .child(chart_area())
                // The number above says it while the user is on no row.
                .child(chart_highlight().tag_class("hidden")),
        )
}`,
  },

  stacked: {
    tsx: `import { cleanup, signal } from "nsh";
import { Chart, ChartArea, ChartGrid, ChartLegend, ChartTooltip } from "nsh-ui";

function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(
    () => rows.set([...rows().slice(1), row(next++)]),
    ms,
  );
  cleanup(() => clearInterval(timer));
  return rows;
}

export function ChartLiveStacked() {
  const rows = stream(1000, 34, (t) => ({
    t,
    reads: Math.round(34 + 12 * Math.sin(t / 5) + 5 * Math.sin(t / 1.7)),
    writes: Math.round(18 + 7 * Math.sin(t / 3.1)),
    other: Math.round(9 + 4 * Math.sin(t / 2.2)),
  }));
  return (
    <Chart
      data={rows()}
      x="t"
      series={[
        { key: "reads", label: "Reads" },
        { key: "writes", label: "Writes" },
        { key: "other", label: "Other" },
      ]}
      live
      window={30}
      yScale={{ type: "linear", domain: [0, 90] }}
      accessibilityLabel="What the disk does"
    >
      <ChartGrid />
      <ChartArea stack="all" />
      <ChartTooltip nameClass="hidden" />
      <ChartLegend />
    </Chart>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::{element::Rows, prelude::*};
use nsh_ui::{
    ChartScale, ChartSeries, chart, chart_area, chart_grid, chart_legend,
    chart_tooltip,
};

/// What the disk did in each second: \`34\` rows from \`first\` on.
fn rows(first: u32) -> Rows {
    let t: Vec<f64> = (first..first + 34).map(f64::from).collect();
    let reads = t
        .iter()
        .map(|t| {
            (34.0 + 12.0 * (t / 5.0).sin() + 5.0 * (t / 1.7).sin()).round()
        })
        .collect();
    let writes = t
        .iter()
        .map(|t| (18.0 + 7.0 * (t / 3.1).sin()).round())
        .collect();
    let other = t
        .iter()
        .map(|t| (9.0 + 4.0 * (t / 2.2).sin()).round())
        .collect();
    Rows::from_columns(
        34,
        [
            ("t".into(), t),
            ("reads".into(), reads),
            ("writes".into(), writes),
            ("other".into(), other),
        ],
    )
}

#[component]
pub fn ChartLiveStacked() -> impl IntoElement {
    let first = signal(0);
    set_interval(Duration::from_millis(1000), move || {
        first.update(|t| *t += 1)
    });
    chart()
        .data(move || rows(first.get()))
        .x("t")
        .series(vec![
            ChartSeries::new("reads", "Reads"),
            ChartSeries::new("writes", "Writes"),
            ChartSeries::new("other", "Other"),
        ])
        .live(true)
        .window(30.0)
        .y_scale(ChartScale::Linear {
            domain: Some([0.0, 90.0]),
            reverse: false,
        })
        .accessibility_label("What the disk does")
        .child(chart_grid())
        .child(chart_area().stack("all"))
        .child(chart_tooltip().name_class("hidden"))
        .child(chart_legend())
}`,
  },

  ownScale: {
    tsx: `import { cleanup, signal } from "nsh";
import { Chart, ChartAxis, ChartGrid, ChartLine } from "nsh-ui";

function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(
    () => rows.set([...rows().slice(1), row(next++)]),
    ms,
  );
  cleanup(() => clearInterval(timer));
  return rows;
}

export function ChartLiveOwnScale() {
  const rows = stream(1000, 34, (t) => ({
    t,
    altitude: Math.round(
      1240 + 210 * Math.sin(t / 19) + 24 * Math.sin(t / 3) + ((t * 17) % 13),
    ),
  }));
  return (
    <Chart
      data={rows()}
      x="t"
      series={[{ key: "altitude", label: "Altitude" }]}
      live
      window={30}
      format={(v) => \`\${v.toLocaleString("en-US")} m\`}
      accessibilityLabel="Altitude"
    >
      <ChartGrid ticks={4} />
      <ChartAxis placement="right" ticks={4} />
      <ChartAxis format={(v) => \`\${v}s\`} ticks={4} />
      <ChartLine />
    </Chart>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::{element::Rows, overlay::Placement, prelude::*};
use nsh_ui::{
    ChartFormat, ChartSeries, ChartTickFormat, chart, chart_axis, chart_grid,
    chart_line,
};

/// The altitude at each second: \`34\` rows from \`first\` on.
fn rows(first: u32) -> Rows {
    let t: Vec<f64> = (first..first + 34).map(f64::from).collect();
    let altitude = t
        .iter()
        .map(|t| {
            (1240.0
                + 210.0 * (t / 19.0).sin()
                + 24.0 * (t / 3.0).sin()
                + (t * 17.0) % 13.0)
                .round()
        })
        .collect();
    Rows::from_columns(34, [("t".into(), t), ("altitude".into(), altitude)])
}

/// A height with its thousands grouped.
fn meters(v: f64) -> String {
    let v = v.round() as u32;
    if v < 1000 {
        format!("{v} m")
    } else {
        format!("{},{:03} m", v / 1000, v % 1000)
    }
}

#[component]
pub fn ChartLiveOwnScale() -> impl IntoElement {
    let first = signal(0);
    set_interval(Duration::from_millis(1000), move || {
        first.update(|t| *t += 1)
    });
    chart()
        .data(move || rows(first.get()))
        .x("t")
        .series(vec![ChartSeries::new("altitude", "Altitude")])
        .live(true)
        .window(30.0)
        .format(ChartFormat::from_fn(|v| meters(v).into()))
        .accessibility_label("Altitude")
        .child(chart_grid().ticks(4))
        .child(chart_axis().placement(Placement::Right).ticks(4))
        .child(
            chart_axis()
                .format(ChartTickFormat::from_fn(|v, _| format!("{v}s").into()))
                .ticks(4),
        )
        .child(chart_line())
}`,
  },

  held: {
    tsx: `import { cleanup, signal } from "nsh";
import { Chart, ChartAxis, ChartEndLabel, ChartGrid, ChartLine } from "nsh-ui";

function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(
    () => rows.set([...rows().slice(1), row(next++)]),
    ms,
  );
  cleanup(() => clearInterval(timer));
  return rows;
}

export function ChartLiveHeld() {
  const rows = stream(500, 46, (t) => ({
    t,
    level: Math.round(
      48 + 26 * Math.sin(t / 3.4) * Math.cos(t / 11) + ((t * 29) % 17),
    ),
  }));
  const pointedAt = signal(false);
  return (
    <Chart
      data={rows()}
      x="t"
      series={[{ key: "level", label: "Level" }]}
      live={!pointedAt()}
      window={40}
      yScale={{ type: "linear", domain: [0, 100] }}
      onHoverChange={({ index }) => pointedAt.set(index !== null)}
      accessibilityLabel="Sound level"
    >
      <ChartGrid />
      <ChartAxis placement="left" ticks={3} />
      <ChartLine curve="linear" />
      <ChartEndLabel />
    </Chart>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::{element::Rows, overlay::Placement, prelude::*};
use nsh_ui::{
    ChartCurve, ChartScale, ChartSeries, chart, chart_axis, chart_end_label,
    chart_grid, chart_line,
};

/// The level of each half second: \`46\` rows from \`first\` on.
fn rows(first: u32) -> Rows {
    let t: Vec<f64> = (first..first + 46).map(f64::from).collect();
    let level = t
        .iter()
        .map(|t| {
            (48.0
                + 26.0 * (t / 3.4).sin() * (t / 11.0).cos()
                + (t * 29.0) % 17.0)
                .round()
        })
        .collect();
    Rows::from_columns(46, [("t".into(), t), ("level".into(), level)])
}

#[component]
pub fn ChartLiveHeld() -> impl IntoElement {
    let first = signal(0);
    set_interval(Duration::from_millis(500), move || {
        first.update(|t| *t += 1)
    });
    let pointed_at = signal(false);
    chart()
        .data(move || rows(first.get()))
        .x("t")
        .series(vec![ChartSeries::new("level", "Level")])
        .live(move || !pointed_at.get())
        .window(40.0)
        .y_scale(ChartScale::Linear {
            domain: Some([0.0, 100.0]),
            reverse: false,
        })
        .on_hover_change(move |index: &Option<u32>| {
            pointed_at.set(index.is_some())
        })
        .accessibility_label("Sound level")
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left).ticks(3))
        .child(chart_line().curve(ChartCurve::Linear))
        .child(chart_end_label())
}`,
  },

  noRows: {
    tsx: `import { Text, View } from "nsh";
import { Chart, ChartArea, ChartGrid } from "nsh-ui";

export function ChartLiveNoRows() {
  return (
    <View class="w-full">
      <Chart
        data={[]}
        x="t"
        series={[{ key: "load", label: "Load" }]}
        accessibilityLabel="Load"
      >
        <ChartGrid />
        <ChartArea />
      </Chart>
      <View class="absolute inset-0 items-center justify-center">
        <Text class="bg-background px-3 text-sm text-muted-foreground">
          No data yet
        </Text>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{element::Rows, prelude::*};
use nsh_ui::{ChartSeries, chart, chart_area, chart_grid};

#[component]
pub fn ChartLiveNoRows() -> impl IntoElement {
    view()
        .w_full()
        .child(
            chart()
                .data(Rows::default())
                .x("t")
                .series(vec![ChartSeries::new("load", "Load")])
                .accessibility_label("Load")
                .child(chart_grid())
                .child(chart_area()),
        )
        .child(
            view()
                .absolute()
                .inset_0()
                .items_center()
                .justify_center()
                .child(
                    text("No data yet")
                        .px_3()
                        .bg(move || theme().background)
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}`,
  },
};
