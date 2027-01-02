// What a reader does on a chart, whatever its type: the page's examples.

import { signal, Text, View } from "nsh";
import {
  Button, Chart, ChartArea, ChartAxis, ChartBar, ChartBrush, ChartGrid, ChartHighlight, ChartLegend, ChartLine,
  ChartReferenceLine, ChartTooltip, ToggleGroup, ToggleGroupItem,
} from "nsh-ui";
import samples from "../samples/chart-interaction";
import { ChartTypePage } from "../ui/chart-type-page";
import type { Example } from "../ui/examples";

/** The orders of each day of 2026, and what the day is called at each level. */
const year = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 1 + i));
  const name = (part: Intl.DateTimeFormatOptions) => date.toLocaleDateString("en-US", { ...part, timeZone: "UTC" });
  const share = date.getUTCDay() % 6 === 0 ? 0.6 : 1;
  return {
    month: name({ month: "short" }),
    week: `Week ${Math.floor((i + 3) / 7) + 1}`,
    day: `${name({ weekday: "short" })} ${date.getUTCDate()}`,
    orders: Math.round(share * (52 + i * 0.08 + 14 * Math.sin(i / 17) + 9 * Math.sin(i * 1.3))),
  };
});
const levels = ["month", "week", "day"] as const;

/** The rows inside the one at `path`: a year's months, a month's weeks, a week's days, and nothing in a day. */
function ordersIn(path: string[]) {
  if (path.length === levels.length) return [];
  const sums = new Map<string, number>();
  for (const day of year) {
    if (!path.every((name, i) => day[levels[i]] === name)) continue;
    const name = day[levels[path.length]];
    sums.set(name, (sums.get(name) ?? 0) + day.orders);
  }
  return Array.from(sums, ([name, orders]) => ({ name, orders }));
}

function OpenRow() {
  const path = signal<string[]>([]);
  const total = () => ordersIn(path()).reduce((all, r) => all + r.orders, 0);
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          iconOnly
          icon="chevron-left"
          disabled={path().length === 0}
          onPress={() => path.set(path().slice(0, -1))}
          accessibilityLabel="Back"
        />
        <Text class="text-sm font-medium text-foreground">{["2026", ...path()].join(" / ")}</Text>
        <Text class="text-sm tabular-nums text-muted-foreground">{`${total().toLocaleString("en-US")} orders`}</Text>
      </View>
      <Chart
        data={ordersIn([])}
        x="name"
        series={[{ key: "orders", label: "Orders" }]}
        drilldown={ordersIn}
        drilldownPath={path()}
        onDrilldownPathChange={({ drilldownPath }) => path.set(drilldownPath)}
        accessibilityLabel="Orders of 2026"
      >
        <ChartGrid ticks={4} />
        <ChartAxis placement="left" ticks={4} />
        <ChartAxis />
        <ChartBar />
      </Chart>
    </View>
  );
}

/** Half a year of days. */
const days = Array.from({ length: 182 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 0, 1 + i)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  visits: Math.round(640 + i * 3.2 + 190 * Math.sin(i / 13) + 60 * Math.sin(i / 4.7) + 45 * Math.sin(i / 1.9)),
}));

function Zoom() {
  const range = signal<[number, number]>([62, 118]);
  const series = [{ key: "visits", label: "Visits" }];
  return (
    <View class="w-full gap-3">
      <Chart
        data={days.slice(range()[0], range()[1] + 1)}
        x="day"
        series={series}
        accessibilityLabel="Visits in the chosen days"
      >
        <ChartGrid ticks={4} />
        <ChartAxis ticks={4} />
        <ChartArea />
      </Chart>
      <Chart
        data={days}
        x="day"
        series={series}
        interactive={false}
        accessibilityLabel="Visits in half a year"
        class="h-14"
      >
        <ChartArea />
        <ChartBrush value={range()} onChange={({ value }) => range.set(value)} />
      </Chart>
    </View>
  );
}

const walked = [6200, 9400, 7100, 8800, 5300, 10200, 9700, 6900, 8100, 7600, 9900, 8400];
const steps = walked.map((steps, i) => ({ day: `Jun ${i + 1}`, steps }));

