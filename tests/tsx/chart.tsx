// `Chart`'s parts in TSX, in two orders, with a JS `format` and a JS `x` (tests/chart.rs).
import { mount, signal, View } from "nsh";
import { Chart, ChartAxis, ChartGrid, ChartLegend, ChartLine, ChartTooltip } from "nsh-ui";

const rows = [120, 305, 237, 173, 209, 264, 290].map((v, i) => ({ i, v, w: v / 2 }));
const series = [{ key: "v", label: "Visits" }, { key: "w", label: "Sales" }];

function Wrapped() {
  return <ChartLine />;
}

function App() {
  const unit = signal("k");
  const short = (v: number) => `${v} k`;
  const long = (v: number) => `${v} thousand`;
  const format = () => (unit() === "k" ? short : long);
  const show = signal(true);
  return (
    <View style={{ width: 600 }}>
      <Chart variant="colored" data={rows} x="i" series={series} format={format()} accessibilityLabel="First">
        <ChartGrid />
        <ChartAxis placement="left" />
        <ChartAxis />
        <ChartLine />
        <ChartTooltip />
        <ChartLegend />
      </Chart>
      <Chart variant="colored" data={rows} x={(d, i) => `Day ${d.i + i}`} series={series} format={format()} accessibilityLabel="Second">
        <ChartLegend />
        <ChartTooltip />
        <Wrapped />
        <ChartAxis />
        <If when={show()}>
          <ChartAxis placement="left" />
        </If>
        <ChartGrid />
      </Chart>
      <View accessibilityLabel="Longer" style={{ width: 40, height: 20 }} onPress={() => unit.set("thousand")} />
    </View>
  );
}

mount(App);
