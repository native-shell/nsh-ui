//! The Line Chart page's examples.

samples! {
    several: ChartLineSeveral,
    forecast: ChartLineForecast,
    dots: ChartLineDots,
    steps: ChartLineSteps,
    standingOut: ChartLineStandingOut,
    year: ChartLineYear,
    newest: ChartLineNewest,
    firstOnTop: ChartLineFirstOnTop,
    limit: ChartLineLimit,
    uneven: ChartLineUneven,
}

mod several {
    use nsh_core::{
        element::{RowText, Rows},
        overlay::Placement,
        prelude::*,
    };
    use nsh_ui::{
        ChartSeries, chart, chart_axis, chart_grid, chart_legend, chart_line,
        chart_tooltip,
    };

    const MONTHS: [&str; 12] = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
        "Nov", "Dec",
    ];

    fn people() -> Rows {
        Rows::from_columns(
            12,
            [
                (
                    "web".into(),
                    vec![
                        4200.0, 4480.0, 4310.0, 4920.0, 5260.0, 5080.0, 5640.0,
                        6120.0, 5890.0, 6430.0, 6910.0, 7240.0,
                    ],
                ),
                (
                    "ios".into(),
                    vec![
                        2100.0, 2360.0, 2740.0, 2650.0, 3120.0, 3680.0, 3450.0,
                        3870.0, 4420.0, 4760.0, 4610.0, 5180.0,
                    ],
                ),
                (
                    "android".into(),
                    vec![
                        1520.0, 1470.0, 1730.0, 1980.0, 1890.0, 2210.0, 2540.0,
                        2430.0, 2820.0, 2710.0, 3090.0, 3340.0,
                    ],
                ),
            ],
        )
    }

    #[component]
    pub fn ChartLineSeveral() -> impl IntoElement {
        chart()
            .data(people())
            .x(RowText::from_fn(|i| MONTHS[i].into()))
            .series(vec![
                ChartSeries::new("web", "Web"),
                ChartSeries::new("ios", "iOS"),
                ChartSeries::new("android", "Android"),
            ])
            .accessibility_label("Active people by platform")
            .child(chart_grid())
            .child(chart_axis().placement(Placement::Left))
            .child(chart_axis())
            .child(chart_line())
            .child(chart_tooltip())
            .child(chart_legend())
    }
}

mod forecast {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartFormat, ChartLineVariant, ChartSeries, chart, chart_axis, chart_grid,
        chart_legend, chart_line, chart_tooltip,
    };

    const DAYS: [&str; 7] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    /// A value that is not there yet is no number.
    fn weather() -> Rows {
        Rows::from_columns(
            7,
            [
                (
                    "measured".into(),
                    vec![12.4, 14.1, 13.2, 16.8, f64::NAN, f64::NAN, f64::NAN],
                ),
                (
                    "forecast".into(),
                    vec![12.0, 13.2, 14.0, 15.6, 17.4, 18.3, 16.9],
                ),
            ],
        )
    }

    #[component]
    pub fn ChartLineForecast() -> impl IntoElement {
        chart()
            .data(weather())
            .x(RowText::from_fn(|i| DAYS[i].into()))
            .series(vec![
                ChartSeries::new("measured", "Measured"),
                ChartSeries::new("forecast", "Forecast"),
            ])
            .format(ChartFormat::from_fn(|v| format!("{v:.1}°").into()))
            .accessibility_label("Temperature")
            .child(chart_grid().ticks(4))
            .child(chart_axis())
            .child(
                chart_line()
                    .series_key("forecast")
                    .variant(ChartLineVariant::Dashed),
            )
            .child(chart_line().series_key("measured"))
            .child(chart_tooltip())
            .child(chart_legend())
    }
}

