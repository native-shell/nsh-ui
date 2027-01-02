// The charts' overview: one whole chart with its code, the types with pages of their own, the parts a chart is made of
// and where its colors come from.

import { Text, View } from "nsh";
import { Chart, ChartArea, ChartAxis, ChartGrid, ChartLegend, ChartTooltip } from "nsh-ui";
import { type ChartEntry, chartPages } from "../catalog";
import { navigate } from "../router";
import samples from "../samples/chart";
import { ChartParts } from "../ui/chart-parts";
import { ChartScope, LIGHT, palette, SERIES } from "../ui/chart-scope";
import { Code } from "../ui/code";
import { CopyButton } from "../ui/example-code";
import { cardFrame, CardGrid, cardLift, cardRing } from "../ui/examples";
import { Demo, Page, Section } from "../ui/layout";
import { narrow } from "../ui/screen";
import { site } from "../ui/site";
import { cardStyle } from "../ui/site-ui";
import { TokensSection } from "../ui/tokens";

const visits = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 61 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 74 },
  { month: "Apr", desktop: 173, mobile: 190, tablet: 58 },
  { month: "May", desktop: 209, mobile: 130, tablet: 90 },
  { month: "Jun", desktop: 264, mobile: 140, tablet: 82 },
  { month: "Jul", desktop: 290, mobile: 165, tablet: 77 },
];

/** The height of a type's chart in its card. */
const TYPE = 148;

function TypeCard(props: { entry: ChartEntry; near: () => boolean }) {
  const { entry } = props;
  const Small = entry.small;
  return (
    <View
      class="flex-1 overflow-hidden"
      style={{ ...cardFrame(), cursor: "pointer" }}
      hoverStyle={cardLift()}
      focusVisibleStyle={cardRing()}
      role="link"
      accessibilityLabel={entry.title}
      accessibilityHint={entry.line}
      onPress={() => navigate(entry.id)}
    >
      <View class="px-4 pt-5 pointer-events-none" style={{ height: TYPE + 20 }} accessibilityElementsHidden>
        <If when={props.near()}>
          <ChartScope height={TYPE}>
            <Small />
          </ChartScope>
        </If>
      </View>
      <View class="gap-1 px-4 pt-3.5">
        <Text class="text-foreground" style={{ fontSize: 14, lineHeight: 20, fontWeight: "500" }}>
          {entry.label}
        </Text>
        <Text class="truncate text-muted-foreground" style={{ fontSize: 13, lineHeight: 19 }}>
          {entry.line}
        </Text>
      </View>
    </View>
  );
}

const mode = (name: "light" | "dark") =>
  `    "${name}": {\n${[...LIGHT, ...SERIES].map((s) => `      "${s}": "${palette[name][s]}"`).join(",\n")}\n    }`;
const THEME = `{\n  "cssVars": {\n${mode("light")},\n${mode("dark")}\n  }\n}`;

/** The palette in one appearance, on a ground of it. */
function Swatches(props: { of: "light" | "dark" }) {
  const dark = props.of === "dark";
  return (
    <View class="flex-1 justify-center gap-3" style={{ backgroundColor: dark ? "#0a0a0a" : "#ffffff", padding: narrow() ? 16 : 24 }}>
      <Text style={{ color: dark ? "#a1a1a1" : "#737373", fontSize: 13 }}>{dark ? "Dark" : "Light"}</Text>
      <View class={`flex-row ${narrow() ? "gap-2" : "gap-3"}`}>
        {[LIGHT[0], ...SERIES].map((name) => (
          <View class="flex-1 gap-2" style={{ marginRight: name === LIGHT[0] ? (narrow() ? 8 : 16) : 0 }}>
            <View class="h-12 rounded-lg" style={{ backgroundColor: palette[props.of][name] }} />
            <Text class="font-mono" style={{ color: dark ? "#a1a1a1" : "#737373", fontSize: narrow() ? 10 : 11.5 }}>
              {palette[props.of][name]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Colors() {
  return (
    <View class={narrow() ? "" : "flex-row"} style={{ ...cardStyle(), overflow: "hidden" }}>
      <View class="flex-1">
        <Swatches of="light" />
        <Swatches of="dark" />
      </View>
      <View style={{ backgroundColor: site().code.bg, paddingHorizontal: 20, paddingVertical: 18, minWidth: narrow() ? undefined : 300 }}>
        <Code text={THEME} size={12.5} numbers={false} />
        <View class="absolute" style={{ right: 10, top: 10 }}>
          <CopyButton text={THEME} />
        </View>
      </View>
    </View>
  );
}

export function ChartPage() {
  return (
    <>
      <Page
        eyebrow="Charts"
        title="Chart"
        description="Lines, areas and bars over rows, put together from parts: an axis, a grid, a tooltip, a legend, a reference line, a brush over the rows."
      >
        <Demo code={samples.overview} hero>
          <ChartScope height={narrow() ? 260 : 340}>
            <Chart
              data={visits}
              x="month"
              series={[
                { key: "desktop", label: "Desktop" },
                { key: "mobile", label: "Mobile" },
                { key: "tablet", label: "Tablet" },
              ]}
              accessibilityLabel="Visits by device"
            >
              <ChartGrid />
              <ChartAxis placement="left" />
              <ChartAxis />
              <ChartArea stack="all" />
              <ChartTooltip />
              <ChartLegend />
            </Chart>
          </ChartScope>
        </Demo>

        <Section title="Types">
          <CardGrid
            count={chartPages.length}
            height={TYPE + 98}
            card={(at, _, near) => <TypeCard entry={chartPages[at]} near={near} />}
          />
        </Section>

        <Section title="Parts" description="A chart is what you put in it. Each part takes the rows from the Chart around it." desktop>
          <ChartParts />
        </Section>

        <Section
          title="Colors"
          description={`A chart is drawn in shades of one color, chart-highlight, and in full where the answer is. It is your theme's primary until you name another. With variant="colored" the series take chart-1 to chart-5, in order. Until you pick a theme, these pages show the ones below.`}
          desktop
        >
          <Colors />
        </Section>

        <TokensSection prefix="chart" component="Chart" folded />
      </Page>
    </>
  );
}
