import { Chart, ChartAxis, ChartGrid, ChartLegend, ChartLine, ChartTooltip } from "nsh-ui";

const measured = [22, 18, 16, 21, 38, 57, 64, 61, 58];
const forecast = [24, 19, 17, 24, 41, 54, 60, 63, 56, 49, 42, 30, 25];
const load = forecast.map((value, i) => ({
  time: `${String(i * 2).padStart(2, "0")}:00`,
  measured: measured[i] ?? null,
  forecast: value,
}));

export function LoadForecast() {
  return (
    <Chart
      data={load}
      x="time"
      series={[
        { key: "measured", label: "Measured" },
        { key: "forecast", label: "Forecast" },
      ]}
      yScale={{ type: "linear", domain: [0, 80] }}
      format={(v) => `${v}%`}
      accessibilityLabel="Server load and its forecast"
      class="h-96"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis ticks={5} />
      <ChartLine seriesKey="measured" dot />
      <ChartLine seriesKey="forecast" variant="dashed" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}
