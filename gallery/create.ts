// A look, put together from independent choices: a style (shape, size, how a
// control is drawn), a base (the grays and the surfaces), a theme (the
// primary color), the charts' color, the fonts of titles and of text, the
// icon library, a radius, and the menus' colors. `compose` turns the choices
// into a theme file. A choice's first option leaves the matter to the style
// or to the choice before it; `shownOption` says what that comes to.
//
// Plain data and functions, no NSH: the gallery's theme studio, the website
// (`website/src/lib/theme-css.ts`) and the script that writes the registry's
// color themes (`website/scripts/registry.ts`) share it, and so does the MCP
// server, as the module that script builds from it (`mcp/look.mjs`).

import compact from "../registry/compact.json";
import consoleStyle from "../registry/console.json";
import crisp from "../registry/crisp.json";
import editorial from "../registry/editorial.json";
import market from "../registry/market.json";
import nsh from "../registry/nsh.json";
import shadcn from "../registry/shadcn.json";
import sharp from "../registry/sharp.json";
import showcase from "../registry/showcase.json";
import soft from "../registry/soft.json";

export type Vars = Record<string, string>;
export interface CssVars {
  theme?: Vars;
  light?: Vars;
  dark?: Vars;
}
export interface ThemeFile {
  name?: string;
  cssVars: CssVars;
}

export interface Option {
  id: string;
  label: string;
}

// ---------------------------------------------------------------- styles

export interface Style extends Option {
  /** What it is for, in a few words. */
  line: string;
  file: ThemeFile | null;
}

export const styles: Style[] = [
  { id: "classic", label: "Classic", line: "The library's own proportions", file: null },
  { id: "nsh", label: "NSH", line: "Large gray panels, capsules", file: nsh as ThemeFile },
  { id: "market", label: "Market", line: "Thin edges, framed ranges, ink chips", file: market as ThemeFile },
  { id: "soft", label: "Soft", line: "Filled fields, capsules, large corners", file: soft as ThemeFile },
  { id: "crisp", label: "Crisp", line: "Floating cards, tinted controls", file: crisp as ThemeFile },
  { id: "sharp", label: "Sharp", line: "Square corners and hairlines", file: sharp as ThemeFile },
  { id: "editorial", label: "Editorial", line: "Generous margins, warm hairlines", file: editorial as ThemeFile },
  { id: "shadcn", label: "shadcn", line: "shadcn/ui's Nova: tight, hairlines", file: shadcn as ThemeFile },
  { id: "console", label: "Console", line: "White panels, color for what matters", file: consoleStyle as ThemeFile },
  { id: "showcase", label: "Showcase", line: "Round tiles, capsules, soft shadows", file: showcase as ThemeFile },
];

// ---------------------------------------------------------------- bases

/** A base: the hue and the chroma of its grays, and how far its page is from white and black. */
interface Base extends Option {
  hue: number;
  chroma: number;
  /** The page's lightness in light; its cards are lighter. */
  page: number;
  /** The page's and the card's lightness in dark. */
  dark: [number, number];
  /** The hue and the chroma in dark, where they are others: a warm gray dimmed as it is turns olive. */
  night?: [number, number];
  /** Values given as they are, in place of the ones worked out. */
  exact?: { light: Vars; dark: Vars };
}

