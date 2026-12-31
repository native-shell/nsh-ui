// The gallery's theme: a color preset, a density preset and the edits made
// in Theme Studio and in the component pages' Tokens sections, merged
// into one theme file and applied with `setTheme`. It also resolves any
// token of the library as the library does, from `themes/default.json` (the
// registry's copy of every token with its derived default), so the gallery
// shows live values in both appearances.

import { batch, cleanup, colorScheme, computed, effect, reduceMotion, setColorScheme, setTheme, signal, untracked } from "nsh";
import defaults from "../themes/default.json";
import Figtree from "./fonts/Figtree-Variable.woff2";
import Geist from "./fonts/Geist-Variable.woff2";
import Inter from "./fonts/Inter-Variable.woff2";
import { type Axis, axes, type Choices, compose, decode, densities, encode, looks, merge as mergeVars, type ThemeFile, type Vars } from "./create";
import { colorIn, evaluate, themeBetween, TURN } from "./morph";
import { type Lab, parseColor, toHex } from "./ui/color";

export type { ThemeFile, Vars };
export type Scheme = "light" | "dark";

export interface Preset {
  id: string;
  label: string;
  file: ThemeFile | null;
}

/** The ready-made looks (`create.ts`), each as a theme file. */
export const colorPresets: Preset[] = looks.map((l) => ({
  id: l.id,
  label: l.label,
  file: { cssVars: compose(l.choices) },
}));

export const densityPresets: Preset[] = densities;

export type Appearance = "light" | "dark" | "system";

export const appearance = signal<Appearance>("system");
export const colorPreset = signal("neutral");
export const densityPreset = signal("default");

/** The theme studio's choices that differ from the preset's own. */
export const changedChoices = signal<Partial<Choices>>({});

/** Every choice of the look shown: the preset's, then those changed. */
export const choices = computed<Choices>(() => ({
  ...(looks.find((l) => l.id === colorPreset()) ?? looks[0]).choices,
  ...changedChoices(),
}));

/** Shows preset `id` as it was made. */
export function choosePreset(id: string) {
  batch(() => {
    colorPreset.set(id);
    changedChoices.set({});
  });
}

/** Shows exactly `next`: the preset it is, or else the changes that make it from the preset shown. */
export function setChoices(next: Choices) {
  const code = encode(next);
  const made = looks.find((l) => encode(l.choices) === code);
  if (made) return choosePreset(made.id);
  const own = (looks.find((l) => l.id === colorPreset()) ?? looks[0]).choices;
  changedChoices.set(Object.fromEntries(Object.entries(next).filter(([axis, id]) => own[axis as Axis] !== id)));
}

export const setChoice = (axis: Axis, id: string) => setChoices({ ...choices(), [axis]: id });

/** Whether the look is one of the studio's own, no preset. */
export const isCustom = () => Object.keys(changedChoices()).length > 0;

/** The look's code, with the density, for an address. The edits are not in it. */
export const lookCode = () => encode(choices(), densityPreset());

/** Shows the look an address names; false when it names none. */
export function openLook(code: string): boolean {
  const next = decode(code);
  if (next) {
    batch(() => {
      setChoices(next.choices);
      densityPreset.set(next.density);
    });
  }
  return next !== null;
}

/** What of `value` are choices this gallery has (it may come from another release's page). */
export function knownChoices(value: unknown): Partial<Choices> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value).filter(([axis, id]) => axes[axis as Axis]?.options.some((o) => o.id === id)),
  );
}

/** What the user changed, over the presets: seeds, colors, component tokens. */
export const edits = signal<Required<ThemeFile["cssVars"]>>({ theme: {}, light: {}, dark: {} });

/**
 * The appearance the visitor chose in the header. On the website a script of
 * the page's (`website/src/lib/gallery-sweep.ts`) plays the change as a sweep
 * of the page: it runs `change` when its picture covers it. Elsewhere, and on
 * native platforms, the appearance changes at once.
 */
