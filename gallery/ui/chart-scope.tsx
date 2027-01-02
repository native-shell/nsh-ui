// What stands around a chart on the charts' own pages: its height, and until a visitor has chosen a theme the colors
// here. The library's own charts are black and its shades, which show how a chart is drawn and little of what it is
// for. A theme that was chosen wins, the default one included, and so does a color that was edited.

import { effect, type JSX, untracked } from "nsh";
import { ThemeScope } from "nsh-ui";
import { chartPages } from "../catalog";
import { route } from "../router";
import { isThemed } from "../sync";
import { isEdited, pageColors } from "../theme";

export const SERIES = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];

/** The one light of a chart, and the words in it. */
export const LIGHT = ["chart-highlight", "chart-highlight-foreground"];

/** The light, then the series: one lead, and four that read beside it as lines and as fills, in the order a chart takes them. */
export const palette: Record<"light" | "dark", Record<string, string>> = {
  light: {
    "chart-highlight": "#2f6fed", "chart-highlight-foreground": "#ffffff",
    "chart-1": "#3b7df6", "chart-2": "#0fa391", "chart-3": "#7c6cf2", "chart-4": "#9cc3fd", "chart-5": "#f2aa3e",
  },
  dark: {
    "chart-highlight": "#2f6fed", "chart-highlight-foreground": "#ffffff",
    "chart-1": "#4f8dff", "chart-2": "#23c0ac", "chart-3": "#8f81f8", "chart-4": "#2c56a3", "chart-5": "#f5b454",
  },
};

/** What the palette stands in for. The light is the primary where the theme names none: one that was edited is it too. */
const lent = () => {
  if (isThemed()) return [];
  const light = isEdited("primary") ? [] : LIGHT;
  return [...light, ...SERIES].filter((name) => !isEdited(name));
};

/**
 * Puts the palette under the charts' pages. In the app's theme rather than a `ThemeScope`, which reaches the library's
 * components and not a class of an example's own (`fill-chart-1`); nothing else on these pages reads these colors.
 */
export function followChartColors() {
  const isChart = (id: string) => id === "chart" || chartPages.some((p) => p.id === id);
  effect(() => {
    const names = isChart(route()) ? lent() : [];
    const of = (s: "light" | "dark") => Object.fromEntries(names.map((name) => [name, palette[s][name]]));
    const next = names.length ? { light: of("light"), dark: of("dark") } : {};
    // A new value is a new theme for the whole app.
    if (JSON.stringify(next) !== JSON.stringify(untracked(pageColors))) pageColors.set(next);
  });
}

/** The height of the charts in it: the only thing about a chart here that its code does not say. */
export function ChartScope(props: { height: number; children?: JSX.Element }) {
  return <ThemeScope tokens={{ "chart-height": `${props.height}px` }}>{props.children}</ThemeScope>;
}
