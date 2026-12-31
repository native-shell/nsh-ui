import { signal, Text, View } from "nsh";
import { Button, Chart, ChartAxis, ChartBar, ChartGrid, ChartTooltip } from "nsh-ui";

/** The orders of each day of 2026, with the month and the week it is in. */
const days = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 1 + i));
  const name = (part: Intl.DateTimeFormatOptions) => date.toLocaleDateString("en-US", { ...part, timeZone: "UTC" });
  const weekend = date.getUTCDay() % 6 === 0 ? 0.55 : 1;
  const season = 210 + 70 * Math.sin(i / 21) + 130 * Math.exp(-(((i - 330) / 24) ** 2)) + i * 0.25;
  return {
    month: name({ month: "short" }),
    week: `Week ${Math.floor((i + 3) / 7) + 1}`,
    day: `${name({ weekday: "short" })} ${date.getUTCDate()}`,
    orders: Math.round(weekend * season * (1 + 0.16 * Math.sin(i * 1.7))),
  };
});
const levels = ["month", "week", "day"] as const;

/** The year's months, a month's weeks or a week's days; nothing in a day. */
function inside(path: string[]) {
  if (path.length === levels.length) return [];
  const sums = new Map<string, number>();
  for (const day of days) {
    if (!path.every((name, i) => day[levels[i]] === name)) continue;
    const name = day[levels[path.length]];
    sums.set(name, (sums.get(name) ?? 0) + day.orders);
  }
  return Array.from(sums, ([name, orders]) => ({ name, orders }));
}

export function OrderYear() {
  const path = signal<string[]>([]);
  const total = () => inside(path()).reduce((sum, row) => sum + row.orders, 0);

  return (
    <View class="gap-6">
      <View class="flex-row items-end justify-between">
        <View>
          <Text class="text-3xl font-semibold tabular-nums text-foreground">{total().toLocaleString("en-US")}</Text>
          <Text class="text-sm text-muted-foreground">{["Orders in 2026", ...path()].join(" / ")}</Text>
        </View>
        {path().length > 0 && (
          <Button size="sm" variant="outline" icon="chevron-left" onPress={() => path.set(path().slice(0, -1))}>
            Back
          </Button>
        )}
      </View>
      <Chart
        data={inside([])}
        x="name"
        series={[{ key: "orders", label: "Orders" }]}
        drilldown={inside}
        drilldownPath={path()}
        onDrilldownPathChange={({ drilldownPath }) => path.set(drilldownPath)}
        accessibilityLabel="Orders in 2026"
        class="h-96"
      >
        <ChartGrid ticks={4} />
        <ChartAxis placement="left" ticks={4} />
        <ChartAxis />
        <ChartBar />
        <ChartTooltip />
      </Chart>
    </View>
  );
}
