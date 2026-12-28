// The phone's body, drawn as one SVG over its screen: a thin metal rim that
// catches the light at its ends, the black border of the glass, the camera's
// island, the keys and the antenna lines. Over the screen, so the border
// covers the screen's corners, which are cut with a plain radius: the body's
// are continuous (the curve starts early and tightens, as on the hardware).

import type { Scheme } from "../theme";

/** The room around the screen, and the keys' reach past the body, in points. */
export const EDGE = 13;
export const KEYS = 2;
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

/** The metal: silver on the light page, graphite on the dark one. Down the rim, the light falls on both ends. */
const metals = {
  light: {
    rim: ["#b2b7b4", "#747a77", "#dcdfdd", "#a0a5a2", "#878d8a", "#a3a8a5", "#d3d7d5", "#6a706d", "#a9aeab"],
    line: "#5d6361",
    seam: "#5f6562",
    key: ["#747a77", "#bcc1be", "#8d9390"],
    glass: "#2a2d2c",
  },
  dark: {
    rim: ["#6d7370", "#3b403e", "#8d9390", "#4c5250", "#3d4341", "#4e5452", "#868c89", "#353a38", "#626866"],
    line: "#1d2120",
    seam: "#262b29",
    key: ["#2e3331", "#666c69", "#414745"],
    glass: "#303534",
  },
};
const STOPS = [0, 0.012, 0.045, 0.13, 0.5, 0.87, 0.955, 0.988, 1];

/** The body around a screen of `width` by `height`, as an image; `bar`: the home bar's color. */
export function phoneShell(width: number, height: number, scheme: Scheme, bar: string): string {
  const metal = metals[scheme];
  const w = width + 2 * EDGE;
  const h = height + 2 * EDGE;
  const outer = rounded(w, h, 0.5, CORNER + EDGE - 0.5);
  const glass = rounded(w, h, 4, CORNER + EDGE - 4);
  const screen = rounded(w, h, EDGE, CORNER);
  const mid = w / 2;
  const top = EDGE + ISLAND.top;
  const lens = { x: mid + ISLAND.width / 2 - ISLAND.height / 2, y: top + ISLAND.height / 2 };
  const key = (x: number, y: number, tall: number) => `<rect x='${x}' y='${y}' width='4' height='${tall}' rx='1.2'/>`;
  const seam = (y: number) => `M0.5 ${y}h3.5M${w - 4} ${y}h3.5`;
  const stops = (colors: string[], at: number[]) => colors.map((c, i) => `<stop offset='${at[i]}' stop-color='${c}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${-KEYS} 0 ${w + 2 * KEYS} ${h}' fill='none'>
<defs><linearGradient id='r' x2='0' y2='1'>${stops(metal.rim, STOPS)}</linearGradient>
<linearGradient id='k' x2='0' y2='1'>${stops(metal.key, [0, 0.08, 1])}</linearGradient>
<radialGradient id='l' cx='.38' cy='.34' r='.7'><stop stop-color='#4a5f96'/><stop offset='.35' stop-color='#1a2340'/><stop offset='1' stop-color='#090b12'/></radialGradient></defs>
<g fill='url(#k)' stroke='${metal.line}' stroke-width='.5'>${key(-KEYS + 0.25, 128, 28)}${key(-KEYS + 0.25, 184, 54)}${key(-KEYS + 0.25, 252, 54)}${key(w + KEYS - 4.25, 206, 86)}</g>
<path d='${outer}${glass}' fill='url(#r)' fill-rule='evenodd'/>
<path d='${outer}' stroke='${metal.line}' stroke-opacity='.8' stroke-width='.6'/>
<path d='${seam(88)}${seam(h - 88)}' stroke='${metal.seam}' stroke-opacity='.7' stroke-width='4'/>
<path d='${glass}${screen}' fill='#040505' fill-rule='evenodd'/>
<path d='${glass}' stroke='${metal.glass}'/>
<rect x='${mid - ISLAND.width / 2}' y='${top}' width='${ISLAND.width}' height='${ISLAND.height}' rx='${ISLAND.height / 2}' fill='#000'/>
<circle cx='${lens.x}' cy='${lens.y}' r='6.2' fill='#0b0d14'/><circle cx='${lens.x}' cy='${lens.y}' r='4' fill='url(#l)'/>
<rect x='${mid - 67}' y='${EDGE + height - 13}' width='134' height='5' rx='2.5' fill='${bar}'/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