export function chooseAppearance(value: Appearance) {
  // The web runtime runs the app in a hidden frame of the page: the script's function is on the page's window.
  interface Page {
    sweepAppearance?: (value: Appearance, change: () => void) => void;
  }
  const web = globalThis as Page & { parent?: Page };
  const sweepAppearance = web.sweepAppearance ?? web.parent?.sweepAppearance;
  const change = () => appearance.set(value);
  if (sweepAppearance) sweepAppearance(value, change);
  else change();
}

/** The appearance shown. */
export const scheme = (): Scheme => colorScheme();

// ---------------------------------------------------------------- the file

const merge = (files: (ThemeFile | null | undefined)[]): ThemeFile => ({ cssVars: mergeVars(files.map((f) => f?.cssVars)) });

const find = (presets: Preset[], id: string) => presets.find((p) => p.id === id)?.file ?? null;

/** The theme shown: the presets, then the edits. */
export const currentTheme = computed(() =>
  merge([
    isCustom() ? { cssVars: compose(choices()) } : find(colorPresets, colorPreset()),
    find(densityPresets, densityPreset()),
    { cssVars: edits() },
  ]),
);

/** The theme shown as a file an app's `nsh.json` can name. */
export const themeJson = computed(() => JSON.stringify({ name: "my-theme", ...currentTheme() }, null, 2));

/** The faces the gallery ships, by the name a theme says them with: NSH names the gallery's own files otherwise. */
const shipped: Record<string, string> = { Figtree, Geist, Inter };

/** `theme` with a face the gallery ships by its file's name; an exported theme says `Figtree`. */
function withFonts(theme: ThemeFile): ThemeFile {
  const vars = { ...theme.cssVars.theme };
  for (const name of ["font-sans", "font-heading"]) {
    const face = vars[name]?.split(",")[0] ?? "";
    if (shipped[face]) vars[name] = vars[name].replace(face, shipped[face]);
  }
  return { ...theme, cssVars: { ...theme.cssVars, theme: vars } };
}

/** The theme on screen: on the way to `currentTheme` while a morph runs. */
export const onScreen = signal<ThemeFile>({ cssVars: {} });
/** Whether a morph runs: what a transition of the app's own would only make late. */
export const turning = signal(false);
/** How a morph goes: how long it takes, in milliseconds, and how far it is at each point of that time, both 0 to 1. */
export interface Pace {
  ms: number;
  ease: (t: number) => number;
}
/** After a press: fast at first, so that a change that takes over from another shows at once. */
const PRESSED: Pace = { ms: TURN, ease: (t) => 1 - (1 - t) ** 3 };
/** By itself, to be watched: as the website's backdrop takes its colors (`website/src/lib/backdrop.ts`), which turns with it. */
export const WATCHED: Pace = { ms: 500, ease: (t) => t * t * (3 - 2 * t) };

/** How the next change of the theme goes, when it is a morph's. */
let morphNext: Pace | null = null;
let frame: number | undefined;

/** The color `name` on screen, in the shown appearance. */
export const screenColor = (name: string, s: Scheme = scheme()): Lab | null => colorIn(onScreen(), s, name);

/** Colors the page shown draws with in place of the theme's (`ui/chart-scope.tsx`): on screen alone, never part of the look. */
export const pageColors = signal<ThemeFile["cssVars"]>({});

function show(theme: ThemeFile) {
  onScreen.set(theme);
  const drawn = Object.keys(untracked(pageColors)).length === 0 ? theme : merge([theme, { cssVars: untracked(pageColors) }]);
  setTheme(Object.keys(drawn.cssVars).length === 0 ? null : withFonts(drawn));
}

/** How many of the demos that turn (the theme studio's preview, the home page's hero) are on screen. */
let previews = 0;
/** Called by such a demo as it is made: while it is there, a change of look turns. */
export function turnHere() {
  previews++;
  cleanup(() => previews--);
}

const canTurn = () => previews > 0 && !reduceMotion();

