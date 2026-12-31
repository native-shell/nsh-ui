// The line chart's page: its examples.

import { Chart, ChartAxis, ChartEndLabel, ChartGrid, ChartLegend, ChartLine, ChartReferenceLine, ChartTooltip } from "nsh-ui";
import samples from "../samples/chart-line";
import { ChartTypePage } from "../ui/chart-type-page";
import type { Example } from "../ui/examples";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const web = [4200, 4480, 4310, 4920, 5260, 5080, 5640, 6120, 5890, 6430, 6910, 7240];
const ios = [2100, 2360, 2740, 2650, 3120, 3680, 3450, 3870, 4420, 4760, 4610, 5180];
const android = [1520, 1470, 1730, 1980, 1890, 2210, 2540, 2430, 2820, 2710, 3090, 3340];
const people = months.map((month, i) => ({ month, web: web[i], ios: ios[i], android: android[i] }));

function Several() {
  return (
    <Chart
      data={people}
      x="month"
      series={[
        { key: "web", label: "Web" },
        { key: "ios", label: "iOS" },
        { key: "android", label: "Android" },
      ]}
      accessibilityLabel="Active people by platform"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartLine />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const weather = [
  { day: "Mon", measured: 12.4, forecast: 12.0 },
  { day: "Tue", measured: 14.1, forecast: 13.2 },
  { day: "Wed", measured: 13.2, forecast: 14.0 },
  { day: "Thu", measured: 16.8, forecast: 15.6 },
  { day: "Fri", measured: null, forecast: 17.4 },
  { day: "Sat", measured: null, forecast: 18.3 },
  { day: "Sun", measured: null, forecast: 16.9 },
];

function Forecast() {
  return (
    <Chart
      data={weather}
      x="day"
      series={[
        { key: "measured", label: "Measured" },
        { key: "forecast", label: "Forecast" },
      ]}
      format={(v) => `${v.toFixed(1)}°`}
      accessibilityLabel="Temperature"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartLine seriesKey="forecast" variant="dashed" />
      <ChartLine seriesKey="measured" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const sessions = [6.2, 7.1, 6.6, 8.4, 7.9, 9.3, 8.8, 10.1].map((minutes, i) => ({
  week: `W${i + 1}`,
  minutes,
}));

function Dots() {
  return (
    <Chart
      data={sessions}
      x="week"
      series={[{ key: "minutes", label: "Average visit" }]}
      format={(v) => `${v} min`}
      accessibilityLabel="Length of a visit by week"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartLine curve="linear" dot />
      <ChartTooltip />
    </Chart>
  );
}

const seats = [12, 12, 12, 18, 18, 25, 25, 25, 21, 21, 34, 34];
const plan = months.map((month, i) => ({ month, seats: seats[i] }));

function Steps() {
  return (
    <Chart
      data={plan}
      x="month"
      series={[{ key: "seats", label: "Seats" }]}
      accessibilityLabel="Seats by month"
    >
      <ChartGrid />
      <ChartAxis placement="left" ticks={4} />
      <ChartAxis />
      <ChartLine curve="stepAfter" />
      <ChartTooltip />
    </Chart>
  );
}

const guides = [
  { week: "W1", start: 310, theming: 420, layout: 380, motion: 210, icons: 260 },
  { week: "W2", start: 360, theming: 450, layout: 350, motion: 240, icons: 250 },
  { week: "W3", start: 420, theming: 430, layout: 370, motion: 230, icons: 290 },
  { week: "W4", start: 540, theming: 470, layout: 410, motion: 260, icons: 280 },
  { week: "W5", start: 610, theming: 460, layout: 390, motion: 250, icons: 310 },
  { week: "W6", start: 740, theming: 490, layout: 420, motion: 280, icons: 300 },
  { week: "W7", start: 820, theming: 510, layout: 400, motion: 270, icons: 330 },
  { week: "W8", start: 960, theming: 500, layout: 440, motion: 290, icons: 320 },
];

function StandingOut() {
  return (
    <Chart
      data={guides}
      x="week"
      series={[
        { key: "start", label: "Getting started" },
        { key: "theming", label: "Theming" },
        { key: "layout", label: "Layout" },
        { key: "motion", label: "Motion" },
        { key: "icons", label: "Icons" },
      ]}
      accessibilityLabel="Readers by guide"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      {["theming", "layout", "motion", "icons"].map((key) => (
        <ChartLine
          seriesKey={key}
          lineClass="stroke-muted-foreground/35"
          hoverDotClass="bg-muted-foreground"
        />
      ))}
      <ChartLine seriesKey="start" />
      <ChartTooltip swatchClass="hidden" />
    </Chart>
  );
}

/** A year of days: more in summer, fewer on weekends. */
const year = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 1 + i));
  const season = 900 + 420 * Math.sin((i - 80) / 58);
  const weekend = date.getUTCDay() % 6 === 0;
  return {
    day: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    rides: Math.round(season * (weekend ? 0.88 : 1) + 110 * Math.sin(i / 6.1) + 70 * Math.sin(i / 2.3) + ((i * 53) % 60)),
  };
});

