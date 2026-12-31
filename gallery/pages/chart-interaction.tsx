// What a reader does on a chart, whatever its type: the page's examples.

import { signal, Text, View } from "nsh";
import {
  Chart, ChartArea, ChartAxis, ChartBar, ChartBrush, ChartGrid, ChartLegend, ChartLine, ChartReferenceLine,
  ChartTooltip, ToggleGroup, ToggleGroupItem,
} from "nsh-ui";
import samples from "../samples/chart-interaction";
import { ChartTypePage } from "../ui/chart-type-page";
import type { Example } from "../ui/examples";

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
        <ChartGrid />
        <ChartAxis />
        <ChartArea />
        <ChartTooltip />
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
        accessibilityLabel="Steps, with a range"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartArea />
        <ChartTooltip />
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
        accessibilityLabel="Steps, with a goal"
      >
        <ChartGrid ticks={4} />
        <ChartAxis />
        <ChartBar />
        <ChartReferenceLine draggable value={goal()} step={100} label="Goal" onChange={({ value }) => goal.set(value)} />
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
        onChange={({ value }) => value[0] && period.set(value[0])}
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
        <ChartTooltip />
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
      <Chart data={devices} x="month" series={kinds} accessibilityLabel="Visits by device">
        <ChartGrid ticks={4} />
        <ChartAxis />
        <Each of={shown()}>{(key) => <ChartLine seriesKey={key()} />}</Each>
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
        <ChartTooltip class="hidden" />
      </Chart>
    </View>
  );
}

function OwnTooltip() {
  const at = signal(0);
  const row = () => devices[at()];
  return (
    <Chart
      data={devices}
      x="month"
      series={kinds.slice(0, 2)}
      onHoverChange={({ index }) => index !== null && at.set(index)}
      accessibilityLabel="Visits, summed in the tooltip"
    >
      <ChartGrid ticks={4} />
      <ChartAxis />
      <ChartLine dot />
      <ChartTooltip placement="pointer">
        <Text class="text-xs text-popover-foreground">
          {`${row().desktop + row().mobile} visits in ${row().month}`}
        </Text>
      </ChartTooltip>
      <ChartLegend />
    </Chart>
  );
}

const examples: Example[] = [
  { name: "zoom", title: "Zoom with a range", code: samples.zoom, chart: Zoom, beside: 68 },
  { name: "range", title: "A range to drag", code: samples.range, chart: Range, beside: 32 },
  { name: "goal", title: "A goal to drag", code: samples.goal, chart: Goal, beside: 32 },
  { name: "period", title: "A period to choose", code: samples.period, chart: Period, beside: 48 },
  { name: "read-above", title: "Read above", code: samples.readAbove, chart: ReadAbove, beside: 44 },
  { name: "series", title: "Series to choose", code: samples.series, chart: ChosenSeries, beside: 48 },
  { name: "own-tooltip", title: "Own tooltip", code: samples.ownTooltip, chart: OwnTooltip },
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
