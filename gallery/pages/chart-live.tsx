// The live chart's page: its examples, each a stream of its own.

import { cleanup, signal, Text, View } from "nsh";
import { Button, Chart, ChartArea, ChartAxis, ChartEndLabel, ChartGrid, ChartHighlight, ChartLegend, ChartLine, ChartTooltip } from "nsh-ui";
import samples from "../samples/chart-live";
import { ChartTypePage } from "../ui/chart-type-page";
import type { Example } from "../ui/examples";

/** `keep` rows of a stream, the oldest dropped for a new one every `ms`. */
function stream<T>(ms: number, keep: number, row: (t: number) => T) {
  const rows = signal(Array.from({ length: keep }, (_, t) => row(t)));
  let next = keep;
  const timer = setInterval(() => rows.set([...rows().slice(1), row(next++)]), ms);
  cleanup(() => clearInterval(timer));
  return rows;
}

function Pausable() {
  const rows = stream(1000, 46, (t) => ({
    t,
    load: Math.round(50 + 21 * Math.sin(t / 5) + 13 * Math.sin(t / 2.3) + 6 * Math.sin(t * 1.7)),
  }));
  const live = signal(true);
  return (
    <View class="w-full gap-3">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm text-muted-foreground">The last 40 seconds</Text>
        <Button variant="outline" size="sm" onPress={() => live.set(!live())}>
          {live() ? "Pause" : "Resume"}
        </Button>
      </View>
      <Chart
        data={rows()}
        x="t"
        series={[{ key: "load", label: "Load" }]}
        live={live()}
        window={40}
        yScale={{ type: "linear", domain: [0, 100] }}
        format={(v) => `${v.toFixed(0)}%`}
        accessibilityLabel="Load"
      >
        <ChartGrid />
        <ChartAxis placement="left" />
        <ChartAxis format={(v) => `${v.toFixed(0)}s`} />
        <ChartArea />
        <ChartEndLabel />
      </Chart>
    </View>
  );
}

function Two() {
  const rows = stream(1000, 34, (t) => ({
    t,
    down: Math.round(64 + 14 * Math.sin(t / 6) + 9 * Math.sin(t / 1.9)),
    up: Math.round(27 + 8 * Math.sin(t / 4) + 5 * Math.sin(t / 1.3)),
  }));
  return (
    <Chart
      data={rows()}
      x="t"
      series={[
        { key: "down", label: "Download" },
        { key: "up", label: "Upload" },
      ]}
      live
      window={30}
      yScale={{ type: "linear", domain: [0, 100] }}
      accessibilityLabel="Download and upload, in megabits"
    >
      <ChartGrid />
      <ChartLine />
      <ChartEndLabel />
      <ChartTooltip nameClass="hidden" />
      <ChartLegend />
    </Chart>
  );
}

function UnderNumber() {
  const rows = stream(500, 46, (t) => ({
    t,
    requests: Math.round(420 + 90 * Math.sin(t / 7) + 60 * Math.sin(t / 2.9) + ((t * 31) % 40)),
  }));
  return (
    <View class="w-full gap-3">
      <View class="h-8 flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tabular-nums text-foreground">{`${rows().at(-1)!.requests}`}</Text>
        <Text class="text-sm text-muted-foreground">requests a second</Text>
      </View>
      <Chart
        data={rows()}
        x="t"
        series={[{ key: "requests", label: "Requests" }]}
        live
        window={40}
        accessibilityLabel="Requests a second"
      >
        <ChartArea />
        {/* The number above says it while the user is on no row. */}
        <ChartHighlight tagClass="hidden" />
      </Chart>
    </View>
  );
}