const bases: Base[] = [
  { id: "neutral", label: "Neutral", hue: 0, chroma: 0, page: 1, dark: [0.145, 0.205] },
  {
    id: "zinc",
    label: "Zinc",
    hue: 286,
    chroma: 0.008,
    page: 1,
    dark: [0.141, 0.21],
    // Tailwind's own steps, as shadcn/ui's Zinc takes them.
    exact: {
      light: { foreground: "#18181b", primary: "#18181b", "primary-foreground": "#fafafa", secondary: "#f4f4f5", muted: "#f4f4f5", accent: "#f4f4f5", "muted-foreground": "#71717a", border: "#e4e4e7", input: "#e4e4e7", ring: "#a1a1aa", sidebar: "#fafafa", "sidebar-accent": "#ececee" },
      dark: { background: "#09090b", foreground: "#fafafa", card: "#18181b", popover: "#18181b", primary: "#e4e4e7", "primary-foreground": "#18181b", secondary: "#27272a", muted: "#27272a", accent: "#27272a", "muted-foreground": "#a1a1aa", border: "#2e2e32", input: "#3f3f46", ring: "#71717a", sidebar: "#18181b", "sidebar-accent": "#27272a" },
    },
  },
  { id: "slate", label: "Slate", hue: 257, chroma: 0.02, page: 0.984, dark: [0.17, 0.218] },
  {
    id: "ink",
    label: "Ink",
    hue: 265,
    chroma: 0.008,
    page: 0.985,
    dark: [0.145, 0.195],
    night: [268, 0.024],
    // longbridge.com's own grays.
    exact: {
      light: { background: "#f9fafb", foreground: "#070a13", secondary: "#f0f2f4", muted: "#f0f2f4", accent: "#e9ecef", "muted-foreground": "#696e77", border: "#dbdde1", input: "#dbdde1", sidebar: "#ffffff", "sidebar-accent": "#f3f5f6" },
      dark: { background: "#070a13", foreground: "#ffffff", card: "#232834", popover: "#232834", secondary: "#31353f", muted: "#31353f", accent: "#393e46", "muted-foreground": "#9fa0a3", border: "#393e46", input: "#393e46", sidebar: "#0a0e1a", "sidebar-accent": "#1a1e28" },
    },
  },
  { id: "mist", label: "Mist", hue: 165, chroma: 0.01, page: 1, dark: [0.15, 0.19] },
  { id: "mauve", label: "Mauve", hue: 303, chroma: 0.02, page: 0.974, dark: [0.172, 0.218] },
  { id: "stone", label: "Stone", hue: 60, chroma: 0.008, page: 1, dark: [0.147, 0.21] },
  { id: "sand", label: "Sand", hue: 85, chroma: 0.022, page: 0.968, dark: [0.175, 0.215], night: [52, 0.012] },
  {
    id: "silver",
    label: "Silver",
    hue: 286,
    chroma: 0.004,
    page: 0.97,
    dark: [0, 0.232],
    // apple.com's grays: tiles on a pale gray page, and on black.
    exact: {
      light: { background: "#f5f5f7", foreground: "#1d1d1f", primary: "#1d1d1f", secondary: "#e8e8ed", muted: "#ededf2", accent: "#e8e8ed", "muted-foreground": "#6e6e73", border: "#d2d2d7", input: "#d2d2d7", ring: "#86868b", sidebar: "#fafafc", "sidebar-accent": "#e8e8ed" },
      dark: { background: "#000000", foreground: "#f5f5f7", card: "#1d1d1f", popover: "#272729", primary: "#f5f5f7", "primary-foreground": "#1d1d1f", secondary: "#333336", muted: "#2f2f32", accent: "#37373a", "muted-foreground": "#a1a1a6", border: "#424245", input: "#56565a", ring: "#86868b", sidebar: "#161617", "sidebar-accent": "#272729" },
    },
  },
  {
    id: "parchment",
    label: "Parchment",
    hue: 95,
    chroma: 0.01,
    page: 0.965,
    dark: [0.19, 0.235],
    // Every gray leans to yellow-brown, and none is white.
    exact: {
      light: { background: "#f5f4ed", foreground: "#141413", card: "#faf9f5", popover: "#fdfcf9", primary: "#3d3d3a", "primary-foreground": "#faf9f5", secondary: "#e8e6dc", muted: "#f0eee6", accent: "#eceadf", "muted-foreground": "#5e5c55", border: "#e0ddd1", input: "#d3d0c2", ring: "#8f8c7f", sidebar: "#f0eee6", "sidebar-accent": "#e8e6dc" },
      dark: { background: "#141413", foreground: "#f0eee6", card: "#1f1f1d", popover: "#282826", primary: "#e8e6dc", "primary-foreground": "#141413", secondary: "#30302e", muted: "#2a2a28", accent: "#363633", "muted-foreground": "#a8a598", border: "#343431", input: "#4a4944", ring: "#7d7a6e", sidebar: "#1a1a18", "sidebar-accent": "#2a2a28" },
    },
  },
];

const oklch = (l: number, c: number, h: number, alpha?: number) =>
  `oklch(${+l.toFixed(3)} ${+c.toFixed(4)} ${c === 0 ? 0 : h}${alpha === undefined ? "" : ` / ${alpha}%`})`;

