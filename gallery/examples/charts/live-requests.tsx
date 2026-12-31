import { cleanup, signal, Text, View } from "nsh";
import { Button, Chart, ChartArea, ChartEndLabel, ChartTooltip } from "nsh-ui";

/** Four readings a second, the last half minute in view. */
export function LiveRequests(props: { live?: boolean }) {
  let burst = 0;
  let load = 260;
  const read = (n: number) => {
    burst *= 0.94;
    load += (260 + 60 * Math.sin(n / 9) + 40 * Math.sin(n / 3.7) + burst - load) * 0.35;
    return { second: n / 4, requests: Math.round(load) };
  };
  const rows = signal(Array.from({ length: 130 }, (_, n) => read(n)));
  let next = 130;
  const timer = setInterval(() => {
    if (props.live !== false) rows.set([...rows().slice(-129), read(next++)]);
  }, 250);
  cleanup(() => clearInterval(timer));

  return (
    <View class="gap-2">
      <Chart
        data={rows()}
        x="second"
        series={[{ key: "requests", label: "Requests" }]}
        live={props.live !== false}
        window={30}
        accessibilityLabel="Requests per second"
        class="h-72"
      >
        <ChartArea />
        <ChartEndLabel />
        <ChartTooltip nameClass="hidden" />
      </Chart>
      <View class="flex-row justify-end">
        <Button variant="outline" size="sm" onPress={() => (burst = 520)}>
          <Text>Send a burst</Text>
        </Button>
      </View>
    </View>
  );
}
