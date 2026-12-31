//! The Bar Chart page's examples.

samples! {
    grouped: ChartBarGrouped,
    single: ChartBarSingle,
    stacked: ChartBarStacked,
    segmented: ChartBarSegmented,
    across: ChartBarAcross,
    days: ChartBarDays,
    totals: ChartBarTotals,
    withLine: ChartBarWithLine,
    standingOut: ChartBarStandingOut,
    signed: ChartBarSigned,
    acrossStacked: ChartBarAcrossStacked,
    values: ChartBarValues,
    ownTooltip: ChartBarOwnTooltip,
}

mod grouped {
    use nsh_core::{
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
    }
}

mod single {
    use nsh_core::{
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
    }
}

mod stacked {
    use nsh_core::{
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
    }
}

mod segmented {
    use nsh_core::{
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
    }
}

mod across {
    use nsh_core::{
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
    }
}

mod days {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartSeries, chart, chart_axis, chart_bar, chart_grid, chart_tooltip,
    };

    const MONTHS: [(&str, usize); 3] = [("Apr", 30), ("May", 31), ("Jun", 30)];

    /// The name of the day `i` days after April 1.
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
    }
}

mod totals {
    use nsh_core::{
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
    }
}

mod withLine {
    use nsh_core::{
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
    }
}

mod standingOut {
    use nsh_base::theme;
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
    }
}

mod signed {
    use nsh_core::{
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
    }
}

mod acrossStacked {
    use nsh_core::{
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
    }
}

mod values {
    use nsh_core::{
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
    }
}

mod ownTooltip {
    use nsh_base::theme;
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
    }
}