function Stacked() {
  const rows = stream(1000, 34, (t) => ({
    t,
    reads: Math.round(34 + 12 * Math.sin(t / 5) + 5 * Math.sin(t / 1.7)),
    writes: Math.round(18 + 7 * Math.sin(t / 3.1)),
    other: Math.round(9 + 4 * Math.sin(t / 2.2)),
  }));
  return (
    <Chart
      data={rows()}
      x="t"
      series={[
        { key: "reads", label: "Reads" },
        { key: "writes", label: "Writes" },
        { key: "other", label: "Other" },
      ]}
      live
      window={30}
      yScale={{ type: "linear", domain: [0, 90] }}
      accessibilityLabel="What the disk does"
    >
      <ChartGrid />
      <ChartArea stack="all" />
      <ChartTooltip nameClass="hidden" />
      <ChartLegend />
    </Chart>
  );
}

function OwnScale() {
  const rows = stream(1000, 34, (t) => ({
    t,
    altitude: Math.round(1240 + 210 * Math.sin(t / 19) + 24 * Math.sin(t / 3) + ((t * 17) % 13)),
  }));
  return (
    <Chart
      data={rows()}
      x="t"
      series={[{ key: "altitude", label: "Altitude" }]}
      live
      window={30}
      format={(v) => `${v.toLocaleString("en-US")} m`}
      accessibilityLabel="Altitude"
    >
      <ChartGrid ticks={4} />
      <ChartAxis placement="right" ticks={4} />
      <ChartAxis format={(v) => `${v}s`} ticks={4} />
      <ChartLine />
    </Chart>
  );
}

function HeldWhilePointedAt() {
  const rows = stream(500, 46, (t) => ({
    t,
    level: Math.round(48 + 26 * Math.sin(t / 3.4) * Math.cos(t / 11) + ((t * 29) % 17)),
  }));
  const pointedAt = signal(false);
  return (
    <Chart
      data={rows()}
      x="t"
      series={[{ key: "level", label: "Level" }]}
      live={!pointedAt()}
      window={40}
      yScale={{ type: "linear", domain: [0, 100] }}
      onHoverChange={({ index }) => pointedAt.set(index !== null)}
      accessibilityLabel="Sound level"
    >
      <ChartGrid />
      <ChartAxis placement="left" ticks={3} />
      <ChartLine curve="linear" />
      <ChartEndLabel />
    </Chart>
  );
}

function NoRows() {
  return (
    <View class="w-full">
      <Chart data={[]} x="t" series={[{ key: "load", label: "Load" }]} accessibilityLabel="Load">
        <ChartGrid />
        <ChartArea />
      </Chart>
      <View class="absolute inset-0 items-center justify-center">
        <Text class="bg-background px-3 text-sm text-muted-foreground">No data yet</Text>
      </View>
    </View>
  );
}

const examples: Example[] = [
  { name: "live", title: "Live, and paused", code: samples.live, chart: Pausable, beside: 48 },
  { name: "two", title: "Two streams", code: samples.two, chart: Two },
  { name: "number", title: "Under its number", code: samples.number, chart: UnderNumber, beside: 44 },
  { name: "stacked", title: "Stacked", code: samples.stacked, chart: Stacked },
  { name: "own-scale", title: "A scale that follows", code: samples.ownScale, chart: OwnScale },
  { name: "held", title: "Held while pointed at", code: samples.held, chart: HeldWhilePointedAt },
  { name: "no-rows", title: "Without rows", code: samples.noRows, chart: NoRows },
];

export function ChartLivePage() {
  return <ChartTypePage id="chart-live" examples={examples} />;
}

const still = Array.from({ length: 40 }, (_, t) => ({ t: `${t}`, load: 50 + 21 * Math.sin(t / 5) + 13 * Math.sin(t / 2.3) }));

/** The type in small, for its card on the overview: at rest, as it is one card of many there. */
export function LiveSmall() {
  return (
    <Chart data={still} x="t" series={[{ key: "load", label: "Load" }]} format={(v) => `${v.toFixed(0)}%`} interactive={false}>
      <ChartLine />
      <ChartEndLabel />
    </Chart>
  );
}