mod dots {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartCurve, ChartFormat, ChartSeries, chart, chart_axis, chart_grid,
        chart_line, chart_tooltip,
    };

    fn sessions() -> Rows {
        Rows::from_columns(
            8,
            [(
                "minutes".into(),
                vec![6.2, 7.1, 6.6, 8.4, 7.9, 9.3, 8.8, 10.1],
            )],
        )
    }

    #[component]
    pub fn ChartLineDots() -> impl IntoElement {
        chart()
            .data(sessions())
            .x(RowText::from_fn(|i| format!("W{}", i + 1).into()))
            .series(vec![ChartSeries::new("minutes", "Average visit")])
            .format(ChartFormat::from_fn(|v| format!("{v} min").into()))
            .accessibility_label("Length of a visit by week")
            .child(chart_grid().ticks(4))
            .child(chart_axis())
            .child(chart_line().curve(ChartCurve::Linear).dot(true))
            .child(chart_tooltip())
    }
}

mod steps {
    use nsh_core::{
        element::{RowText, Rows},
        overlay::Placement,
        prelude::*,
    };
    use nsh_ui::{
        ChartCurve, ChartSeries, chart, chart_axis, chart_grid, chart_line,
        chart_tooltip,
    };

    const MONTHS: [&str; 12] = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
        "Nov", "Dec",
    ];

    fn plan() -> Rows {
        Rows::from_columns(
            12,
            [(
                "seats".into(),
                vec![
                    12.0, 12.0, 12.0, 18.0, 18.0, 25.0, 25.0, 25.0, 21.0, 21.0,
                    34.0, 34.0,
                ],
            )],
        )
    }

    #[component]
    pub fn ChartLineSteps() -> impl IntoElement {
        chart()
            .data(plan())
            .x(RowText::from_fn(|i| MONTHS[i].into()))
            .series(vec![ChartSeries::new("seats", "Seats")])
            .accessibility_label("Seats by month")
            .child(chart_grid())
            .child(chart_axis().placement(Placement::Left).ticks(4))
            .child(chart_axis())
            .child(chart_line().curve(ChartCurve::StepAfter))
            .child(chart_tooltip())
    }
}

mod standingOut {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartSeries, chart, chart_axis, chart_grid, chart_line, chart_tooltip,
    };

    fn guides() -> Rows {
        Rows::from_columns(
            8,
            [
                (
                    "start".into(),
                    vec![310.0, 360.0, 420.0, 540.0, 610.0, 740.0, 820.0, 960.0],
                ),
                (
                    "theming".into(),
                    vec![420.0, 450.0, 430.0, 470.0, 460.0, 490.0, 510.0, 500.0],
                ),
                (
                    "layout".into(),
                    vec![380.0, 350.0, 370.0, 410.0, 390.0, 420.0, 400.0, 440.0],
                ),
                (
                    "motion".into(),
                    vec![210.0, 240.0, 230.0, 260.0, 250.0, 280.0, 270.0, 290.0],
                ),
                (
                    "icons".into(),
                    vec![260.0, 250.0, 290.0, 280.0, 310.0, 300.0, 330.0, 320.0],
                ),
            ],
        )
    }

    #[component]
    pub fn ChartLineStandingOut() -> impl IntoElement {
        chart()
            .data(guides())
            .x(RowText::from_fn(|i| format!("W{}", i + 1).into()))
            .series(vec![
                ChartSeries::new("start", "Getting started"),
                ChartSeries::new("theming", "Theming"),
                ChartSeries::new("layout", "Layout"),
                ChartSeries::new("motion", "Motion"),
                ChartSeries::new("icons", "Icons"),
            ])
            .accessibility_label("Readers by guide")
            .child(chart_grid().ticks(4))
            .child(chart_axis())
            .children(["theming", "layout", "motion", "icons"].map(|key| {
                chart_line()
                    .series_key(key)
                    .line_class("stroke-muted-foreground/35")
                    .hover_dot_class("bg-muted-foreground")
            }))
            .child(chart_line().series_key("start"))
            .child(chart_tooltip().swatch_class("hidden"))
    }
}