/** `exact` over the values worked out, and over those of the parts that take them. */
function withExact(vars: Vars, exact: Vars | undefined): Vars {
  if (!exact) return vars;
  const out = { ...vars, ...exact };
  const same: [string, string[]][] = [
    ["foreground", ["card-foreground", "popover-foreground", "secondary-foreground", "accent-foreground", "sidebar-foreground", "sidebar-accent-foreground"]],
    ["primary", ["sidebar-primary"]],
    ["primary-foreground", ["sidebar-primary-foreground"]],
    ["border", ["sidebar-border"]],
    ["ring", ["sidebar-ring"]],
  ];
  for (const [from, to] of same) if (exact[from]) for (const name of to) out[name] = exact[from];
  return out;
}

/** Both appearances' grays, surfaces and lines, with the ink as the primary. */
function baseVars(b: Base): { light: Vars; dark: Vars } {
  const g = (l: number, k = 1) => oklch(l, b.chroma * k, b.hue);
  const [nh, nc] = b.night ?? [b.hue, b.chroma];
  const n = (l: number, k = 1) => oklch(l, nc * k, nh);
  const [page, card] = b.dark;
  const fill = card + 0.062;
  // Ink on a tint of the page: the more the page is off white, the darker the quiet text.
  const light: Vars = {
    background: g(b.page, b.page === 1 ? 0 : b.hue > 200 && b.hue < 290 ? 0.28 : 0.5),
    foreground: g(0.17, 1.2),
    card: b.page === 1 ? "oklch(1 0 0)" : g(b.id === "sand" ? 0.988 : 1, b.id === "sand" ? 0.4 : 0),
    "card-foreground": g(0.17, 1.2),
    popover: g(b.id === "sand" ? 0.988 : 1, b.id === "sand" ? 0.4 : 0),
    "popover-foreground": g(0.17, 1.2),
    primary: g(0.24, 1.6),
    "primary-foreground": g(0.985, 0.2),
    secondary: g(0.948, 0.7),
    "secondary-foreground": g(0.24, 1.6),
    muted: g(0.955, 0.6),
    "muted-foreground": g(0.515, 1.5),
    accent: g(0.938, 0.8),
    "accent-foreground": g(0.24, 1.6),
    border: g(0.908, 0.8),
    input: g(0.872, 1),
    ring: g(0.68, 1.6),
    sidebar: g(b.page === 1 ? 0.985 : b.page - 0.012, 0.6),
    "sidebar-foreground": g(0.17, 1.2),
    "sidebar-primary": g(0.24, 1.6),
    "sidebar-primary-foreground": g(0.985, 0.2),
    "sidebar-accent": g(0.93, 0.8),
    "sidebar-accent-foreground": g(0.24, 1.6),
    "sidebar-border": g(0.908, 0.8),
    "sidebar-ring": g(0.68, 1.6),
  };
  const dark: Vars = {
    background: n(page),
    foreground: n(0.97, 0.3),
    card: n(card),
    "card-foreground": n(0.97, 0.3),
    popover: n(card + 0.025),
    "popover-foreground": n(0.97, 0.3),
    primary: n(0.93, 0.5),
    "primary-foreground": n(0.2),
    secondary: n(fill),
    "secondary-foreground": n(0.97, 0.3),
    muted: n(fill),
    "muted-foreground": n(0.72, 1.1),
    accent: n(fill + 0.025, 1.1),
    "accent-foreground": n(0.97, 0.3),
    border: n(card + 0.085),
    input: n(card + 0.14),
    ring: n(0.56, 1.3),
    sidebar: n(page + 0.018),
    "sidebar-foreground": n(0.97, 0.3),
    "sidebar-primary": n(0.93, 0.5),
    "sidebar-primary-foreground": n(0.2),
    "sidebar-accent": n(fill),
    "sidebar-accent-foreground": n(0.97, 0.3),
    "sidebar-border": n(card + 0.06),
    "sidebar-ring": n(0.56, 1.3),
  };
  return { light: withExact(light, b.exact?.light), dark: withExact(dark, b.exact?.dark) };
}

// ---------------------------------------------------------------- accents

