// The ground under what floats: a soft tint, lit from the middle, with faint dots. The phone's stage stands on it, and
// the scenes of a lone floating element (`Demo`'s `texture="dots"`). And the landscapes under what is glass, which
// shows on nothing plain (`texture="dawn"` and the others).

import { Image, View } from "nsh";
import { scheme } from "../theme";

/** The largest scene the dots cover, in points: one image serves every size, cut to the scene. */
const REACH = { width: 2560, height: 2560 };

/** Dots a step of 22 apart, as an image. */
const dots = (dark: boolean) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${REACH.width}' height='${REACH.height}'><pattern id='d' width='22' height='22' patternUnits='userSpaceOnUse'><circle cx='11' cy='11' r='1' fill='${dark ? "#ffffff" : "#0e1814"}' fill-opacity='${dark ? 0.09 : 0.11}'/></pattern><rect width='100%' height='100%' fill='url(#d)'/></svg>`,
  )}`;

/** Fills the view it is the first child of. `radius`: that view's corners, `bottom` when the ones at its foot differ. */
export function Ground(props: { radius?: number; bottom?: number }) {
  const tint = () => (scheme() === "dark" ? ["#1b211f", "#0e1211"] : ["#ffffff", "#eef2f0"]);
  const top = () => props.radius ?? 0;
  const bottom = () => props.bottom ?? top();
  return (
    <View
      class="absolute inset-0 overflow-hidden pointer-events-none"
      accessibilityElementsHidden
      style={{
        borderTopLeftRadius: top(),
        borderTopRightRadius: top(),
        borderBottomLeftRadius: bottom(),
        borderBottomRightRadius: bottom(),
        backgroundColor: tint()[1],
        backgroundImage: `radial-gradient(60% 55% at 50% 45%, ${tint()[0]} 0%, ${tint()[1]} 100%)`,
      }}
    >
      <Image src={dots(scheme() === "dark")} class="absolute left-0 top-0" style={REACH} />
    </View>
  );
}

/**
 * The landscapes, by day and by night: a sky from top to horizon, what lights it, and ridges from the far one, near the
 * sky's color, to the near one.
 */
const landscapes = {
  dawn: {
    day: { sky: ["#ea8450", "#f8bd7e", "#fbdcae"], glow: "#fffaf0", ridges: ["#eec9a0", "#dda488", "#b87a78", "#7f5268"] },
    night: { sky: ["#170b14", "#45202f", "#8f4a4a"], glow: "#ffe6d6", ridges: ["#6d3b45", "#502b38", "#371d2a", "#1f101a"] },
  },
  lagoon: {
    day: { sky: ["#3f86dc", "#84bdf0", "#f3dcc4"], glow: "#fff7e6", ridges: ["#a9cbe9", "#7eadd8", "#5188bd", "#2c5f95"] },
    night: { sky: ["#071026", "#163264", "#3f6ca6"], glow: "#dbe9ff", ridges: ["#315a8c", "#234675", "#17335a", "#0d203e"] },
  },
  dusk: {
    day: { sky: ["#6f4fa8", "#dd7ba0", "#fbc9a2"], glow: "#fff0da", ridges: ["#e7a9b9", "#c47c9f", "#91528a", "#5a3069"] },
    night: { sky: ["#0f0826", "#381d64", "#8a4a8a"], glow: "#f1e2ff", ridges: ["#683d7a", "#4c2b65", "#351d4e", "#1f1033"] },
  },
  meadow: {
    day: { sky: ["#62afdf", "#9dd0d8", "#dde8bf"], glow: "#fffdf4", ridges: ["#b9d09f", "#94b57e", "#668f5f", "#3a6746"] },
    night: { sky: ["#07140f", "#163d32", "#527f5c"], glow: "#eafbe6", ridges: ["#38654d", "#274d3c", "#19382c", "#0d221b"] },
  },
} as const;

export type Landscape = keyof typeof landscapes;

/** A ridge across 960 x 480 with its foot at `base`: folds of a few sizes, sharp at the top and wide in the valley. */
const ridge = (base: number, height: number, shift: number) => {
  const folds = [1.2, 2.7, 5.6, 12.4, 26].map((count, i) => ({ count, at: shift * (i + 1) * 1.7, share: 0.42 ** i }));
  const tops: string[] = [];
  for (let x = 0; x <= 960; x += 6) {
    const rise = folds.reduce((sum, f) => sum + f.share * (1 - Math.abs(Math.sin((x / 960) * Math.PI * f.count + f.at))), 0);
    tops.push(`${x} ${(base - (height * rise) / 1.6).toFixed(1)}`);
  }
  return `M0 480 L${tops.join(" L")} L960 480Z`;
};

const ridges = [ridge(300, 110, 1.1), ridge(345, 100, 2.4), ridge(400, 95, 3.9), ridge(465, 85, 5.2)];

const drawn = (name: Landscape, dark: boolean) => {
  const { sky, glow, ridges: colors } = landscapes[name][dark ? "night" : "day"];
  const stops = sky.map((color, i) => `<stop offset='${i * 0.34}' stop-color='${color}'/>`).join("");
  const hills = ridges.map((path, i) => `<path d='${path}' fill='${colors[i]}'/>`).join("");
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 480' width='1920' height='960'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'>${stops}</linearGradient><radialGradient id='g'><stop offset='0' stop-color='${glow}' stop-opacity='${dark ? 0.35 : 0.45}'/><stop offset='1' stop-color='${glow}' stop-opacity='0'/></radialGradient></defs><rect width='960' height='480' fill='url(#s)'/><circle cx='640' cy='170' r='250' fill='url(#g)'/><circle cx='640' cy='170' r='38' fill='${glow}'/>${hills}</svg>`,
  )}`;
};

/** A landscape over the view it is the first child of, cut to its corners. */
export function Scenery(props: { name: Landscape; radius?: number; bottom?: number }) {
  const top = () => props.radius ?? 0;
  const bottom = () => props.bottom ?? top();
  return (
    <View
      class="absolute inset-0 overflow-hidden pointer-events-none"
      accessibilityElementsHidden
      style={{
        borderTopLeftRadius: top(),
        borderTopRightRadius: top(),
        borderBottomLeftRadius: bottom(),
        borderBottomRightRadius: bottom(),
      }}
    >
      <Image src={drawn(props.name, scheme() === "dark")} class="absolute inset-0 size-full object-cover" />
    </View>
  );
}