mod year {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartCurve, ChartSeries, chart, chart_axis, chart_grid, chart_line,
        chart_tooltip,
    };

    const MONTHS: [(&str, usize); 12] = [
        ("Jan", 31),
        ("Feb", 28),
        ("Mar", 31),
        ("Apr", 30),
        ("May", 31),
        ("Jun", 30),
        ("Jul", 31),
        ("Aug", 31),
        ("Sep", 30),
        ("Oct", 31),
        ("Nov", 30),
        ("Dec", 31),
    ];

    /// The name of the day `i` days after January 1.
    fn day(mut i: usize) -> String {
        for (month, days) in MONTHS {
            if i < days {
                return format!("{month} {}", i + 1);
            }
            i -= days;
        }
        String::new()
    }

    /// A year of days: more in summer, fewer on weekends.
    fn year() -> Rows {
        let rides = (0..365).map(|i| {
            let t = f64::from(i);
            let season = 900.0 + 420.0 * ((t - 80.0) / 58.0).sin();
            // January 1 was a Thursday.
            let weekend = (i + 4) % 7 % 6 == 0;
            let waves = 110.0 * (t / 6.1).sin() + 70.0 * (t / 2.3).sin();
            let rest = f64::from(i * 53 % 60);
            (season * if weekend { 0.88 } else { 1.0 } + waves + rest).round()
        });
        Rows::from_columns(365, [("rides".into(), rides.collect())])
    }

    #[component]
    pub fn ChartLineYear() -> impl IntoElement {
        chart()
            .data(year())
            .x(RowText::from_fn(|i| day(i).into()))
            .series(vec![ChartSeries::new("rides", "Rides")])
            .accessibility_label("Rides in a year")
            .child(chart_grid().ticks(4))
            .child(chart_axis().tick_values(vec![0.0, 90.0, 181.0, 273.0]))
            .child(
                chart_line()
                    .curve(ChartCurve::Linear)
                    .line_class("stroke-[1.25px]"),
            )
            .child(chart_tooltip())
    }
}

mod newest {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartSeries, chart, chart_axis, chart_end_label, chart_grid, chart_legend,
        chart_line, chart_tooltip,
    };

    const MONTHS: [&str; 12] = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
        "Nov", "Dec",
    ];

    fn reviews() -> Rows {
        Rows::from_columns(
            12,
            [
                (
                    "open".into(),
                    vec![
                        48.0, 52.0, 47.0, 58.0, 63.0, 55.0, 61.0, 70.0, 64.0, 73.0,
                        69.0, 78.0,
                    ],
                ),
                (
                    "closed".into(),
                    vec![
                        30.0, 34.0, 41.0, 38.0, 44.0, 49.0, 43.0, 47.0, 52.0, 50.0,
                        57.0, 55.0,
                    ],
                ),
            ],
        )
    }

    #[component]
    pub fn ChartLineNewest() -> impl IntoElement {
        chart()
            .data(reviews())
            .x(RowText::from_fn(|i| MONTHS[i].into()))
            .series(vec![
                ChartSeries::new("open", "Opened"),
                ChartSeries::new("closed", "Closed"),
            ])
            .accessibility_label("Reviews by month")
            .child(chart_grid().ticks(4))
            .child(chart_axis())
            .child(chart_line())
            .child(chart_end_label())
            .child(chart_tooltip())
            .child(chart_legend())
    }
}

mod firstOnTop {
    use nsh_core::{
        element::{RowText, Rows},
        overlay::Placement,
        prelude::*,
    };
    use nsh_ui::{
        ChartCurve, ChartFormat, ChartScale, ChartSeries, chart, chart_axis,
        chart_grid, chart_line, chart_tooltip,
    };

