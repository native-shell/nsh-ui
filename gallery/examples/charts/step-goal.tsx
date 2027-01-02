import { signal, Text, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartReferenceLine, ChartTooltip } from "nsh-ui";

const steps = [7200, 9400, 5100, 8300, 11800, 13600, 6200, 8900, 10400, 4400, 9100, 12700, 14600, 8100];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function StepGoal() {
  const goal = signal(8800);
  // The day the tooltip is at: it has one value, though the chart has two series.
  const at = signal(0);
  const reached = () => steps.filter((n) => n >= goal()).length;
  // A day is in one series or the other, so that each has its own color.
  const rows = () =>
    steps.map((n, i) => ({ day: days[i % 7], reached: n >= goal() ? n : null, short: n >= goal() ? null : n }));

  return (
    <View class="gap-3">
      <View class="flex-row items-baseline gap-2">
        <Text class="text-xl font-semibold text-foreground">{`${reached()} of 14 days`}</Text>
        <Text class="text-sm text-muted-foreground">reached it</Text>
      </View>
      <Chart
        variant="colored"
        data={rows()}
        x="day"
        series={[
          { key: "reached", label: "Reached" },
          { key: "short", label: "Short of it" },
        ]}
        yScale={{ type: "linear", domain: [0, 16000] }}
        accessibilityLabel="Steps in two weeks"
        onHoverChange={({ index }) => index !== null && at.set(index)}
        crossLineClass="bg-primary/10"
        class="h-80"
      >
        <ChartAxis />
        <ChartBar seriesKey="reached" stack="day" variant="segmented" barClass="fill-primary" />
        <ChartBar seriesKey="short" stack="day" variant="segmented" barClass="fill-primary/35" />
        <ChartTooltip>
          <Text class="text-xs font-medium text-popover-foreground">{days[at() % 7]}</Text>
          <View class="flex-row items-center gap-2">
            <View class={`size-2 rounded-xs ${steps[at()] >= goal() ? "bg-primary" : "bg-primary/35"}`} />
            <Text class="flex-1 text-xs text-muted-foreground">Steps</Text>
            <Text class="text-xs font-medium tabular-nums text-popover-foreground">
              {steps[at()].toLocaleString("en-US")}
            </Text>
          </View>
        </ChartTooltip>
        <ChartReferenceLine draggable value={goal()} step={100} label="Goal" onChange={({ value }) => goal.set(value)} />
      </Chart>
    </View>
  );
}