/** An accent: its fill and the text on it, per appearance, and the charts' hue and strongest chroma. */
interface Accent extends Option {
  light: [string, string];
  dark: [string, string];
  hue: number;
  chroma: number;
  /** Too light on a light page to read as text: what is written in the primary takes the ink instead. */
  pale?: boolean;
  /** Chart colors of its own, in place of the ramp. */
  charts?: string[];
  /** Text in the accent per appearance, where the fill does not read as text. */
  link?: [string, string];
  /** The focus ring per appearance, where it is no paler step of the hue. */
  ring?: [string, string];
}

const WHITE = "#ffffff";
/** `l c h` for each appearance's fill; the text on it white or a near black of the hue. */
const accent = (id: string, label: string, hue: number, light: [number, number], dark: [number, number], inkOnLight = false): Accent => ({
  id,
  label,
  hue,
  chroma: light[1],
  pale: inkOnLight,
  light: [oklch(light[0], light[1], hue), inkOnLight ? oklch(0.22, 0.05, hue) : WHITE],
  dark: [oklch(dark[0], dark[1], hue), oklch(0.2, 0.04, hue)],
});

const accents: Accent[] = [
  accent("red", "Red", 25, [0.56, 0.21], [0.7, 0.17]),
  accent("orange", "Orange", 45, [0.56, 0.165], [0.75, 0.155]),
  accent("clay", "Clay", 38, [0.5, 0.125], [0.73, 0.105]),
  accent("amber", "Amber", 78, [0.8, 0.165], [0.83, 0.16], true),
  accent("lime", "Lime", 128, [0.84, 0.2], [0.87, 0.21], true),
  accent("emerald", "Emerald", 160, [0.51, 0.125], [0.77, 0.15]),
  accent("teal", "Teal", 188, [0.5, 0.09], [0.78, 0.125]),
  // The brand's own two colors, as they are: teal in light, mint in dark.
  {
    id: "longbridge",
    label: "Longbridge",
    hue: 190,
    chroma: 0.12,
    pale: true,
    light: ["#00b8b8", WHITE],
    dark: ["#00f0b4", "#070a13"],
    charts: ["#00b8b8", "#0ab6ff", "#5c74ff", "#ffa51f", "#ec55b7"],
    link: ["#007a80", "#00f0b4"],
    ring: ["#00b8b8", "#00f0b4"],
  },
  accent("sky", "Sky", 235, [0.53, 0.13], [0.77, 0.13]),
  // One fill in both appearances; what is written in the accent is deeper on white and brighter on black.
  { id: "blue", label: "Blue", hue: 256, chroma: 0.195, light: ["#0071e3", WHITE], dark: ["#0071e3", WHITE], link: ["#0066cc", "#2997ff"], ring: ["#0071e3", "#2997ff"] },
  {
    id: "violet",
    label: "Violet",
    hue: 286,
    chroma: 0.24,
    light: ["#7245f2", WHITE],
    dark: ["#7245f2", WHITE],
    charts: ["#7e6cfa", "#ef5a9c", "#fccc1b", "#37c2a0", "#ffa449"],
    link: ["#6d5ad4", "#adadff"],
    ring: ["#4136c8", "#918eff"],
  },
  accent("fuchsia", "Fuchsia", 322, [0.56, 0.235], [0.76, 0.17]),
  accent("rose", "Rose", 8, [0.56, 0.21], [0.74, 0.16]),
  // A pen's blue-black, for one mark on a page: its charts leave it for the paper's own grays.
  {
    id: "inkblue",
    label: "Ink blue",
    hue: 256,
    chroma: 0.075,
    light: ["#1b365d", "#faf9f5"],
    dark: ["#84aad6", "#141413"],
    charts: ["#5b7fa8", "#b8ac8f", "#8fa9c6", "#7d7a6e", "#3f6594"],
    link: ["#1b365d", "#9dbde2"],
    ring: ["#5b7fa8", "#5b7fa8"],
  },
];

