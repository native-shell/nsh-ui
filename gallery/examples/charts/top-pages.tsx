import { signal, Text, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ToggleGroup, ToggleGroupItem } from "nsh-ui";

const visits = {
  week: { Home: 8420, Docs: 6310, Pricing: 3870, Blog: 2940, Guides: 2210, About: 960 },
  month: { Home: 29800, Docs: 33100, Pricing: 14200, Blog: 15900, Guides: 10400, About: 3700 },
};

export function TopPages() {
  const period = signal<"week" | "month">("week");
  const pages = () =>
    Object.entries(visits[period()])
      .map(([page, count]) => ({ page, count }))
      .sort((a, b) => b.count - a.count);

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
        series={[{ key: "count", label: "Visits" }]}
        accessibilityLabel="Visits by page"
        class="h-80"
      >
        <ChartAxis placement="left" />
        <ChartBar label />
      </Chart>
    </View>
  );
}