function Year() {
  return (
    <Chart
      data={year}
      x="day"
      series={[{ key: "rides", label: "Rides" }]}
      accessibilityLabel="Rides in a year"
    >
      <ChartGrid ticks={4} />
      <ChartAxis tickValues={[0, 90, 181, 273]} />
      <ChartLine curve="linear" lineClass="stroke-[1.25px]" />
      <ChartTooltip />
    </Chart>
  );
}

const reviews = months.map((month, i) => ({
  month,
  open: [48, 52, 47, 58, 63, 55, 61, 70, 64, 73, 69, 78][i],
  closed: [30, 34, 41, 38, 44, 49, 43, 47, 52, 50, 57, 55][i],
}));

function Newest() {
  return (
    <Chart
      data={reviews}
      x="month"
      series={[
        { key: "open", label: "Opened" },
        { key: "closed", label: "Closed" },
      ]}
      accessibilityLabel="Reviews by month"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartLine />
      <ChartEndLabel />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const places = [9, 8, 8, 6, 7, 5, 4, 4, 2, 3, 1, 1];
const rank = months.map((month, i) => ({ month, place: places[i] }));

function FirstOnTop() {
  return (
    <Chart
      data={rank}
      x="month"
      series={[{ key: "place", label: "Place" }]}
      yScale={{ type: "linear", domain: [1, 10], reverse: true }}
      format={(v) => `#${v}`}
      accessibilityLabel="Place in the search results"
    >
      <ChartGrid />
      <ChartAxis placement="left" tickValues={[1, 4, 7, 10]} />
      <ChartAxis />
      <ChartLine curve="linear" dot />
      <ChartTooltip />
    </Chart>
  );
}

// Read when somebody looked, not at even times.
const battery = [
  { minute: 0, level: 96 },
  { minute: 22, level: 91 },
  { minute: 31, level: 90 },
  { minute: 95, level: 68 },
  { minute: 104, level: 61 },
  { minute: 112, level: 58 },
  { minute: 190, level: 31 },
  { minute: 205, level: 52 },
  { minute: 240, level: 88 },
];

function Uneven() {
  return (
    <Chart
      data={battery}
      x="minute"
      xScale={{ type: "linear" }}
      series={[{ key: "level", label: "Battery" }]}
      format={(v) => `${v}%`}
      accessibilityLabel="Battery level"
    >
      <ChartGrid />
      <ChartAxis placement="left" ticks={4} />
      <ChartAxis tickValues={[0, 60, 120, 180, 240]} format={(v) => `${v / 60} h`} />
      <ChartLine curve="linear" dot />
      <ChartTooltip />
    </Chart>
  );
}

const answers = [212, 240, 228, 265, 251, 298, 342, 417, 436, 371, 302, 268, 244].map((ms, i) => ({
  hour: `${i + 8}:00`,
  ms,
}));

function Limit() {
  return (
    <Chart
      data={answers}
      x="hour"
      series={[{ key: "ms", label: "Response" }]}
      format={(v) => `${v} ms`}
      accessibilityLabel="Response time by hour"
    >
      <ChartGrid ticks={4} />
      <ChartAxis ticks={4} />
      <ChartLine />
      <ChartReferenceLine value={400} label="Limit" />
      <ChartTooltip />
    </Chart>
  );
}

const examples: Example[] = [
  { name: "several", title: "Several series", code: samples.several, chart: Several },
  { name: "forecast", title: "Forecast", code: samples.forecast, chart: Forecast },
  { name: "dots", title: "With dots", code: samples.dots, chart: Dots },
  { name: "steps", title: "In steps", code: samples.steps, chart: Steps },
  { name: "standing-out", title: "One standing out", code: samples.standingOut, chart: StandingOut },
  { name: "year", title: "A year of days", code: samples.year, chart: Year },
  { name: "newest", title: "Newest value", code: samples.newest, chart: Newest },
  { name: "first-on-top", title: "First on top", code: samples.firstOnTop, chart: FirstOnTop },
  { name: "limit", title: "Against a limit", code: samples.limit, chart: Limit },
  { name: "uneven", title: "At uneven times", code: samples.uneven, chart: Uneven },
];

export function ChartLinePage() {
  return <ChartTypePage id="chart-line" examples={examples} />;
}

/** The type in small, for its card on the overview. */
export function LineSmall() {
  return (
    <Chart
      data={people}
      x="month"
      series={[
        { key: "web", label: "Web" },
        { key: "ios", label: "iOS" },
      ]}
      interactive={false}
    >
      <ChartLine />
    </Chart>
  );
}
