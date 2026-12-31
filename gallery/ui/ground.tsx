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

/** The landscapes: a sky from top to horizon, the sun, and three ridges from the far one to the near one. */
const landscapes = {
  dawn: { sky: ["#fda4af", "#fde68a"], sun: "#fff7ed", ridges: ["#fb7185", "#c026d3", "#6d28d9"] },
  lagoon: { sky: ["#38bdf8", "#a7f3d0"], sun: "#fefce8", ridges: ["#2dd4bf", "#0d9488", "#0e7490"] },
  dusk: { sky: ["#6366f1", "#f9a8d4"], sun: "#ffedd5", ridges: ["#a855f7", "#6d28d9", "#312e81"] },
  meadow: { sky: ["#7dd3fc", "#fef9c3"], sun: "#ffffff", ridges: ["#a3e635", "#22c55e", "#15803d"] },
} as const;

export type Landscape = keyof typeof landscapes;

const drawn = (name: Landscape, dark: boolean) => {
  const { sky, sun, ridges } = landscapes[name];
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 480' width='1920' height='960'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${sky[0]}'/><stop offset='1' stop-color='${sky[1]}'/></linearGradient></defs><rect width='960' height='480' fill='url(#s)'/><circle cx='610' cy='190' r='74' fill='${sun}' fill-opacity='0.9'/><path d='M0 250 C120 170 220 200 330 246 S560 300 680 226 S870 180 960 236 V480 H0Z' fill='${ridges[0]}'/><path d='M0 320 C140 250 250 330 390 300 S620 220 760 290 S900 330 960 300 V480 H0Z' fill='${ridges[1]}'/><path d='M0 400 C160 330 300 390 440 372 S700 330 820 380 S930 400 960 392 V480 H0Z' fill='${ridges[2]}'/>${dark ? "<rect width='960' height='480' fill='#000000' fill-opacity='0.42'/>" : ""}</svg>`,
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
