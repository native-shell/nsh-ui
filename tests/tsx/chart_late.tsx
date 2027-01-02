// A reference line whose value comes later, in a chart with a JS function's texts (tests/chart.rs).
import { mount, signal, View } from "nsh";
import { Chart, ChartAxis, ChartLine, ChartReferenceLine } from "nsh-ui";

function App() {
  const limit = signal<number | null>(null);
  return (
    <View style={{ width: 600 }}>
      <Chart
        data={[{ x: "Mon", v: 120 }, { x: "Tue", v: 305 }]}
        series={[{ key: "v", label: "V" }]}
        format={(v) => `${v}u`}
        accessibilityLabel="Late"
      >
        <ChartAxis placement="left" />
        <ChartLine />
        <ChartReferenceLine label="Limit" value={limit()} />
      </Chart>
      <View accessibilityLabel="Know" style={{ width: 9, height: 9 }} onPress={() => limit.set(207)} />
    </View>
  );
}

mount(() => <App />);