/** Runs `change`, which picks another look or density: beside a demo that turns, the theme on screen turns into it; elsewhere, and with reduced motion, it changes at once. */
export function turn(change: () => void, pace = PRESSED) {
  const before = lookCode();
  // Before the change: the effect that follows the theme may run within it.
  morphNext = canTurn() ? pace : null;
  change();
  if (lookCode() === before) morphNext = null;
}

/** The theme with preset `id` in place of the look shown. */
export const themeWith = (id: string): ThemeFile => merge([find(colorPresets, id), find(densityPresets, densityPreset()), { cssVars: edits() }]);

/** Whether a token is a corner's. */
export const isCorner = (name: string) => name.endsWith("radius");

/** Turns only the measures that `ahead` picks into preset `id`'s, ahead of the preset itself: choose it then, or `settle`. */
export function turnAhead(id: string, ahead: (name: string) => boolean, pace: Pace) {
  const part = (theme: ThemeFile, picked: boolean) =>
    Object.fromEntries(Object.entries(theme.cssVars.theme ?? {}).filter(([name]) => ahead(name) === picked));
  const now = currentTheme();
  morph({ cssVars: { ...now.cssVars, theme: { ...part(now, false), ...part(themeWith(id), true) } } }, pace);
}

/** Puts the look chosen back on screen, where a part of the next was turned ahead of it. */
export function settle() {
  const theme = currentTheme();
  if (onScreen() === theme) return;
  if (canTurn()) return morph(theme, PRESSED);
  stop();
  show(theme);
}

function stop() {
  cancelAnimationFrame(frame);
  frame = undefined;
  turning.set(false);
}

/** Turns the theme on screen into `to`. */
function morph(to: ThemeFile, pace: Pace) {
  stop();
  const at = themeBetween(onScreen(), to);
  let start: number | undefined;
  const step = (time: number) => {
    start ??= time;
    const t = (time - start) / pace.ms;
    if (t >= 1) {
      show(to);
      return stop();
    }
    show(at(pace.ease(t)));
    frame = requestAnimationFrame(step);
  };
  turning.set(true);
  frame = requestAnimationFrame(step);
}

/** Keeps the app's theme and color scheme on the gallery's choices. */
export function followTheme() {
  effect(() => {
    const theme = currentTheme();
    pageColors();
    const pace = morphNext;
    morphNext = null;
    // Any change ends the morph that runs: the next starts from where it was, everything else shows at once.
    untracked(() => {
      if (pace) return morph(theme, pace);
      stop();
      show(theme);
    });
  });
  effect(() => setColorScheme(appearance()));
}

// ---------------------------------------------------------------- edits

export type Section = "theme" | Scheme;

/** Sets token `name` in `section` (`null` takes the edit back). */
export function setToken(section: Section, name: string, value: string | null) {
  const next = { ...edits(), [section]: { ...edits()[section] } };
  if (value === null) delete next[section][name];
  else next[section][name] = value;
  edits.set(next);
}

/** The section a token's value lives in: colors per appearance. */
export const sectionOf = (name: string): Section => (kindOf(name) === "color" ? scheme() : "theme");

export const isEdited = (name: string) => {
  const e = edits();
  return name in e.theme || name in e.light || name in e.dark;
};

export function resetToken(name: string) {
  const e = edits();
  const drop = (v: Vars) => Object.fromEntries(Object.entries(v).filter(([k]) => k !== name));
  edits.set({ theme: drop(e.theme), light: drop(e.light), dark: drop(e.dark) });
}

export function resetTokens(names: string[]) {
  const e = edits();
  const drop = (v: Vars) => Object.fromEntries(Object.entries(v).filter(([k]) => !names.includes(k)));
  edits.set({ theme: drop(e.theme), light: drop(e.light), dark: drop(e.dark) });
}

export function resetAll() {
  edits.set({ theme: {}, light: {}, dark: {} });
}

export const editCount = () => {
  const e = edits();
  return new Set([...Object.keys(e.theme), ...Object.keys(e.light), ...Object.keys(e.dark)]).size;
};

// ---------------------------------------------------------------- seeds

