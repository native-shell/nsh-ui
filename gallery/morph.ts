// The way from one theme to another, for the theme studio and the home page's
// demos (`turn` in `theme.ts`): colors mix in Oklab and lengths by their
// amounts. What has no middle (a font, a weight, a host's convention) is the
// next theme's from the start.

import defaults from "../themes/default.json";
import { type ThemeFile, type Vars } from "./create";
import { type Lab, parseColor, toOklch } from "./ui/color";

/** How long a theme takes to turn into the next, in milliseconds. */
export const TURN = 300;

/** Evaluates `calc()` arithmetic of `px`, `rem` and plain numbers, `max()` and `min()` in it. */
export function evaluate(expr: string): number {
  const tokens = expr.replace(/calc\(/g, "(").match(/[\d.]+(px|rem|ms|%)?|(max|min)\(|[-+*/(),]/g) ?? [];
  let i = 0;
  const atom = (): number => {
    const t = tokens[i++];
    if (t === "(") {
      const v = sum();
      i++;
      return v;
    }
    if (t === "max(" || t === "min(") {
      const list = [sum()];
      while (tokens[i++] === ",") list.push(sum());
      return t === "max(" ? Math.max(...list) : Math.min(...list);
    }
    if (t === "-") return -atom();
    const n = parseFloat(t);
    return t.endsWith("rem") ? n * 16 : n;
  };
  const product = (): number => {
    let v = atom();
    while (tokens[i] === "*" || tokens[i] === "/") v = tokens[i++] === "*" ? v * atom() : v / atom();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (tokens[i] === "+" || tokens[i] === "-") v = tokens[i++] === "+" ? v + product() : v - product();
    return v;
  };
  return sum();
}

type Part = "theme" | "light" | "dark";
const parts: Part[] = ["theme", "light", "dark"];

/** A corner of a control that is round whatever its height, in points: `9999px` would stay round until the last frames. */
const ROUND = 18;

/** No transitions of the components' own on the way: each frame would start them again, and they would only follow at the end. */
const STILL: Vars = { duration: "0", "duration-fast": "0", "duration-slow": "0" };

const mixLab = (a: Lab, b: Lab, k: number): Lab => {
  const alpha = a.alpha + (b.alpha - a.alpha) * k;
  const of = (key: "l" | "a" | "b") => (alpha === 0 ? 0 : (a[key] * a.alpha * (1 - k) + b[key] * b.alpha * k) / alpha);
  return { l: of("l"), a: of("a"), b: of("b"), alpha };
};

const isLength = (v: string) => /\d(px|rem)\b/.test(v) && !/[a-z]\(/.test(v.replace(/(calc|max|min)\(/g, "("));

/** The length `value` of token `name`, in points. */
const amount = (name: string, value: string) => (name.endsWith("radius") && evaluate(value) > 100 ? ROUND : evaluate(value));

/** Token `name` on its way from `from` to `to` (both with no `var()` left), at `k` of it. */
function between(part: Part, name: string, from: string, to: string): (k: number) => string {
  const next = () => to;
  if (from === to) return next;
  if (part !== "theme") {
    const a = parseColor(from);
    const b = parseColor(to);
    return a && b ? (k) => toOklch(mixLab(a, b, k)) : next;
  }
  const tier = name.endsWith("-shadow");
  if (!tier && !(isLength(from) && isLength(to))) return next;
  const [a, b] = [amount(name, from), amount(name, to)];
  if (!Number.isFinite(a) || !Number.isFinite(b)) return next;
  const at = (k: number) => a + (b - a) * k;
  return tier ? (k) => String(Math.round(at(k))) : (k) => `${Number(at(k).toFixed(2))}px`;
}

/** Token `name` of `theme`, or the library's own, with every `var()` in it read. */
function read(theme: ThemeFile, part: Part, name: string, depth = 0): string | undefined {
  const [own, base] = [theme.cssVars, (defaults as ThemeFile).cssVars];
  const value = own[part]?.[name] ?? own.theme?.[name] ?? base[part]?.[name] ?? base.theme?.[name];
  return value?.replace(/var\(--([a-z0-9-]+)\)/g, (whole, n: string) => (depth > 12 ? whole : (read(theme, part, n, depth + 1) ?? whole)));
}

/** The length `name` in `theme`, in points; a capsule's radius as large as it is on the way to another. */
export function lengthIn(theme: ThemeFile, name: string): number {
  return amount(name, read(theme, "theme", name) ?? "0");
}

/** The color `name` in `theme`, in `scheme`. */
export const colorIn = (theme: ThemeFile, scheme: "light" | "dark", name: string): Lab | null => parseColor(read(theme, scheme, name) ?? "");

/**
 * The themes between `from` and `to`, by how far it is from 0 to 1. Each names what either of them names; the rest
 * derives from that in the library, so it moves along. The components' own transitions are off in them: end on `to`
 * itself.
 */
export function themeBetween(from: ThemeFile, to: ThemeFile): (k: number) => ThemeFile {
  const ways = parts.map((part) => {
    const names = new Set([...Object.keys(from.cssVars[part] ?? {}), ...Object.keys(to.cssVars[part] ?? {})]);
    return [...names].flatMap((name) => {
      const [x, y] = [read(from, part, name), read(to, part, name)];
      // A token without a default (`font-sans`) is left out where the next theme leaves it out.
      if (y === undefined) return [];
      return [[name, x === undefined ? () => y : between(part, name, x, y)] as const];
    });
  });
  return (k) => {
    const cssVars: ThemeFile["cssVars"] = {};
    parts.forEach((part, i) => {
      if (ways[i].length > 0) cssVars[part] = Object.fromEntries(ways[i].map(([name, at]) => [name, at(k)]));
    });
    cssVars.theme = { ...cssVars.theme, ...STILL };
    return { cssVars };
  };
}

const defaultVars: Vars = (defaults as ThemeFile).cssVars.theme ?? {};
const isRadius = (name: string) => name.endsWith("radius") || name.startsWith("radius-");
/** Whether the library makes the corner `name` from `radius`, unless a theme gives it a value. */
const followsRadius = (name: string): boolean =>
  name === "radius" || [...(defaultVars[name] ?? "").matchAll(/var\(--([a-z0-9-]+)\)/g)].some(([, ref]) => isRadius(ref) && followsRadius(ref));

/**
 * The corners of `theme` made from `radius` (in points) in place of its own values, for a `ThemeScope`: a style gives
 * its card, buttons and fields corners of their own, which win over the scope's `radius`. `bound` keeps the theme's own
 * where they are sharper (`Math.min`) or rounder (`Math.max`) already. What never follows `radius` (a switch) stays.
 */
export function cornersFrom(theme: ThemeFile, radius: number, bound: (own: number, made: number) => number): Vars {
  const own: Vars = { ...defaultVars, ...theme.cssVars.theme };
  const names = Object.keys(defaultVars).filter((name) => isRadius(name) && followsRadius(name));
  const made: Vars = { ...own, ...Object.fromEntries(names.map((name) => [name, defaultVars[name]])), radius: `${radius}px` };
  const length = (vars: Vars, name: string) => {
    const written = (value: string): string => value.replace(/var\(--([a-z0-9-]+)\)/g, (_, ref: string) => `(${written(vars[ref] ?? "0px")})`);
    return Math.max(0, evaluate(written(vars[name])));
  };
  return Object.fromEntries(names.map((name) => [name, `${Number(bound(length(own, name), length(made, name)).toFixed(2))}px`]));
}
