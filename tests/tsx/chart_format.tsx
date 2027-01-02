// A chart's texts from JS functions, as rows, a goal and ticks change (tests/chart.rs).
import { mount, signal, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartEndLabel, ChartLine, ChartReferenceLine, ChartTooltip } from "nsh-ui";

const rows = [120, 305, 237, 173, 209, 264, 290].map((v, i) => ({ i, v }));
const series = [{ key: "v", label: "Visits" }];
const many = Array.from({ length: 2100 }, (_, i) => i / 10);
const names = ["zero", "hundred", "two hundred"];

function App() {
  const goal = signal(200);
  const ticks = signal([0, 100, 200]);
  const newest = signal(20);
  const stream = () => rows.map((_, i) => ({ t: newest() - 6 + i, v: 100 + newest() * 7 + i }));
  return (
    <View style={{ width: 600 }}>
      <Chart data={rows} x="i" series={series} format={(v) => `${v}u`} accessibilityLabel="Tip">
        <ChartAxis placement="left" tickValues={ticks()} />
        <ChartAxis format={(v, i) => `r${v}#${i}`} tickValues={[1, 3, 5]} />
        <ChartBar label />
        <ChartTooltip />
        <ChartReferenceLine draggable label="Goal" value={goal()} />
      </Chart>
      <Chart data={rows} x="i" series={series} format={(v) => `${v}w`} accessibilityLabel="NoTip">
        <ChartAxis placement="left" format={(_, i) => names[i]} tickValues={[0, 100, 200]} />
        <ChartBar />
      </Chart>
      <Chart data={stream()} x="t" series={series} live window={4} format={(v) => `${v}s`} accessibilityLabel="Stream">
        <ChartLine />
        <ChartEndLabel />
      </Chart>
      <View accessibilityLabel="Next" style={{ width: 9, height: 9 }} onPress={() => newest.set(newest() + 1)} />
      <View accessibilityLabel="Raise" style={{ width: 9, height: 9 }} onPress={() => goal.set(goal() + 5)} />
      <View accessibilityLabel="Many" style={{ width: 9, height: 9 }} onPress={() => ticks.set(many)} />
      <View accessibilityLabel="Few" style={{ width: 9, height: 9 }} onPress={() => ticks.set([0, 100, 200])} />
    </View>
  );
}

mount(App);
