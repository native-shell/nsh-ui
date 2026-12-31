import { signal, Text, View } from "nsh";
import { Chart, ChartArea, ChartAxis, ChartRange, ChartTooltip } from "nsh-ui";

const peak = (day: number, at: number, width: number) => Math.exp(-(((day - at) / width) ** 2));
const signups = Array.from({ length: 183 }, (_, i) => {
  const day = i * 2;
  const date = new Date(Date.UTC(2026, 0, 1 + day));
  return {
    day: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    signups: Math.round(420 + day * 1.7 + 520 * peak(day, 100, 28) + 900 * peak(day, 262, 38) + 40 * Math.sin(i * 0.9)),
  };
});

// The row in the middle of each month, for its label.
const months = Array.from({ length: 12 }, (_, m) => Math.round((Date.UTC(2026, m, 15) - Date.UTC(2026, 0, 1)) / 864e5 / 2));

export function SignupRange() {
  const range = signal<[number, number]>([82, 131]);
  const first = () => signups[range()[0]];
  const last = () => signups[range()[1]];
  const change = () => Math.round((last().signups / first().signups - 1) * 100);
  const middle = () => (range()[0] + range()[1]) / 2 / (signups.length - 1);

  return (
    <View class="gap-3">
      <View class="flex-row">
        <View style={{ flexGrow: middle(), flexBasis: 0 }} />
        <View class="items-center">
          <Text class="text-3xl font-semibold text-foreground">{`${change() < 0 ? "−" : "+"}${Math.abs(change())}%`}</Text>
          <Text class="text-sm text-muted-foreground">{`${first().day} to ${last().day}`}</Text>
        </View>
        <View style={{ flexGrow: 1 - middle(), flexBasis: 0 }} />
      </View>
      <Chart data={signups} x="day" series={[{ key: "signups", label: "Signups" }]} accessibilityLabel="Signups by day" class="h-80">
        <ChartAxis tickValues={months} format={(row) => signups[row].day.slice(0, 3)} />
        <ChartArea />
        <ChartTooltip />
        <ChartRange value={range()} onChange={({ value }) => range.set(value)} />
      </Chart>
    </View>
  );
}
