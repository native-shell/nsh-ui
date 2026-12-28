// The phone's body, drawn as one SVG over its screen: a thin black border
// with a hairline of light on its edge, the camera's island and the home
// bar. It says "a phone" and no more, so what is on the screen is looked at.
// Over the screen, so the border covers the screen's corners, which are cut
// with a plain radius: the body's are continuous (the curve starts early and
// tightens, as on the hardware).

import type { Scheme } from "../theme";

/** The room around the screen, in points. */
export const EDGE = 9;
/** The screen's corner. */
export const CORNER = 54;
/** What the island and the home bar cover of the screen (`web-host.js` tells the app in the frame). */
const ISLAND = { width: 118, height: 34, top: 11 };

/** A corner's points along its sides, for a radius of 1: a continuous curve in three pieces. */
const CURVE = [1.528665, 1.08849296, 0.86840694, 0.63149379, 0.37282383, 0.16905956, 0.07491139];

/** A rectangle with continuous corners, `inset` into the body's `width` by `height`. */
function rounded(width: number, height: number, inset: number, radius: number): string {
  const [a, b, c, d, e, f, g] = CURVE.map((k) => k * radius);
  const [l, t, r, m] = [inset, inset, width - inset, height - inset];
  const n = (...v: number[]) => v.map((x) => Math.round(x * 100) / 100).join(" ");
  return [
    `M${n(l + a, t)}H${n(r - a)}`,
    `C${n(r - b, t, r - c, t, r - d, t + g)}C${n(r - e, t + f, r - f, t + e, r - g, t + d)}C${n(r, t + c, r, t + b, r, t + a)}`,
    `V${n(m - a)}C${n(r, m - b, r, m - c, r - g, m - d)}C${n(r - f, m - e, r - e, m - f, r - d, m - g)}C${n(r - c, m, r - b, m, r - a, m)}`,
    `H${n(l + a)}C${n(l + b, m, l + c, m, l + d, m - g)}C${n(l + e, m - f, l + f, m - e, l + g, m - d)}C${n(l, m - c, l, m - b, l, m - a)}`,
    `V${n(t + a)}C${n(l, t + b, l, t + c, l + g, t + d)}C${n(l + f, t + e, l + e, t + f, l + d, t + g)}C${n(l + c, t, l + b, t, l + a, t)}Z`,
  ].join("");
}

/** The body around a screen of `width` by `height`, as an image; `bar`: the home bar's color. */
export function phoneShell(width: number, height: number, scheme: Scheme, bar: string): string {
  const w = width + 2 * EDGE;
  const h = height + 2 * EDGE;
  const body = rounded(w, h, 0, CORNER + EDGE);
  const screen = rounded(w, h, EDGE, CORNER);
  const line = (inset: number, color: string) => `<path d='${rounded(w, h, inset, CORNER + EDGE - inset)}' stroke='${color}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' fill='none'>
<path d='${body}${screen}' fill='#0b0c0c' fill-rule='evenodd'/>
${scheme === "dark" ? line(0.5, "#4a514e") : line(1.5, "#3a403d")}
<rect x='${(w - ISLAND.width) / 2}' y='${EDGE + ISLAND.top}' width='${ISLAND.width}' height='${ISLAND.height}' rx='${ISLAND.height / 2}' fill='#000'/>
<rect x='${w / 2 - 67}' y='${EDGE + height - 13}' width='134' height='5' rx='2.5' fill='${bar}'/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
