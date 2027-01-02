// The area chart's page: its examples.

import { signal, Text, View } from "nsh";
import { Chart, ChartArea, ChartAxis, ChartGrid, ChartHighlight, ChartLegend, ChartLine, ChartTooltip } from "nsh-ui";
import samples from "../samples/chart-area";
import { ChartTypePage } from "../ui/chart-type-page";
import type { Example } from "../ui/examples";

/** 30 days: a slow rise with a dip on weekends. */
const days = Array.from({ length: 30 }, (_, i) => ({
  day: `Jun ${i + 1}`,
  visitors: Math.round(1180 + i * 34 + 240 * Math.sin(i / 4.2) - (i % 7 > 4 ? 310 : 0) + ((i * 47) % 130)),
}));

function Single() {
  return (
    <Chart
      data={days}
      x="day"
      series={[{ key: "visitors", label: "Visitors" }]}
      accessibilityLabel="Visitors by day"
    >
      <ChartGrid />
      <ChartAxis placement="left" />
      <ChartAxis />
      <ChartArea />
    </Chart>
  );
}

const sources = [
  { month: "Jan", search: 320, direct: 210, links: 90 },
  { month: "Feb", search: 380, direct: 230, links: 140 },
  { month: "Mar", search: 350, direct: 260, links: 210 },
  { month: "Apr", search: 460, direct: 240, links: 180 },
  { month: "May", search: 520, direct: 290, links: 160 },
  { month: "Jun", search: 490, direct: 340, links: 240 },
  { month: "Jul", search: 580, direct: 360, links: 310 },
  { month: "Aug", search: 640, direct: 350, links: 280 },
];

function Stacked() {
  return (
    <Chart
      data={sources}
      x="month"
      series={[
        { key: "search", label: "Search" },
        { key: "direct", label: "Direct" },
        { key: "links", label: "Links" },
      ]}
      accessibilityLabel="Visits by source"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const visits = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 173, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 264, mobile: 140 },
  { month: "Jul", desktop: 290, mobile: 165 },
];

