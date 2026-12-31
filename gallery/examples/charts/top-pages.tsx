import { signal, Text, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartTooltip, ToggleGroup, ToggleGroupItem } from "nsh-ui";

const visits = {
  week: { Home: 8420, Docs: 6310, Pricing: 3870, Blog: 2940, Guides: 2210, About: 960 },
  month: { Home: 33100, Docs: 29800, Pricing: 14200, Blog: 15900, Guides: 10400, About: 3700 },
};

export function TopPages() {
  const period = signal<"week" | "month">("week");
  // The page the tooltip is at: it has one value, though the chart has two series.
  const at = signal(0);
  const pages = () =>
    Object.entries(visits[period()])
      .map(([page, count]) => ({ page, count }))
      .sort((a, b) => b.count - a.count)
      // The first is in a series of its own, so that it has the full color.
      .map(({ page, count }, i) => ({ page, first: i === 0 ? count : null, others: i === 0 ? null : count }));

  return (
    <View class="gap-3">
      <View class="flex-row items-center justify-between">
        <View class="flex-row items-baseline gap-2">
          <Text class="text-xl font-semibold text-foreground">{pages()[0].page}</Text>
          <Text class="text-sm text-muted-foreground">most read</Text>
        </View>
        <ToggleGroup
          role="radiogroup"
          variant="outline"
          size="sm"
          accessibilityLabel="Period"
          value={[period()]}
          onChange={({ value }) => period.set(value[0] as "week" | "month")}
        >
          <ToggleGroupItem value="week">
            <Text>Week</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="month">
            <Text>Month</Text>
          </ToggleGroupItem>
        </ToggleGroup>
      </View>
      <Chart
        data={pages()}
        x="page"
        layout="vertical"
        series={[
          { key: "first", label: "Visits" },
          { key: "others", label: "Visits" },
        ]}
        accessibilityLabel="Visits by page"
        onHoverChange={({ index }) => index !== null && at.set(index)}
        crossLineClass="bg-chart-1/10"
        class="h-80"
      >
        <ChartAxis placement="left" />
        <ChartBar seriesKey="first" stack="visits" label />
        <ChartBar seriesKey="others" stack="visits" label barClass="fill-chart-1/45" />
        <ChartTooltip>
          <Text class="text-xs font-medium text-popover-foreground">{pages()[at()].page}</Text>
          <View class="flex-row items-center gap-2">
            <View class="size-2 rounded-xs bg-chart-1" />
            <Text class="flex-1 text-xs text-muted-foreground">Visits</Text>
            <Text class="text-xs font-medium tabular-nums text-popover-foreground">
              {(pages()[at()].first ?? pages()[at()].others ?? 0).toLocaleString("en-US")}
            </Text>
          </View>
        </ChartTooltip>
      </Chart>
    </View>
  );
}