export interface Seed {
  name: string;
  label: string;
  min: number;
  max: number;
  step: number;
}

export const seeds: Seed[] = [
  { name: "radius", label: "Radius", min: 0, max: 20, step: 1 },
  { name: "spacing", label: "Spacing", min: 3, max: 5, step: 0.5 },
  { name: "control-height", label: "Control height", min: 24, max: 40, step: 2 },
  { name: "text-control", label: "Font size", min: 12, max: 16, step: 1 },
];

/** The text tiers, each with its line height (`<tier>--line-height`), as Theme Studio edits them. */
export const textTiers = ["text-2xs", "text-xs", "text-sm", "text-base", "text-lg", "text-xl", "text-2xl", "text-3xl", "text-body", "text-article"];

/** The font families a theme names; unset, the system's, and titles' the text's. */
export const fontTokens = ["font-heading", "font-sans", "font-mono"];

/**
 * The semantic numbers and lengths no seed slider moves and no component page lists: motion,
 * lines and focus, states, weights, touch sizes.
 */
export const foundationTokens = [
  "duration",
  "duration-fast",
  "duration-slow",
  "icon-stroke-width",
  "border-width",
  "ring-width",
  "ring-opacity",
  "opacity-disabled",
  "scale-active",
  "scale-active-sm",
  "font-weight-medium",
  "font-weight-semibold",
  "control-height-touch",
  "touch-target",
];

/** A host's conventions: what a host turns on or off, or picks, once for its apps (tokens.md, "Host conventions"). */
export interface HostToken {
  name: string;
  /** What 1 (or each value from 0) means; a switch has two values, 1 on. */
  values: string[];
}

export const hostTokens: HostToken[] = [
  { name: "icon-library", values: ["Lucide", "Tabler", "Phosphor", "Remix"] },
  { name: "menu-item-icon-visible", values: ["Off", "On"] },
  { name: "menu-group-separator-visible", values: ["Off", "On"] },
  { name: "menu-shortcut-visible", values: ["Off", "On"] },
  { name: "link-cursor", values: ["Arrow", "Hand"] },
  { name: "link-hover-underline", values: ["Off", "On"] },
  { name: "button-link-padding-visible", values: ["Off", "On"] },
  { name: "accordion-trigger-hover-underline", values: ["Off", "On"] },
  { name: "dialog-close-button-visible", values: ["Off", "On"] },
  { name: "dialog-close-tooltip-visible", values: ["Off", "On"] },
  { name: "sheet-close-button-visible", values: ["Off", "On"] },
  { name: "sheet-close-tooltip-visible", values: ["Off", "On"] },
  { name: "dialog-header-align", values: ["Auto", "Start", "Center"] },
  { name: "dialog-footer-layout", values: ["Auto", "Row", "Fill", "Column"] },
  { name: "dialog-footer-order", values: ["As written", "Reversed"] },
  { name: "dialog-presentation", values: ["Center", "Sheet", "Auto"] },
  { name: "sheet-footer-layout", values: ["Auto", "Row", "Fill", "Column"] },
  { name: "toast-placement", values: ["TL", "TC", "TR", "BL", "BC", "BR"] },
  { name: "toast-close-button-visible", values: ["Off", "On", "Hover"] },
  { name: "toast-motion", values: ["Slide", "Drop"] },
  { name: "menu-item-icon-side", values: ["Start", "End"] },
  { name: "menu-item-check-side", values: ["End", "Start"] },
  { name: "menu-presentation", values: ["Auto", "Popover", "Sheet"] },
  { name: "menu-list-presentation", values: ["Auto", "Popover", "Sheet"] },
  { name: "select-cover", values: ["Auto", "Over", "Below"] },
  { name: "select-trigger-icon", values: ["Down", "Up-down"] },
  { name: "date-picker-icon-side", values: ["Start", "End"] },
  { name: "number-input-controls", values: ["Ends", "Right"] },
  { name: "accordion-trigger-icon-side", values: ["End", "Start"] },
  { name: "table-row-stripe-visible", values: ["Off", "On"] },
  { name: "input-clear-button-visible", values: ["Off", "On"] },
  { name: "menu-sheet-header-visible", values: ["Off", "On"] },
  { name: "menu-sheet-close-button-visible", values: ["Off", "On"] },
  { name: "menu-sheet-grabber-visible", values: ["Off", "On"] },
  { name: "tabs-list-fill", values: ["Off", "On"] },
  { name: "sheet-safe-area-overlap", values: ["Off", "On"] },
  { name: "tabs-list-overflow", values: ["Visible", "Menu", "Scroll"] },
  { name: "radio-group-item-indicator", values: ["Circle", "Check"] },
];

