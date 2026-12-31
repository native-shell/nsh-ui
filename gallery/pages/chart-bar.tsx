// The bar chart's page: its examples.

import { signal, Text, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartGrid, ChartLegend, ChartLine, ChartTooltip } from "nsh-ui";
import samples from "../samples/chart-bar";
import { ChartTypePage } from "../ui/chart-type-page";
import type { Example } from "../ui/examples";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const desktop = [2140, 2620, 2380, 1870, 2290, 2740, 2510, 2060, 2980, 3310, 3120, 3680];
const mobile = [1180, 1350, 1720, 1940, 1810, 2230, 2680, 2870, 2540, 2790, 3240, 3460];
const visits = months.map((month, i) => ({ month, desktop: desktop[i], mobile: mobile[i] }));

function Grouped() {
  return (
    <Chart
      data={visits}
      x="month"
      series={[
        { key: "desktop", label: "Desktop" },
        { key: "mobile", label: "Mobile" },
      ]}
      accessibilityLabel="Visits by device"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartBar />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const week = [
  { day: "Mon", signups: 42 },
  { day: "Tue", signups: 58 },
  { day: "Wed", signups: 73 },
  { day: "Thu", signups: 66 },
  { day: "Fri", signups: 81 },
  { day: "Sat", signups: 35 },
  { day: "Sun", signups: 27 },
];

function Single() {
  return (
    <Chart
      data={week}
      x="day"
      series={[{ key: "signups", label: "Sign-ups" }]}
      accessibilityLabel="Sign-ups by day"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartBar />
      <ChartTooltip />
    </Chart>
  );
}

const storage = [
  { month: "Mar", photos: 12, videos: 5, files: 3 },
  { month: "Apr", photos: 14, videos: 9, files: 4 },
  { month: "May", photos: 19, videos: 11, files: 4 },
  { month: "Jun", photos: 21, videos: 18, files: 6 },
  { month: "Jul", photos: 27, videos: 22, files: 7 },
  { month: "Aug", photos: 30, videos: 31, files: 9 },
];

function Stacked() {
  return (
    <Chart
      data={storage}
      x="month"
      series={[
        { key: "photos", label: "Photos" },
        { key: "videos", label: "Videos" },
        { key: "files", label: "Files" },
      ]}
      format={(v) => `${v} GB`}
      accessibilityLabel="Storage by kind"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartBar stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const quarters = [
  { quarter: "Q1", returning: 410, first: 230 },
  { quarter: "Q2", returning: 520, first: 180 },
  { quarter: "Q3", returning: 480, first: 390 },
  { quarter: "Q4", returning: 690, first: 310 },
];

function Totals() {
  return (
    <Chart
      data={quarters}
      x="quarter"
      series={[
        { key: "returning", label: "Returning" },
        { key: "first", label: "First visit" },
      ]}
      accessibilityLabel="Readers by quarter"
    >
      <ChartAxis />
      <ChartBar stack="all" label />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const walked = [
  { day: "Mon", steps: 6200 },
  { day: "Tue", steps: 9400 },
  { day: "Wed", steps: 4100 },
  { day: "Thu", steps: 8800 },
  { day: "Fri", steps: 7300 },
  { day: "Sat", steps: 12600 },
  { day: "Sun", steps: 10200 },
];

function Segmented() {
  return (
    <Chart
      data={walked}
      x="day"
      series={[{ key: "steps", label: "Steps" }]}
      accessibilityLabel="Steps by day"
    >
      <ChartAxis />
      <ChartBar variant="segmented" />
      <ChartTooltip />
    </Chart>
  );
}

const joined = [32, 41, 28, 14, 36, 47, 39, 22, 30];
const left = [-12, -18, -26, -33, -15, -9, -21, -28, -14];
const members = joined.map((n, i) => ({ month: months[i], joined: n, left: left[i] }));

function Signed() {
  return (
    <Chart
      data={members}
      x="month"
      series={[
        { key: "joined", label: "Joined" },
        { key: "left", label: "Left" },
      ]}
      accessibilityLabel="Members who joined and left"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartBar stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const loading = [
  { page: "Home", seconds: 0.8 },
  { page: "Search", seconds: 1.4 },
  { page: "Cart", seconds: 1.1 },
  { page: "Account", seconds: 1.9 },
  { page: "Help", seconds: 0.6 },
];

function Values() {
  return (
    <Chart
      data={loading}
      x="page"
      series={[{ key: "seconds", label: "Loads in" }]}
      format={(v) => `${v.toFixed(1)} s`}
      accessibilityLabel="How long pages take to load"
    >
      <ChartAxis />
      <ChartBar label />
      <ChartTooltip />
    </Chart>
  );
}

const pages = [
  { page: "Getting started", reads: 8420 },
  { page: "Components", reads: 6310 },
  { page: "Theming", reads: 4870 },
  { page: "Icons", reads: 2950 },
  { page: "Changelog", reads: 1680 },
];

function Across() {
  return (
    <Chart
      data={pages}
      x="page"
      layout="vertical"
      series={[{ key: "reads", label: "Reads" }]}
      accessibilityLabel="Most read pages"
    >
      <ChartAxis placement="left" />
      <ChartBar label />
      <ChartTooltip />
    </Chart>
  );
}

const tasks = [
  { team: "Design", done: 14, doing: 5, open: 3 },
  { team: "Web", done: 21, doing: 8, open: 9 },
  { team: "iOS", done: 11, doing: 9, open: 12 },
  { team: "Android", done: 9, doing: 6, open: 17 },
];

function AcrossStacked() {
  return (
    <Chart
      data={tasks}
      x="team"
      layout="vertical"
      series={[
        { key: "done", label: "Done" },
        { key: "doing", label: "Doing" },
        { key: "open", label: "Open" },
      ]}
      accessibilityLabel="Tasks by team"
    >
      <ChartAxis placement="left" />
      <ChartBar stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

/** 90 days: a week's rhythm on a slow rise. */
const days = Array.from({ length: 90 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 3, 1 + i));
  const weekend = date.getUTCDay() % 6 === 0;
  return {
    day: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    visits: Math.round((320 + i * 3 + 90 * Math.sin(i / 9)) * (weekend ? 0.55 : 1) + ((i * 37) % 60)),
  };
});

function Days() {
  return (
    <Chart
      data={days}
      x="day"
      series={[{ key: "visits", label: "Visits" }]}
      accessibilityLabel="Visits in 90 days"
    >
      <ChartGrid ticks={4} />
      <ChartAxis tickValues={[0, 30, 61]} />
      <ChartBar />
      <ChartTooltip />
    </Chart>
  );
}

const sold = [18, 26, 22, 34, 29, 41, 38, 30, 46, 52];
const orders = sold.map((n, i) => {
  const last = sold.slice(Math.max(0, i - 2), i + 1);
  return { week: `W${i + 1}`, orders: n, average: Math.round(last.reduce((a, b) => a + b) / last.length) };
});

function WithLine() {
  return (
    <Chart
      data={orders}
      x="week"
      series={[
        { key: "orders", label: "Orders" },
        { key: "average", label: "Average of 3 weeks" },
      ]}
      accessibilityLabel="Orders and their average"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartBar seriesKey="orders" barClass="fill-chart-1/45" />
      <ChartLine seriesKey="average" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const releases = [
  { version: "2.0", downloads: 3100 },
  { version: "2.1", downloads: 3800 },
  { version: "2.2", downloads: 3400 },
  { version: "2.3", downloads: 4600 },
  { version: "3.0", downloads: 7900 },
  { version: "3.1", downloads: 5200 },
  { version: "3.2", downloads: 4900 },
];
const most = Math.max(...releases.map((r) => r.downloads));
// A row is in one series or the other, so that each has its own color.
const ranked = releases.map((r) => ({
  version: r.version,
  best: r.downloads === most ? r.downloads : null,
  others: r.downloads === most ? null : r.downloads,
}));

function StandingOut() {
  const at = signal(0);
  return (
    <Chart
      data={ranked}
      x="version"
      series={[
        { key: "best", label: "Most downloads" },
        { key: "others", label: "Downloads" },
      ]}
      accessibilityLabel="Downloads by version"
      onHoverChange={({ index }) => index !== null && at.set(index)}
      crossLineClass="bg-chart-1/10"
    >
      <ChartAxis />
      <ChartBar seriesKey="best" stack="all" label barClass="fill-chart-1" />
      <ChartBar seriesKey="others" stack="all" barClass="fill-chart-1/30" />
      <ChartTooltip>
        <Text class="text-xs text-muted-foreground">{`Version ${releases[at()].version}`}</Text>
        <Text class="text-xs font-medium tabular-nums text-popover-foreground">
          {`${releases[at()].downloads.toLocaleString("en-US")} downloads`}
        </Text>
      </ChartTooltip>
    </Chart>
  );
}

const hours = [38, 64, 97, 142, 188, 231, 246, 219, 176, 158, 121, 74, 41].map((visitors, i) => ({
  hour: `${i + 9}:00`,
  visitors,
}));
const usual = hours.reduce((sum, h) => sum + h.visitors, 0) / hours.length;

function OwnTooltip() {
  const at = signal(0);
  const over = () => Math.round((hours[at()].visitors / usual - 1) * 100);
  return (
    <Chart
      data={hours}
      x="hour"
      series={[{ key: "visitors", label: "Visitors" }]}
      accessibilityLabel="Visitors by hour"
      onHoverChange={({ index }) => index !== null && at.set(index)}
      crossLineClass="bg-chart-1/10"
    >
      <ChartGrid ticks={4} />
      <ChartAxis ticks={4} />
      <ChartBar />
      <ChartTooltip>
        <View class="gap-1">
          <Text class="text-lg font-semibold tabular-nums text-popover-foreground">
            {`${hours[at()].visitors}`}
          </Text>
          <Text class="text-xs text-muted-foreground">
            {`${Math.abs(over())}% ${over() < 0 ? "under" : "over"} the day's average`}
          </Text>
        </View>
      </ChartTooltip>
    </Chart>
  );
}

const examples: Example[] = [
  { name: "grouped", title: "Side by side", code: samples.grouped, chart: Grouped },
  { name: "single", title: "One series", code: samples.single, chart: Single },
  { name: "stacked", title: "Stacked", code: samples.stacked, chart: Stacked },
  { name: "segmented", title: "In segments", code: samples.segmented, chart: Segmented },
  { name: "across", title: "Across", code: samples.across, chart: Across },
  { name: "days", title: "90 days", code: samples.days, chart: Days },
  { name: "totals", title: "With totals", code: samples.totals, chart: Totals },
  { name: "with-line", title: "With a line", code: samples.withLine, chart: WithLine },
  { name: "standing-out", title: "One standing out", code: samples.standingOut, chart: StandingOut },
  { name: "signed", title: "Above and below zero", code: samples.signed, chart: Signed },
  { name: "across-stacked", title: "Across, stacked", code: samples.acrossStacked, chart: AcrossStacked },
  { name: "values", title: "Values above", code: samples.values, chart: Values },
  { name: "own-tooltip", title: "Own tooltip", code: samples.ownTooltip, chart: OwnTooltip },
];

export function ChartBarPage() {
  return <ChartTypePage id="chart-bar" examples={examples} />;
}

/** The type in small, for its card on the overview. */
export function BarSmall() {
  return (
    <Chart
      data={visits.slice(4)}
      x="month"
      series={[
        { key: "desktop", label: "Desktop" },
        { key: "mobile", label: "Mobile" },
      ]}
      interactive={false}
    >
      <ChartBar />
    </Chart>
  );
}