    const MONTHS: [&str; 12] = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
        "Nov", "Dec",
    ];

    fn rank() -> Rows {
        Rows::from_columns(
            12,
            [(
                "place".into(),
                vec![9.0, 8.0, 8.0, 6.0, 7.0, 5.0, 4.0, 4.0, 2.0, 3.0, 1.0, 1.0],
            )],
        )
    }

    #[component]
    pub fn ChartLineFirstOnTop() -> impl IntoElement {
        chart()
            .data(rank())
            .x(RowText::from_fn(|i| MONTHS[i].into()))
            .series(vec![ChartSeries::new("place", "Place")])
            .y_scale(ChartScale::Linear {
                domain: Some([1.0, 10.0]),
                reverse: true,
            })
            .format(ChartFormat::from_fn(|v| format!("#{v}").into()))
            .accessibility_label("Place in the search results")
            .child(chart_grid())
            .child(
                chart_axis()
                    .placement(Placement::Left)
                    .tick_values(vec![1.0, 4.0, 7.0, 10.0]),
            )
            .child(chart_axis())
            .child(chart_line().curve(ChartCurve::Linear).dot(true))
            .child(chart_tooltip())
    }
}

mod limit {
    use nsh_core::{
        element::{RowText, Rows},
        prelude::*,
    };
    use nsh_ui::{
        ChartFormat, ChartSeries, chart, chart_axis, chart_grid, chart_line,
        chart_reference_line, chart_tooltip,
    };

    fn answers() -> Rows {
        Rows::from_columns(
            13,
            [(
                "ms".into(),
                vec![
                    212.0, 240.0, 228.0, 265.0, 251.0, 298.0, 342.0, 417.0, 436.0,
                    371.0, 302.0, 268.0, 244.0,
                ],
            )],
        )
    }

    #[component]
    pub fn ChartLineLimit() -> impl IntoElement {
        chart()
            .data(answers())
            .x(RowText::from_fn(|i| format!("{}:00", i + 8).into()))
            .series(vec![ChartSeries::new("ms", "Response")])
            .format(ChartFormat::from_fn(|v| format!("{v} ms").into()))
            .accessibility_label("Response time by hour")
            .child(chart_grid().ticks(4))
            .child(chart_axis().ticks(4))
            .child(chart_line())
            .child(chart_reference_line().value(400.0).label("Limit"))
            .child(chart_tooltip())
    }
}

mod uneven {
    use nsh_core::{element::Rows, overlay::Placement, prelude::*};
    use nsh_ui::{
        ChartCurve, ChartFormat, ChartScale, ChartSeries, ChartTickFormat, chart,
        chart_axis, chart_grid, chart_line, chart_tooltip,
    };

    /// Read when somebody looked, not at even times.
    fn battery() -> Rows {
        Rows::from_columns(
            9,
            [
                (
                    "minute".into(),
                    vec![0.0, 22.0, 31.0, 95.0, 104.0, 112.0, 190.0, 205.0, 240.0],
                ),
                (
                    "level".into(),
                    vec![96.0, 91.0, 90.0, 68.0, 61.0, 58.0, 31.0, 52.0, 88.0],
                ),
            ],
        )
    }

    #[component]
    pub fn ChartLineUneven() -> impl IntoElement {
        chart()
            .data(battery())
            .x("minute")
            .x_scale(ChartScale::Linear {
                domain: None,
                reverse: false,
            })
            .series(vec![ChartSeries::new("level", "Battery")])
            .format(ChartFormat::from_fn(|v| format!("{v}%").into()))
            .accessibility_label("Battery level")
            .child(chart_grid())
            .child(chart_axis().placement(Placement::Left).ticks(4))
            .child(
                chart_axis()
                    .tick_values(vec![0.0, 60.0, 120.0, 180.0, 240.0])
                    .format(ChartTickFormat::from_fn(|v, _| {
                        format!("{} h", v / 60.0).into()
                    })),
            )
            .child(chart_line().curve(ChartCurve::Linear).dot(true))
            .child(chart_tooltip())
    }
}
