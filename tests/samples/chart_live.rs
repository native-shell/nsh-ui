//! The Live Chart page's examples.

samples! {
    live: ChartLiveLive,
    two: ChartLiveTwo,
    number: ChartLiveNumber,
    stacked: ChartLiveStacked,
    ownScale: ChartLiveOwnScale,
    held: ChartLiveHeld,
    noRows: ChartLiveNoRows,
}

mod live {
    use std::time::Duration;

    use nsh_base::theme;
    use nsh_core::{element::Rows, overlay::Placement, prelude::*};
    use nsh_ui::{
        ButtonVariant, ChartFormat, ChartScale, ChartSeries, ChartTickFormat,
        PressEvent, Size, button, chart, chart_area, chart_axis, chart_end_label,
        chart_grid,
    };

    /// The load of each second: `46` rows from `first` on.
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
    }
}

mod two {
    use std::time::Duration;

    use nsh_core::{element::Rows, prelude::*};
    use nsh_ui::{
        ChartScale, ChartSeries, chart, chart_end_label, chart_grid, chart_legend,
        chart_line, chart_tooltip,
    };

    /// What came down and went up in each second: `34` rows from `first` on.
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
    }
}

mod number {
    use std::time::Duration;

    use nsh_base::theme;
    use nsh_core::{element::Rows, prelude::*};
    use nsh_ui::{ChartSeries, chart, chart_area, chart_highlight};

    const ROWS: u32 = 46;

    /// The requests in the second before `t`.
    fn requests(t: u32) -> f64 {
        let rest = f64::from(t * 31 % 40);
        let t = f64::from(t);
        (420.0 + 90.0 * (t / 7.0).sin() + 60.0 * (t / 2.9).sin() + rest).round()
    }

    /// The newest rows, from `first` on.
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
    }
}

mod stacked {
    use std::time::Duration;

    use nsh_core::{element::Rows, prelude::*};
    use nsh_ui::{
        ChartScale, ChartSeries, chart, chart_area, chart_grid, chart_legend,
        chart_tooltip,
    };

    /// What the disk did in each second: `34` rows from `first` on.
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
    }
}

mod ownScale {
    use std::time::Duration;

    use nsh_core::{element::Rows, overlay::Placement, prelude::*};
    use nsh_ui::{
        ChartFormat, ChartSeries, ChartTickFormat, chart, chart_axis, chart_grid,
        chart_line,
    };

    /// The altitude at each second: `34` rows from `first` on.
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
    }
}

mod held {
    use std::time::Duration;

    use nsh_core::{element::Rows, overlay::Placement, prelude::*};
    use nsh_ui::{
        ChartCurve, ChartScale, ChartSeries, chart, chart_axis, chart_end_label,
        chart_grid, chart_line,
    };

    /// The level of each half second: `46` rows from `first` on.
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
    }
}

mod noRows {
    use nsh_base::theme;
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
    }
}
