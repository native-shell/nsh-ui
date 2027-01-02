// The colors of the charts' default look on the website's Charts page, whose opening is drawn without NSH: the page
// writes them as CSS (`theme-css.ts`). They are worked out from the theme's `chart-highlight` as the component does it
// (`src/components/chart/parts/highlight.rs`), to the same numbers.

import { type Lab, parseColor, toHex } from '../../../gallery/ui/color';

/** How far a line has to stand out from the page: what WCAG asks of graphics. */
const CONTRAST = 3;
/** How much more of a color as pale as the page a shade has. */
const PALE = 0.3;
/** How much of the color the fills of two series have. */
const FILLS = { light: [0.5, 0.3], dark: [0.6, 0.4] };

type Rgb = [number, number, number];

function rgb(color: Lab): Rgb {
  const hex = toHex({ ...color, alpha: 1 });
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
}

function contrast(a: Rgb, b: Rgb): number {
  const [x, y] = [a, b].map((color) => {
    const [red, green, blue] = color.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05;
  });
  return Math.max(x, y) / Math.min(x, y);
}

const lightness = (color: Rgb) => (Math.max(...color) + Math.min(...color)) / 2;

/** `color` with the lightness `to` (HSL's), as saturated as it is. */
function withLightness(color: Rgb, to: number): Rgb {
  const room = (l: number) => 1 - Math.abs(2 * l - 1);
  const l = lightness(color);
  return color.map((v) => to + (room(l) ? ((v - l) * room(to)) / room(l) : 0)) as Rgb;
}

const hex = (color: Rgb) =>
  `#${color.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`;

/** What a chart lit in `highlight` has on a page of `ground`: the color of its lines, and the fills of two series. */
export function chartColors(highlight: string, ground: string, scheme: 'light' | 'dark'): { line: string; fills: string[] } {
  const [from, page] = [parseColor(highlight), parseColor(ground)];
  if (!from || !page) return { line: highlight, fills: FILLS[scheme].map(() => highlight) };
  const [color, under] = [rgb(from), rgb(page)];
  const [start, end] = [lightness(color), scheme === 'light' ? 0 : 1];
  let line = color;
  for (let step = 1; step <= 20 && contrast(under, line) < CONTRAST; step++) line = withLightness(color, start + ((end - start) * step) / 20);
  const pale = Math.min(1, Math.max(0, (CONTRAST - contrast(under, color)) / (CONTRAST - 1)));
  const fills = FILLS[scheme].map((share) => `color-mix(in srgb, ${highlight} ${((share + (1 - share) * PALE * pale) * 100).toFixed(1)}%, transparent)`);
  return { line: line === color ? highlight : hex(line), fills };
}
