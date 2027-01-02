// Rows that open, with JavaScript functions for their names and for the rows in them (tests/chart.rs).
import { mount, signal, Text, View } from "nsh";
import { Chart, ChartAxis, ChartBar } from "nsh-ui";

type Row = { id: string; at: number; v: number };

const months: Row[] = [
  { id: "a", at: 1, v: 60 },
  { id: "b", at: 2, v: 90 },
  { id: "c", at: 3, v: 40 },
];
const days: Record<string, Row[]> = {
  a: [
    { id: "a", at: 1, v: 20 },
    { id: "b", at: 2, v: 40 },
  ],
  b: [
    { id: "a", at: 1, v: 30 },
    { id: "b", at: 2, v: 25 },
    { id: "c", at: 3, v: 35 },
  ],
  c: [],
};

function App() {
  const loaded = signal<Record<string, Row[]>>({ a: days.a });
  const said = signal<string[]>([]);
  const rowsIn =
    (known: Record<string, Row[]>) =>
    ([month, day]: string[]) => {
      if (day) return [];
      if (!known[month]) {
        setTimeout(() => loaded.set({ ...loaded(), [month]: days[month] }), 2_000);
        return null;
      }
      return known[month];
    };
  return (
    <View style={{ width: 600 }}>
      <Chart
        variant="colored"
        data={months}
        x={(row) => `${months.some((m) => m.id === row.id && m.v === row.v) ? "Month" : "Day"} ${row.at}`}
        rowKey="id"
        series={[{ key: "v", label: "V" }]}
        accessibilityLabel="Load"
        drilldown={rowsIn(loaded())}
        defaultDrilldownPath={["a"]}
        onDrilldownPathChange={({ drilldownPath, reason }) => said.set([...said(), `${drilldownPath.join("/")}|${reason}`])}
      >
        <ChartAxis />
        <ChartBar />
      </Chart>
      <Text>{said().join("; ")}</Text>
    </View>
  );
}

mount(() => <App />);
