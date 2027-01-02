//! The Area Chart page's examples.

samples! {
    single: ChartAreaSingle,
    stacked: ChartAreaStacked,
    besideNumber: ChartAreaBesideNumber,
    overlapping: ChartAreaOverlapping,
    solid: ChartAreaSolid,
    signed: ChartAreaSigned,
    plan: ChartAreaPlan,
    band: ChartAreaBand,
    steps: ChartAreaSteps,
    shares: ChartAreaShares,
}

mod single {
    use nsh_core::{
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
    }
}

mod stacked {
    use nsh_core::{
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
    }
}

mod besideNumber {
    use nsh_base::theme;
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
    }
}

mod overlapping {
    use nsh_core::{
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
    }
}

mod solid {
    use nsh_core::{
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
    }
}

mod signed {
    use nsh_core::{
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
    }
}

mod plan {
    use nsh_core::{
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
    }
}

mod band {
    use nsh_base::theme;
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
    }
}

mod steps {
    use nsh_core::{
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
    }
}

mod shares {
    use nsh_core::{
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
    }
}
