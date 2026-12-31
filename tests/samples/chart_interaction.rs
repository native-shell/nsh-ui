//! The Chart Interaction page's examples.

samples! {
    zoom: ChartInteractionZoom,
    range: ChartInteractionRange,
    goal: ChartInteractionGoal,
    period: ChartInteractionPeriod,
    readAbove: ChartInteractionReadAbove,
    series: ChartInteractionSeries,
    ownTooltip: ChartInteractionOwnTooltip,
}

mod zoom {
    use std::ops::Range;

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

    /// The name of the day `i` days after January 1.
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

    /// The visits of the days in `at`, of half a year.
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
    }
}

mod range {
    use nsh_base::theme;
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
    }
}

mod goal {
    use nsh_base::theme;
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
    }
}

mod period {
    use std::ops::Range;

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

    /// The name of the day `i` days after January 1.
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

    /// The visits of the days in `at`, of half a year.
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
    }
}

mod readAbove {
    use nsh_base::theme;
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
    }
}

mod series {
    use nsh_core::{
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
    }
}

mod ownTooltip {
    use nsh_base::theme;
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
    }
}
