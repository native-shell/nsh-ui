// Generated from `../pages/chart.tsx` and `tests/samples/chart.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import {
  Chart,
  ChartArea,
  ChartAxis,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "nsh-ui";

const visits = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 61 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 74 },
  { month: "Apr", desktop: 173, mobile: 190, tablet: 58 },
  { month: "May", desktop: 209, mobile: 130, tablet: 90 },
  { month: "Jun", desktop: 264, mobile: 140, tablet: 82 },
  { month: "Jul", desktop: 290, mobile: 165, tablet: 77 },
];

export function ChartOverview() {
  return (
    <Chart
      data={visits}
      x="month"
      series={[
        { key: "desktop", label: "Desktop" },
        { key: "mobile", label: "Mobile" },
        { key: "tablet", label: "Tablet" },
      ]}
      accessibilityLabel="Visits by device"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartArea stack="all" />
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
}`,
  },
};
