// The colors of code in a theme, as plain math (no NSH): the examples' code
// (`layout.tsx`'s `Demo`) stands right under the components it draws, so it
// wears their theme, a preset's or the visitor's own.

import type { Kind } from "./code-tokens";
import { type Lab, toHex } from "./color";

export type CodeColors = Record<Kind | "bg" | "fg" | "faint", string>;

/** What a palette is made from: the theme's own tokens, read. */
export interface CodeSeeds {
  primary: Lab;
  background: Lab;
  foreground: Lab;
  muted: Lab;
}

/** Hues in degrees: the strings' and the numbers', and the keywords' in a theme whose primary has none. */
const GREEN = 148;
const AMBER = 52;
const BLUE = 262;

const lch = (l: number, c: number, h: number): Lab => ({
  l,
  a: c * Math.cos((h * Math.PI) / 180),
  b: c * Math.sin((h * Math.PI) / 180),
  alpha: 1,
});

const mix = (x: Lab, y: Lab, t: number): Lab => ({
  l: x.l + (y.l - x.l) * t,
  a: x.a + (y.a - x.a) * t,
  b: x.b + (y.b - x.b) * t,
  alpha: 1,
});

/** How far apart two hues are, 0 to 180. */
const apart = (x: number, y: number) => Math.abs(((x - y + 540) % 360) - 180);

/** WCAG's relative luminance of `#rrggbb`. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(x: string, y: string): number {
  const [a, b] = [luminance(x), luminance(y)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** `color`, taken away from `bg` in lightness until it reads on it at `ratio` to 1. */
function readable(color: Lab, bg: string, ratio: number, dark: boolean): string {
  let c = color;
  while (contrast(toHex(c), bg) < ratio && c.l > 0 && c.l < 1) c = { ...c, l: c.l + (dark ? 0.01 : -0.01) };
  return toHex(c);
}

/**
 * The palette: keywords in the primary's hue, tags in the hue beside it, strings green (amber where the
 * primary is itself near green), and numbers the other of the two. Only the primary's hue is taken, never its lightness: every hue
 * has the same weight on the page, whatever the preset, and reads at 4.5 to 1. What is no literal and no name of
 * the language stays in the theme's ink, so a line has a few colored words and not a rainbow.
 */
export function codePalette(seeds: CodeSeeds, scheme: "light" | "dark"): CodeColors {
  const dark = scheme === "dark";
  const { primary, foreground } = seeds;
  const ground = mix(seeds.background, seeds.muted, dark ? 0.35 : 0.6);
  const bg = toHex(ground);
  // A gray primary (Neutral, Mono) names no hue.
  const hue = Math.hypot(primary.a, primary.b) < 0.04 ? BLUE : ((Math.atan2(primary.b, primary.a) * 180) / Math.PI + 360) % 360;
  const tag = (hue + 45) % 360;
  const far = (h: number) => Math.min(apart(h, hue), apart(h, tag));
  const [string, number] = far(GREEN) >= 60 ? [GREEN, AMBER] : [AMBER, GREEN];
  const accent = (h: number) => readable(lch(dark ? 0.8 : 0.56, dark ? 0.12 : 0.18, h), bg, 4.5, dark);
  const ink = (t: number, ratio: number) => readable(mix(foreground, ground, t), bg, ratio, dark);
  const fg = toHex(foreground);
  return {
    bg,
    fg,
    plain: fg,
    fn: fg,
    keyword: accent(hue),
    type: accent(tag),
    string: accent(string),
    number: accent(number),
    property: ink(0.28, 4.5),
    punct: ink(0.42, 4.5),
    comment: ink(0.48, 4.5),
    faint: ink(0.6, 3),
  };
}
