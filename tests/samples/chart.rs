//! The Chart page's examples.

samples! {
    overview: ChartOverview,
}

mod overview {
    use nsh_core::{
        element::{RowText, Rows},
        overlay::Placement,
        prelude::*,
    };
    use nsh_ui::{
        ChartSeries, chart, chart_area, chart_axis, chart_grid, chart_legend,
        chart_tooltip,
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
                (
                    "tablet".into(),
                    vec![42.0, 61.0, 74.0, 58.0, 90.0, 82.0, 77.0],
                ),
            ],
        )
    }

    #[component]
    pub fn ChartOverview() -> impl IntoElement {
        chart()
            .data(visits())
            .x(RowText::from_fn(|i| MONTHS[i].into()))
            .series(vec![
                ChartSeries::new("desktop", "Desktop"),
                ChartSeries::new("mobile", "Mobile"),
                ChartSeries::new("tablet", "Tablet"),
            ])
            .accessibility_label("Visits by device")
            .child(chart_grid())
            .child(chart_axis().placement(Placement::Left))
            .child(chart_axis())
            .child(chart_area().stack("all"))
            .child(chart_tooltip())
            .child(chart_legend())
    }
}