function accentVars(a: Accent): { light: Vars; dark: Vars } {
  const side = ([fill, text]: [string, string], ring: string, link?: string): Vars => ({
    primary: fill,
    "primary-foreground": text,
    ring,
    "sidebar-primary": fill,
    "sidebar-primary-foreground": text,
    "sidebar-ring": ring,
    ...(a.pale
      ? {
          "button-link-foreground": link ?? "var(--foreground)",
          "tabs-metric-selected-foreground": "var(--foreground)",
          "tabs-outline-selected-foreground": "var(--foreground)",
        }
      : link
        ? { "button-link-foreground": link, "tabs-metric-selected-foreground": link, "tabs-outline-selected-foreground": link }
        : {}),
  });
  return {
    light: side(a.light, a.ring?.[0] ?? oklch(0.7, a.chroma * 0.7, a.hue), a.link?.[0]),
    dark: side(a.dark, a.ring?.[1] ?? oklch(0.56, a.chroma * 0.65, a.hue), a.link?.[1]),
  };
}

/** Five steps of the accent's hue, light to deep: the pale ones and the deep ones less colored, as a real ramp is. */
function chartVars(a: Accent): { light: Vars; dark: Vars } {
  if (a.charts) {
    const own = Object.fromEntries(a.charts.map((c, i) => [`chart-${i + 1}`, c]));
    return { light: own, dark: own };
  }
  const ramp = (steps: [number, number][]): Vars =>
    Object.fromEntries(steps.map(([l, k], i) => [`chart-${i + 1}`, oklch(l, a.chroma * k, a.hue)]));
  return {
    light: ramp([[0.86, 0.35], [0.75, 0.65], [0.65, 0.9], [0.55, 0.95], [0.44, 0.75]]),
    dark: ramp([[0.88, 0.35], [0.79, 0.6], [0.7, 0.8], [0.6, 0.85], [0.5, 0.75]]),
  };
}

// ---------------------------------------------------------------- the rest

/** A choice whose options are tokens written over the style. */
interface Recipe extends Option {
  vars: CssVars;
}

const find = <T extends Option>(list: T[], id: string) => list.find((o) => o.id === id);

const DEFAULT: Recipe = { id: "default", label: "Default", vars: {} };

const px = (n: number) => `${Math.max(0, n)}px`;

/** Without the corners a style gives its parts, so that they come from `radius` again. */
const withoutCorners = (vars: CssVars | undefined): CssVars | undefined =>
  vars && { ...vars, theme: Object.fromEntries(Object.entries(vars.theme ?? {}).filter(([name]) => !name.endsWith("radius"))) };

// A chosen radius is the seed of every corner, in place of the style's own (`compose`). At none, the parts that are
// round whatever the seed (a switch, a badge) go square too, as in Sharp.
const radius = (id: string, label: string, r: number): Recipe => ({
  id,
  label,
  vars: {
    theme:
      r === 0
        ? Object.fromEntries(Object.entries(find(styles, "sharp")?.file?.cssVars.theme ?? {}).filter(([name]) => name.endsWith("radius")))
        : { radius: px(r) },
  },
});

const radii: Recipe[] = [{ ...DEFAULT, label: "As the style" }, radius("none", "None", 0), radius("small", "Small", 6), radius("medium", "Medium", 10), radius("large", "Large", 16)];

/** A font, by its family. */
interface Font extends Option {
  family: string;
}