const thousands = (v: number) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}`);

function Range() {
  const range = signal<[number, number]>([3, 8]);
  const sum = () => steps.slice(range()[0], range()[1] + 1).reduce((a, r) => a + r.steps, 0);
  return (
    <View class="w-full gap-3">
      <Text class="text-sm text-muted-foreground">
        {`${steps[range()[0]].day} to ${steps[range()[1]].day}: ${thousands(sum())} steps`}
      </Text>
      <Chart
        data={steps}
        x="day"
        series={[{ key: "steps", label: "Steps" }]}
        format={thousands}
        accessibilityLabel="Steps by day"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartArea />
        <ChartBrush value={range()} onChange={({ value }) => range.set(value)} />
      </Chart>
    </View>
  );
}

function Goal() {
  const goal = signal(8000);
  const met = () => steps.filter((r) => r.steps >= goal()).length;
  return (
    <View class="w-full gap-3">
      <Text class="text-sm text-muted-foreground">{`${met()} of 12 days reached ${thousands(goal())} steps`}</Text>
      <Chart
        data={steps}
        x="day"
        series={[{ key: "steps", label: "Steps" }]}
        format={thousands}
        accessibilityLabel="Steps by day"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartBar />
        <ChartReferenceLine draggable value={goal()} step={100} label="Goal" onChange={({ value }) => goal.set(value)} />
      </Chart>
    </View>
  );
}

function Order() {
  const look = signal("days");
  const rows = () => (look() === "highest" ? [...steps].sort((a, b) => b.steps - a.steps) : steps);
  return (
    <View class="w-full gap-3">
      <ToggleGroup
        size="sm"
        spacing={2}
        role="radiogroup"
        value={[look()]}
        onChange={({ value }) => look.set(value[0])}
        accessibilityLabel="Look"
        class="self-start"
      >
        <ToggleGroupItem value="days">By day</ToggleGroupItem>
        <ToggleGroupItem value="highest">Highest first</ToggleGroupItem>
        <ToggleGroupItem value="line">Line</ToggleGroupItem>
      </ToggleGroup>
      <Chart
        data={rows()}
        x="day"
        rowKey="day"
        series={[{ key: "steps", label: "Steps" }]}
        format={thousands}
        accessibilityLabel="Steps by day"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        {look() === "line" ? <ChartLine dot /> : <ChartBar />}
      </Chart>
    </View>
  );
}

const periods = [
  { value: "week", label: "Week", rows: 7 },
  { value: "month", label: "Month", rows: 30 },
  { value: "half", label: "Half a year", rows: 182 },
];

function Period() {
  const period = signal("month");
  const rows = () => days.slice(-periods.find((p) => p.value === period())!.rows);
  return (
    <View class="w-full gap-3">
      <ToggleGroup
        size="sm"
        spacing={2}
        role="radiogroup"
        value={[period()]}
        onChange={({ value }) => period.set(value[0])}
        accessibilityLabel="Period"
        class="self-start"
      >
        {periods.map((p) => (
          <ToggleGroupItem value={p.value}>{p.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Chart data={rows()} x="day" series={[{ key: "visits", label: "Visits" }]} accessibilityLabel="Visits in the period">
        <ChartGrid ticks={4} />
        <ChartAxis ticks={3} />
        <ChartArea />
      </Chart>
    </View>
  );
}

const devices = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 61 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 74 },
  { month: "Apr", desktop: 173, mobile: 190, tablet: 58 },
  { month: "May", desktop: 209, mobile: 130, tablet: 90 },
  { month: "Jun", desktop: 264, mobile: 140, tablet: 82 },
  { month: "Jul", desktop: 290, mobile: 165, tablet: 77 },
];
const kinds = [
  { key: "desktop", label: "Desktop" },
  { key: "mobile", label: "Mobile" },
  { key: "tablet", label: "Tablet" },
];

function ChosenSeries() {
  const shown = signal(["desktop", "mobile"]);
  return (
    <View class="w-full gap-3">
      <ToggleGroup
        size="sm"
        spacing={2}
        multiple
        value={shown()}
        onChange={({ value }) => value.length > 0 && shown.set(value)}
        accessibilityLabel="Devices"
        class="self-start"
      >
        {kinds.map((k) => (
          <ToggleGroupItem value={k.key}>{k.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Chart
        data={devices}
        x="month"
        series={kinds.filter((k) => shown().includes(k.key))}
        accessibilityLabel="Visits by device"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartLine />
        <ChartTooltip />
        <ChartLegend />
      </Chart>
    </View>
  );
}

const orders = [31, 38, 35, 46, 42, 55, 61, 57, 68, 74, 66, 79].map((n, i) => ({ day: `May ${i + 1}`, orders: n }));

function ReadAbove() {
  const at = signal<number | null>(null);
  const row = () => orders[at() ?? orders.length - 1];
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tabular-nums text-foreground">{`${row().orders}`}</Text>
        <Text class="text-sm text-muted-foreground">{`orders on ${row().day}`}</Text>
      </View>
      <Chart
        data={orders}
        x="day"
        series={[{ key: "orders", label: "Orders" }]}
        onHoverChange={({ index }) => at.set(index)}
        accessibilityLabel="Orders by day"
      >
        <ChartBar />
        <ChartHighlight tagClass="hidden" />
      </Chart>
    </View>
  );
}

const lowest = steps.reduce((least, row) => (row.steps < least.steps ? row : least));
// Without a name it is the highest.
const answers = { highest: null, lowest: lowest.day, latest: steps[steps.length - 1].day };

function Highlight() {
  const answer = signal<keyof typeof answers>("highest");
  return (
    <View class="w-full gap-3">
      <ToggleGroup
        size="sm"
        spacing={2}
        role="radiogroup"
        value={[answer()]}
        onChange={({ value }) => answer.set(value[0] as keyof typeof answers)}
        accessibilityLabel="Lit day"
        class="self-start"
      >
        <ToggleGroupItem value="highest">Highest</ToggleGroupItem>
        <ToggleGroupItem value="lowest">Lowest</ToggleGroupItem>
        <ToggleGroupItem value="latest">Latest</ToggleGroupItem>
      </ToggleGroup>
      <Chart
        data={steps}
        x="day"
        series={[{ key: "steps", label: "Steps" }]}
        format={thousands}
        accessibilityLabel="Steps by day"
      >
        <ChartAxis />
        <ChartBar />
        <ChartHighlight row={answers[answer()]} />
      </Chart>
    </View>
  );
}

function HighlightSeries() {
  return (
    <Chart data={devices} x="month" series={kinds} accessibilityLabel="Visits by device">
      <ChartAxis />
      <ChartArea stack="all" />
      <ChartHighlight scope="series" seriesKey="mobile" />
      <ChartLegend />
    </Chart>
  );
}

const examples: Example[] = [
  { name: "open-row", title: "Open a row", code: samples.openRow, chart: OpenRow, beside: 44, pressed: true },
  { name: "zoom", title: "Zoom with a range", code: samples.zoom, chart: Zoom, beside: 68 },
  { name: "range", title: "A range to drag", code: samples.range, chart: Range, beside: 32 },
  { name: "goal", title: "A goal to drag", code: samples.goal, chart: Goal, beside: 32 },
  { name: "period", title: "A period to choose", code: samples.period, chart: Period, beside: 48 },
  { name: "order", title: "Another order, another mark", code: samples.order, chart: Order, beside: 48 },
  { name: "read-above", title: "Read above", code: samples.readAbove, chart: ReadAbove, beside: 44 },
  { name: "series", title: "Series to choose", code: samples.series, chart: ChosenSeries, beside: 48 },
  { name: "highlight", title: "A row to light", code: samples.highlight, chart: Highlight, beside: 48 },
  { name: "highlight-series", title: "A series to light", code: samples.highlightSeries, chart: HighlightSeries },
];

export function ChartInteractionPage() {
  return <ChartTypePage id="chart-interaction" examples={examples} />;
}

/** The page in small, for its card on the overview. */
export function InteractionSmall() {
  return (
    <Chart data={steps} x="day" series={[{ key: "steps", label: "Steps" }]} interactive={false}>
      <ChartArea />
      <ChartBrush value={[3, 8]} />
    </Chart>
  );
}