export const setSeed = (name: string, value: number) => setToken("theme", name, `${value}px`);

// ---------------------------------------------------------------- resolving

const resolved = computed(() => merge([defaults as ThemeFile, currentTheme()]).cssVars);

/** A token's value as written, in `s` (colors) or the theme section. */
export function raw(name: string, s: Scheme = scheme()): string | undefined {
  const vars = resolved();
  return vars[s]?.[name] ?? vars.theme?.[name];
}

/** A token's default as the library derives it (before presets and edits). */
export function derived(name: string, s: Scheme = scheme()): string | undefined {
  const vars = (defaults as ThemeFile).cssVars;
  return vars[s]?.[name] ?? vars.theme?.[name];
}

/** `value` with every `var(--x)` replaced by x's value, recursively. */
function substitute(value: string, s: Scheme, depth = 0): string {
  if (depth > 12) return value;
  return value.replace(/var\(--([a-z0-9-]+)\)/g, (_, name: string) => {
    const v = raw(name, s);
    return v === undefined ? "transparent" : substitute(v, s, depth + 1);
  });
}

/** A color token in `s`, read. */
export function colorOf(name: string, s: Scheme = scheme()): Lab | null {
  const v = raw(name, s);
  return v === undefined ? null : parseColor(substitute(v, s));
}

/** A color token in `s` as a style value (`#rrggbbaa`). */
export function cssColor(name: string, s: Scheme = scheme()): string {
  const c = colorOf(name, s);
  return c ? toHex(c) : "transparent";
}

/** A length or number token, evaluated (`rem` as 16, `px` as points). */
export function numberOf(name: string, s: Scheme = scheme()): number {
  const v = raw(name, s);
  return v === undefined ? NaN : evaluate(substitute(v, s));
}

/**
 * The length tokens that follow `seeds` (`{ radius: "16px" }`), evaluated
 * with them over the current theme. A `ThemeScope` that sets a seed must set
 * these too: the app's theme gives each of them a value of its own, made from
 * its own seed, and that wins over the scope's seed.
 */