const fonts: Font[] = [
  { id: "system", label: "System", family: '-apple-system, system-ui, "Segoe UI", sans-serif' },
  { id: "humanist", label: "Humanist", family: '"Avenir Next", Avenir, "Segoe UI", "Noto Sans", sans-serif' },
  { id: "serif", label: "Serif", family: 'Charter, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif' },
  { id: "mono", label: "Mono", family: 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace' },
  // The faces of nsh.dev, shadcn/ui and the Violet preset. An app ships their files; without one, the next of the list shows.
  { id: "figtree", label: "Figtree", family: 'Figtree, "Avenir Next", system-ui, sans-serif' },
  { id: "geist", label: "Geist", family: 'Geist, "Helvetica Neue", system-ui, sans-serif' },
  { id: "inter", label: "Inter", family: 'Inter, -apple-system, system-ui, sans-serif' },
];
const fontVars = (name: string, id: string): CssVars => {
  const family = find(fonts, id)?.family;
  return family ? { theme: { [name]: family } } : {};
};

/** The sets the library's icons come from, `icon-library`'s values in its order. */
const icons: Recipe[] = ["Lucide", "Tabler", "Phosphor", "Remix"].map((label, i) => ({
  id: label.toLowerCase(),
  label: label === "Remix" ? "Remix Icon" : label,
  vars: i === 0 ? {} : { theme: { "icon-library": String(i) } },
}));

// ---------------------------------------------------------------- menus

/** How menus and lists are colored: as the page's popups, or as the other appearance's, solid or letting the page through. */
interface Menu extends Option {
  inverted?: boolean;
  translucent?: boolean;
}

const menus: Menu[] = [
  { id: "default", label: "Solid" },
  { id: "inverted", label: "Inverted", inverted: true },
  { id: "translucent", label: "Translucent", translucent: true },
  { id: "inverted-translucent", label: "Inverted translucent", inverted: true, translucent: true },
];

const menuAccents: Option[] = [
  { id: "default", label: "Subtle" },
  { id: "bold", label: "Bold" },
];

const DESTRUCTIVE = { light: "oklch(0.577 0.245 27.325)", dark: "oklch(0.704 0.191 22.216)" };

/** `look`'s value of the color `name` in `side`, the colors it refers to written out; the neutral base's where it sets none. */
function colorOf(look: CssVars, side: "light" | "dark", name: string, seen: string[] = []): string {
  const value = look[side]?.[name] ?? (name === "destructive" ? DESTRUCTIVE[side] : baseVars(bases[0])[side][name]);
  if (value === undefined || seen.includes(name)) throw new Error(`no color ${name} for a menu`);
  return value.replace(/var\(--([a-z0-9-]+)\)/g, (_, ref: string) => colorOf(look, side, ref, [...seen, name]));
}

/** The menus' tokens over `look`, which they take their colors from. */
function menuVars(look: CssVars, menu: Menu | undefined, bold: boolean): CssVars {
  const side = (here: "light" | "dark"): Vars => {
    const there = menu?.inverted ? (here === "light" ? "dark" : "light") : here;
    // A color of the menu's appearance: by its name where that is the page's, so that it follows the token.
    const color = (name: string) => (there === here ? `var(--${name})` : colorOf(look, there, name));
    const through = (name: string, percent: number) => `color-mix(in oklab, ${color(name)} ${percent}%, transparent)`;
    const vars: Vars = {};
    if (menu?.inverted) {
      Object.assign(vars, {
        menu: color("popover"),
        "menu-foreground": color("popover-foreground"),
        "menu-border": color("border"),
        "menu-muted-foreground": color("muted-foreground"),
        "menu-placeholder-foreground": color("muted-foreground"),
        "menu-separator": color("border"),
        "menu-item-focus": color("accent"),
        "menu-item-focus-foreground": color("accent-foreground"),
        "menu-item-description-focus-foreground": color("accent-foreground"),
        "menu-item-destructive-foreground": color("destructive"),
        "menu-item-destructive-focus": through("destructive", 20),
        // These take a menu's highlight for theirs, on the page.
        "tree-item-selected": "var(--accent)",
        "tree-item-selected-foreground": "var(--accent-foreground)",
        "tree-item-chevron-foreground": "var(--muted-foreground)",
        "time-field-segment-focus": "var(--accent)",
        "time-field-segment-focus-foreground": "var(--accent-foreground)",
      });
    }
    if (menu?.translucent) {
      Object.assign(vars, {
        menu: through("popover", 72),
        "menu-border": through("popover-foreground", 12),
        "menu-separator": through("popover-foreground", 10),
        "menu-item-focus": through("popover-foreground", 10),
        "menu-item-focus-foreground": color("popover-foreground"),
        "menu-item-description-focus-foreground": color("popover-foreground"),
      });
    }
    if (bold) {
      Object.assign(vars, {
        "menu-item-focus": color("primary"),
        "menu-item-focus-foreground": color("primary-foreground"),
        "menu-item-description-focus-foreground": color("primary-foreground"),
        "menu-shortcut-focus-foreground": color("primary-foreground"),
        "menu-item-check-focus-foreground": color("primary-foreground"),
      });
    }
    return vars;
  };
  return { theme: menu?.translucent ? { "menu-backdrop-blur": "24px" } : {}, light: side("light"), dark: side("dark") };
}

// ---------------------------------------------------------------- choices

/** Every choice, in the order the studio lists them. New options go at a list's end: a look's code holds positions. */
export const axes = {
  style: { label: "Style", options: styles as Option[] },
  base: { label: "Base Color", options: [{ id: "default", label: "As the style" }, ...bases] },
  accent: { label: "Theme", options: [{ id: "default", label: "As the base color" }, ...accents] },
  chart: { label: "Chart Color", options: [{ id: "default", label: "As the theme" }, ...accents] },
  heading: { label: "Heading", options: [{ id: "default", label: "As the font" }, ...fonts] },
  font: { label: "Font", options: fonts as Option[] },
  icon: { label: "Icon Library", options: icons as Option[] },
  radius: { label: "Radius", options: radii as Option[] },
  menu: { label: "Menu", options: menus as Option[] },
  menuAccent: { label: "Menu Accent", options: menuAccents },
};

export type Axis = keyof typeof axes;
export type Choices = Record<Axis, string>;
export const axisNames = Object.keys(axes) as Axis[];

export const plain: Choices = {
  style: "classic",
  base: "default",
  accent: "default",
  chart: "default",
  heading: "default",
  font: "system",
  icon: "lucide",
  radius: "default",
  menu: "default",
  menuAccent: "default",
};

/** The ready-made looks: each a style, a base and an accent made for one another. */
export interface Look extends Option {
  choices: Choices;
}

const look = (id: string, label: string, choices: Partial<Choices>): Look => ({ id, label, choices: { ...plain, ...choices } });

export const looks: Look[] = [
  look("neutral", "Neutral", { style: "shadcn", font: "geist" }),
  look("nsh", "NSH", { style: "nsh", font: "figtree" }),
  look("longbridge", "Longbridge", { style: "market", base: "ink", accent: "longbridge" }),
  look("violet", "Violet", { style: "console", base: "zinc", accent: "violet", font: "inter" }),
  look("blue", "Blue", { style: "showcase", base: "silver", accent: "blue" }),
  look("paper", "Paper", { style: "editorial", base: "parchment", accent: "inkblue", font: "serif" }),
  look("mono", "Mono", { style: "sharp", base: "zinc", font: "mono" }),
];

/** `files`' tokens in one, a later file's over an earlier one's. */
export function merge(files: (CssVars | null | undefined)[]): CssVars {
  const out: CssVars = {};
  for (const file of files) {
    for (const part of ["theme", "light", "dark"] as const) {
      const vars = file?.[part];
      if (vars && Object.keys(vars).length > 0) out[part] = { ...out[part], ...vars };
    }
  }
  return out;
}

/** The colors a base and an accent make together: a color theme of the registry. */
export function palette(base: string, accentId: string, chart = "default"): CssVars {
  const b = find(bases, base);
  const a = find(accents, accentId);
  const c = find(accents, chart === "default" ? accentId : chart);
  return merge([b && baseVars(b), a && accentVars(a), c && chartVars(c)]);
}

/** The token a chart of one series is drawn in. A ramp's first steps are too pale to stand alone, so it is one of its
 * strong steps; charts that follow the accent take the accent itself. */
export function seriesToken(chart: string): "primary" | "chart-1" | "chart-3" | "chart-4" {
  const c = find(accents, chart);
  if (!c) return "primary";
  if (c.charts) return "chart-1";
  return c.pale ? "chart-3" : "chart-4";
}

/** The theme `c` describes. */
export function compose(c: Choices): CssVars {
  const style = find(styles, c.style)?.file?.cssVars;
  const shape = merge(
    c.radius === DEFAULT.id ? [style] : [withoutCorners(style), find(radii, c.radius)?.vars],
  );
  const look = merge([
    shape,
    palette(c.base, c.accent, c.chart),
    find(icons, c.icon)?.vars,
    // The system's is what an app without a font has.
    c.font === plain.font ? null : fontVars("font-sans", c.font),
    fontVars("font-heading", c.heading),
  ]);
  return merge([look, menuVars(look, find(menus, c.menu), c.menuAccent === "bold")]);
}

/** The option `axis` comes to in `c`: what is chosen, or what the first option leaves it to. */
export function shownOption(axis: Axis, c: Choices): Option {
  const chosen = find(axes[axis].options, c[axis])!;
  if (chosen.id !== "default") return chosen;
  switch (axis) {
    case "base": {
      const style = find(styles, c.style)!;
      return style.file?.cssVars.light?.background ? { ...chosen, label: style.label } : { ...chosen, label: "Neutral" };
    }
    case "accent":
      return { ...chosen, label: shownOption("base", c).label };
    case "chart":
      return { ...chosen, label: shownOption("accent", c).label };
    case "heading":
      return { ...chosen, label: shownOption("font", c).label };
    case "radius":
      return { ...chosen, label: `${parseFloat(compose(c).theme?.radius ?? "10")} px` };
    default:
      return chosen;
  }
}

/** The densities, which go over any look. */
export const densities: { id: string; label: string; file: ThemeFile | null }[] = [
  { id: "default", label: "Default", file: null },
  { id: "compact", label: "Compact", file: compact as ThemeFile },
];

// ---------------------------------------------------------------- codes

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** What a code holds, lowest bits first, with the bits each has. A code is one number written in base 62, so what
 * is at its first option in the high bits costs no letters: the choices made most often come first. The order and the
 * widths are fixed; a new choice goes at the end, its default option first. 47 of a number's 53 safe bits are used. */
const fieldsOfCode: [Axis | "density", number][] = [
  ["style", 5],
  ["accent", 6],
  ["base", 5],
  ["font", 5],
  ["chart", 6],
  ["radius", 3],
  ["density", 2],
  ["icon", 3],
  ["heading", 5],
  ["menu", 3],
  ["menuAccent", 2],
];

const optionsOf = (name: Axis | "density"): { id: string }[] => (name === "density" ? densities : axes[name].options);

/** The look `c`, with a density, as a short code for an address: `b`, the format's version, then the number. */
export function encode(c: Choices, density = "default"): string {
  let n = 0;
  let unit = 1;
  for (const [name, bits] of fieldsOfCode) {
    n += Math.max(0, optionsOf(name).findIndex((o) => o.id === (name === "density" ? density : c[name]))) * unit;
    unit *= 2 ** bits;
  }
  let digits = "";
  do {
    digits = DIGITS[n % 62] + digits;
    n = Math.floor(n / 62);
  } while (n > 0);
  return `b${digits}`;
}

/** What `code` holds, or null when it is no code of this version, or names an option this one does not have. */
export function decode(code: string): { choices: Choices; density: string } | null {
  if (!/^b[0-9A-Za-z]{1,8}$/.test(code)) return null;
  let n = 0;
  for (const digit of code.slice(1)) n = n * 62 + DIGITS.indexOf(digit);
  const choices = { ...plain };
  let density = "default";
  for (const [name, bits] of fieldsOfCode) {
    const option = optionsOf(name)[n % 2 ** bits];
    if (!option) return null;
    if (name === "density") density = option.id;
    else choices[name] = option.id;
    n = Math.floor(n / 2 ** bits);
  }
  return n === 0 ? { choices, density } : null;
}

/** The theme file `code` describes, its density included, or null when it is no code. */
export function themeOf(code: string): CssVars | null {
  const look = decode(code);
  return look && merge([compose(look.choices), densities.find((d) => d.id === look.density)?.file?.cssVars]);
}

/** Another look at random: `random` gives a number from 0 to 1, `keep` names the choices that stay. Details stay at their first option more often than not. */
export function shuffle(now: Choices, keep: Axis[], random: () => number = Math.random): Choices {
  const pick = (list: Option[]) => list[Math.floor(random() * list.length)].id;
  const out = { ...now };
  for (const axis of axisNames) {
    if (keep.includes(axis)) continue;
    const { options } = axes[axis];
    if (axis === "style" || axis === "icon") out[axis] = pick(options);
    else if (axis === "base" || axis === "accent") out[axis] = pick(options.slice(1));
    else out[axis] = random() < 0.6 ? options[0].id : pick(options);
  }
  return out;
}

/** A font's family, for its name to show it; null for an option that is no font. */
export const familyOf = (id: string): string | null => find(fonts, id)?.family ?? null;

/** The colors that stand for an option: a base's grays, an accent's fill. */
export function swatch(axis: Axis, id: string, scheme: "light" | "dark"): string | null {
  if (axis === "base") {
    const b = find(bases, id);
    return b ? oklch(scheme === "dark" ? 0.6 : 0.62, b.chroma * 2, b.hue) : null;
  }
  if (axis === "accent" || axis === "chart") return find(accents, id)?.[scheme][0] ?? null;
  return null;
}
