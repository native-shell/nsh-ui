// The charts' colors on the website's Charts page (no NSH: the page writes the same ones as CSS, `theme-css.ts`).
// They are the theme's own; a line on a light page only is drawn a darker shade of it, where the theme's is too pale to
// tell from white.

import { type Lab, parseColor, toHex } from "./color";

/** How far a line has to stand out from the page: what WCAG asks of graphics. */
const CONTRAST = 3;

function luminance(color: Lab): number {
  const hex = toHex({ ...color, alpha: 1 });
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** `color`, darkened in its own hue until a line of it shows on `ground`. */
export function lineColor(color: string, ground: string): string {
  const [from, page] = [parseColor(color), parseColor(ground)];
  if (!from || !page) return color;
  const against = luminance(page) + 0.05;
  let shade = from;
  while (shade.l > 0 && against / (luminance(shade) + 0.05) < CONTRAST) {
    shade = { ...shade, l: shade.l - 0.01 };
  }
  return shade === from ? color : toHex(shade);
}
