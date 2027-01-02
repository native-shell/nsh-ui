// Parts that come while the chart is there, and texts of a JS `format` that leave room in the scale.
import { mount, signal, View } from "nsh";
import { Chart, ChartAxis, ChartBar, ChartEndLabel, ChartLine, ChartReferenceLine } from "nsh-ui";

const rows = [120, 305, 237].map((v, i) => ({ i, v }));
const down = [-120, -1305, -237].map((v, i) => ({ i, v }));
const series = [{ key: "v", label: "Visits" }];

function App() {
  const part = signal("none");
  const button = (name: string) => (
    <View accessibilityLabel={name} style={{ width: 9, height: 9 }} onPress={() => part.set(name)} />
  );
  return (
    <View style={{ width: 600 }}>
      <Chart data={rows} x="i" series={series} format={(v) => `${v}u`} accessibilityLabel="Late">
        <ChartLine />
        {part() === "End" ? <ChartEndLabel /> : null}
        {part() === "Axis" ? <ChartAxis placement="left" /> : null}
        {part() === "Line" ? <ChartReferenceLine label="Limit" value={207} /> : null}
      </Chart>
      <Chart
        data={down}
        x="i"
        series={series}
        layout="vertical"
        format={(v) => `${v} visits and more`}
        accessibilityLabel="Down"
      >
        <ChartBar />
      </Chart>
      {button("End")}
      {button("Axis")}
      {button("Line")}
    </View>
  );
}

mount(App);