export function followers(seeds: Vars): Vars {
  const vars = resolved().theme ?? {};
  const s = scheme();
  const names = Object.keys(seeds);
  const refs = (v: string) => [...v.matchAll(/var\(--([a-z0-9-]+)\)/g)].map((m) => m[1]);
  const known = new Map<string, boolean>();
  const follows = (name: string, depth = 0): boolean => {
    if (names.includes(name)) return true;
    if (known.has(name)) return known.get(name)!;
    const v = vars[name];
    const r = v !== undefined && depth < 12 && refs(v).some((n) => follows(n, depth + 1));
    known.set(name, r);
    return r;
  };
  const uses = (v: string) => refs(v).some((n) => follows(n));
  const sub = (v: string, depth = 0): string =>
    depth > 12
      ? v
      : v.replace(/var\(--([a-z0-9-]+)\)/g, (_, n: string) => {
          const x = seeds[n] ?? raw(n, s);
          return x === undefined ? "0" : sub(x, depth + 1);
        });
  const out: Vars = {};
  for (const [name, v] of Object.entries(vars)) {
    if (names.includes(name) || kindOf(name) !== "length" || !uses(v)) continue;
    const expr = sub(v);
    // `max()` and the like are left to the library.
    if (/[a-z]\(/.test(expr.replace(/calc\(/g, "("))) continue;
    const n = evaluate(expr);
    if (Number.isFinite(n)) out[name] = `${Number(n.toFixed(3))}px`;
  }
  return out;
}

/** The lengths the presets differ in beside their corners and shadows: paddings, gaps, control heights, type sizes. */
const measures = [...new Set(looks.flatMap((l) => Object.keys(compose(l.choices).theme ?? {})))].filter(
  (name) => kindOf(name) === "length" && !name.endsWith("radius"),
);

/**
 * `measures` at the library's own values, with the density and the visitor's edits: the home page's demos wear every
 * preset at one size, in its colors, corners and type, so that the page stands still while the hero moves through them.
 */
export const evenMeasures = computed<Vars>(() => {
  const vars = merge([defaults as ThemeFile, find(densityPresets, densityPreset()), { cssVars: { theme: edits().theme } }]).cssVars.theme ?? {};
  const sub = (v: string, depth = 0): string =>
    depth > 12 ? v : v.replace(/var\(--([a-z0-9-]+)\)/g, (_, n: string) => sub(vars[n] ?? "0", depth + 1));
  return Object.fromEntries(measures.map((name) => [name, `${Number(evaluate(sub(vars[name] ?? "0")).toFixed(3))}px`]));
});

/**
 * The even measures and what follows them (the corners stay the preset's), then `seeds` and what follows those: a
 * demo's `ThemeScope`. `own`: the measures that stay the preset's too.
 */
export const evenTokens = (seeds: Vars = {}, own: string[] = []): Vars => ({
  ...Object.fromEntries(Object.entries({ ...followers(evenMeasures()), ...evenMeasures() }).filter(([name]) => !isCorner(name) && !own.includes(name))),
  ...followers(seeds),
  ...seeds,
});

export type TokenKind = "color" | "length" | "ms" | "tier" | "number" | "font";

/** What a token holds, from its section and its name. */
export function kindOf(name: string): TokenKind {
  const vars = (defaults as ThemeFile).cssVars;
  if (vars.light?.[name] !== undefined) return "color";
  if (/^font-(sans|mono)$/.test(name)) return "font";
  if (/duration|delay/.test(name)) return "ms";
  if (/-shadow$/.test(name)) return "tier";
  if (/opacity|animate|weight|scale/.test(name)) return "number";
  return "length";
}

/** A token's value for reading: `10`, `150 ms`, `sm`. */
export function formatValue(name: string, s: Scheme = scheme()): string {
  const kind = kindOf(name);
  if (kind === "color") return colorOf(name, s) ? toHex(colorOf(name, s)!) : "—";
  if (kind === "font") return raw(name, s) ?? "System";
  const n = numberOf(name, s);
  const r = String(Number(n.toFixed(2)));
  // Durations read in whole milliseconds (`duration × 4 / 3` of another seed is not).
  if (kind === "ms") return `${Math.round(n)} ms`;
  if (kind === "tier") return ["none", "xs", "sm", "md", "lg"][Math.round(n)] ?? r;
  return r;
}

/** A derived default as tokens.md writes it: `primary`, `button-default × 90%`, `radius − 2`. */
export function formatDerived(value: string | undefined): string {
  if (value === undefined) return "—";
  const v = value.trim();
  const mix = /^color-mix\(in oklab, var\(--([a-z0-9-]+)\) ([\d.]+)%, transparent\)$/.exec(v);
  if (mix) return `${mix[1]} × ${mix[2]}%`;
  const ref = /^var\(--([a-z0-9-]+)\)$/.exec(v);
  if (ref) return ref[1];
  const calc = /^calc\((.*)\)$/.exec(v);
  if (calc) {
    return calc[1]
      .replace(/var\(--([a-z0-9-]+)\)/g, "$1")
      .replace(/(\d)px/g, "$1")
      .replace(/ - /g, " − ")
      .replace(/ \* /g, " × ");
  }
  return v.replace(/(\d)px$/, "$1");
}

/** The primary color a color preset shows in the shown appearance, for its dot. */
export function presetPrimary(id: string): string {
  const file = id === colorPreset() && isCustom() ? currentTheme() : colorPresets.find((p) => p.id === id)?.file;
  const s = scheme();
  const value = file?.cssVars[s]?.primary ?? derived("primary", s);
  const color = value ? parseColor(value) : null;
  return color ? toHex(color) : cssColor("primary", s);
}

/** What a tile of `file` draws, in the shown appearance: its colors as style values, its corners at the tile's scale. */
function tile(file: ThemeFile | null | undefined) {
  const s = scheme();
  const { cssVars } = merge([defaults as ThemeFile, file && withFonts(file)]);
  const value = (name: string, depth = 0): string =>
    (cssVars[s]?.[name] ?? cssVars.theme?.[name] ?? "").replace(/var\(--([a-z0-9-]+)\)/g, (_, n: string) =>
      depth > 12 ? "0" : value(n, depth + 1),
    );
  const color = (name: string) => {
    const c = parseColor(value(name));
    return c ? toHex(c) : "transparent";
  };
  return {
    background: color("background"),
    foreground: color("card-foreground"),
    card: color("card"),
    cardBorder: color("card-border"),
    cardRadius: Math.min(16, evaluate(value("card-radius")) * 0.6),
    shadow: evaluate(value("card-shadow")) > 0,
    primary: color("primary"),
    buttonRadius: Math.min(6.5, evaluate(value("button-radius")) * 0.5),
    font: file?.cssVars.theme?.["font-sans"] ? cssVars.theme?.["font-sans"] : undefined,
  };
}

export const presetTile = (id: string) => tile(colorPresets.find((p) => p.id === id)?.file);

/** The tile of the look shown, one of the visitor's own. */
export const customTile = () => tile(currentTheme());

// ---------------------------------------------------------------- the registry

/** Semantic colors, grouped as the Colors page and the editor show them. */
export const colorGroups: { title: string; pairs: [string, string | null][] }[] = [
  { title: "Base", pairs: [["background", "foreground"]] },
  { title: "Surfaces", pairs: [["card", "card-foreground"], ["popover", "popover-foreground"]] },
  {
    title: "Roles",
    pairs: [
      ["primary", "primary-foreground"],
      ["secondary", "secondary-foreground"],
      ["muted", "muted-foreground"],
      ["accent", "accent-foreground"],
      ["destructive", "destructive-foreground"],
    ],
  },
  {
    title: "Status",
    pairs: [
      ["success", "success-foreground"],
      ["warning", "warning-foreground"],
      ["info", "info-foreground"],
    ],
  },
  {
    title: "Lines and focus",
    pairs: [
      ["border", null],
      ["input", null],
      ["ring", null],
      ["ring-invalid", null],
    ],
  },
  {
    title: "Charts",
    pairs: [
      ["chart-1", null],
      ["chart-2", null],
      ["chart-3", null],
      ["chart-4", null],
      ["chart-5", null],
    ],
  },
  {
    title: "Sidebar",
    pairs: [
      ["sidebar", "sidebar-foreground"],
      ["sidebar-primary", "sidebar-primary-foreground"],
      ["sidebar-accent", "sidebar-accent-foreground"],
      ["sidebar-border", null],
      ["sidebar-ring", null],
    ],
  },
  { title: "Overlays", pairs: [["overlay", null], ["shadow", null]] },
];

export const semanticColors = colorGroups.flatMap((g) => g.pairs.flatMap(([a, b]) => (b ? [a, b] : [a])));

const allTokens = [
  ...Object.keys((defaults as ThemeFile).cssVars.theme ?? {}),
  ...Object.keys((defaults as ThemeFile).cssVars.light ?? {}),
].filter((n, i, list) => list.indexOf(n) === i);

/** The tokens of one kind of component: `button-*`, `checkbox` and `checkbox-*`. */
export function componentTokens(prefix: string): string[] {
  return allTokens.filter(
    (n) => (n === prefix || n.startsWith(`${prefix}-`)) && !semanticColors.includes(n) && n !== "input",
  );
}