function Solid() {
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
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea curve="linear" variant="solid" stack="all" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const today = [12, 9, 7, 16, 48, 92, 118, 104, 126, 139, 97, 58];
const usual = [18, 11, 8, 12, 36, 71, 94, 101, 98, 88, 74, 41];
const hours = today.map((n, i) => ({ hour: `${i * 2}:00`, today: n, usual: usual[i] }));

function Overlapping() {
  return (
    <Chart
      data={hours}
      x="hour"
      series={[
        { key: "today", label: "Today" },
        { key: "usual", label: "Usual" },
      ]}
      accessibilityLabel="Orders today and on a usual day"
    >
      <ChartGrid ticks={4} />
      <ChartAxis ticks={4} />
      <ChartArea />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

// Each row's parts, as shares of its whole.
const shares = [
  [62, 30, 8],
  [71, 41, 12],
  [66, 52, 14],
  [74, 60, 21],
  [70, 78, 24],
  [81, 92, 38],
  [77, 108, 49],
].map(([print, tablet, phone], i) => {
  const whole = (print + tablet + phone) / 100;
  return { year: `${2020 + i}`, print: print / whole, tablet: tablet / whole, phone: phone / whole };
});

function Shares() {
  return (
    <Chart
      data={shares}
      x="year"
      series={[
        { key: "print", label: "Print" },
        { key: "tablet", label: "Tablet" },
        { key: "phone", label: "Phone" },
      ]}
      yScale={{ type: "linear", domain: [0, 100] }}
      format={(v) => `${v.toFixed(0)}%`}
      accessibilityLabel="How people read, in shares"
    >
      <ChartAxis placement="left" ticks={3} />
      <ChartAxis />
      <ChartArea variant="solid" stack="all" />
      <ChartHighlight scope="series" seriesKey="phone" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

const stock = [90, 74, 58, 41, 23, 95, 82, 66, 44, 30, 12, 100, 87, 87].map((left, i) => ({
  day: `Mar ${i + 1}`,
  left,
}));

function Steps() {
  return (
    <Chart
      data={stock}
      x="day"
      series={[{ key: "left", label: "In stock" }]}
      accessibilityLabel="Stock by day"
    >
      <ChartGrid />
      <ChartAxis placement="left" ticks={4} />
      <ChartAxis ticks={4} />
      <ChartArea curve="stepAfter" />
    </Chart>
  );
}

const change = [6, 14, 19, 11, -4, -16, -22, -13, 3, 17, 28, 24].map((members, i) => ({
  week: `W${i + 1}`,
  members,
}));

function Signed() {
  return (
    <Chart
      data={change}
      x="week"
      series={[{ key: "members", label: "Change" }]}
      format={(v) => (v > 0 ? `+${v}` : `${v}`)}
      accessibilityLabel="Change in members by week"
    >
      <ChartGrid ticks={4} />
      <ChartAxis placement="left" ticks={4} />
      <ChartAxis />
      <ChartArea />
    </Chart>
  );
}

const pages = [4, 11, 19, 24, 38, 47, 61, null, null, null].map((written, i) => ({
  week: `W${i + 1}`,
  written,
  planned: (i + 1) * 10,
}));

function Plan() {
  return (
    <Chart
      data={pages}
      x="week"
      series={[
        { key: "written", label: "Written" },
        { key: "planned", label: "Planned" },
      ]}
      accessibilityLabel="Pages written, and planned"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea seriesKey="written" />
      <ChartLine seriesKey="planned" curve="linear" variant="dashed" />
      <ChartTooltip />
      <ChartLegend />
    </Chart>
  );
}

// The mean low and high of a day in each month, and the mean between them.
const mean = [4, 5, 9, 13, 18, 22, 25, 24, 20, 14, 9, 5];
const swing = [5, 6, 8, 9, 10, 9, 8, 8, 8, 7, 6, 5];
const climate = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").map((month, i) => ({
  month,
  mean: mean[i],
  low: mean[i] - swing[i] / 2,
  between: swing[i],
}));

function Band() {
  const at = signal(0);
  const row = () => climate[at()];
  return (
    <Chart
      data={climate}
      x="month"
      series={[
        { key: "mean", label: "Mean" },
        { key: "low", label: "Low" },
        { key: "between", label: "Range" },
      ]}
      format={(v) => `${v}°`}
      onHoverChange={({ index }) => index !== null && at.set(index)}
      accessibilityLabel="Temperature by month"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartArea
        seriesKey="low"
        stack="band"
        variant="solid"
        backgroundClass="bg-transparent"
        lineClass="stroke-transparent"
        hoverDotClass="hidden"
      />
      <ChartArea
        seriesKey="between"
        stack="band"
        variant="solid"
        backgroundClass="bg-chart-highlight/15"
        lineClass="stroke-transparent"
        hoverDotClass="hidden"
      />
      <ChartLine seriesKey="mean" />
      <ChartHighlight seriesKey="mean" />
      <ChartTooltip>
        <Text class="text-xs text-muted-foreground">{row().month}</Text>
        <Text class="text-xs font-medium tabular-nums text-popover-foreground">
          {`${row().low}° to ${row().low + row().between}°`}
        </Text>
      </ChartTooltip>
    </Chart>
  );
}

const sales = [31, 38, 35, 46, 42, 55, 61, 57, 68, 74].map((orders, i) => ({ day: `May ${i + 1}`, orders }));

function BesideNumber() {
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tabular-nums text-foreground">
          {`${sales.reduce((sum, d) => sum + d.orders, 0)}`}
        </Text>
        <Text class="text-sm text-muted-foreground">orders in 10 days</Text>
      </View>
      <Chart
        data={sales}
        x="day"
        series={[{ key: "orders", label: "Orders" }]}
        accessibilityLabel="Orders by day"
      >
        <ChartArea />
      </Chart>
    </View>
  );
}

const examples: Example[] = [
  { name: "single", title: "One series", code: samples.single, chart: Single },
  { name: "stacked", title: "Stacked", code: samples.stacked, chart: Stacked },
  { name: "beside-number", title: "Under a number", code: samples.besideNumber, chart: BesideNumber, beside: 44 },
  { name: "overlapping", title: "One over the other", code: samples.overlapping, chart: Overlapping },
  { name: "solid", title: "Solid", code: samples.solid, chart: Solid },
  { name: "signed", title: "Above and below zero", code: samples.signed, chart: Signed },
  { name: "plan", title: "Against a plan", code: samples.plan, chart: Plan },
  { name: "band", title: "Low to high", code: samples.band, chart: Band },
  { name: "steps", title: "In steps", code: samples.steps, chart: Steps },
  { name: "shares", title: "Shares of a whole", code: samples.shares, chart: Shares },
];

export function ChartAreaPage() {
  return <ChartTypePage id="chart-area" examples={examples} />;
}

/** The type in small, for its card on the overview. */
export function AreaSmall() {
  return (
    <Chart
      data={sources}
      x="month"
      series={[
        { key: "search", label: "Search" },
        { key: "direct", label: "Direct" },
      ]}
      interactive={false}
    >
      <ChartArea stack="all" />
    </Chart>
  );
}
