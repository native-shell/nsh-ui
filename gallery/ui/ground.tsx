// The ground under what floats: a soft tint, lit from the middle, with faint dots. The phone's stage stands on it, and
// the scenes of a lone floating element (`Demo`'s `texture="dots"`). And the landscapes under what is glass, which
// shows on nothing plain (`texture="coast"`, `"valley"`).

import { Image, View } from "nsh";
import coastDay from "../pictures/coast-day.webp";
import coastNight from "../pictures/coast-night.webp";
import valleyDay from "../pictures/valley-day.webp";
import valleyNight from "../pictures/valley-night.webp";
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
 * The landscapes, by day and by night: wide, for a scene as wide as the page or two side by side (`half`), the sun left of
 * the middle, clear of what stands in the middle of a scene or of either half. Pictures: a phone took seconds to draw them
 * from an SVG of this detail.
 */
const landscapes = {
  coast: { day: coastDay, night: coastNight },
  valley: { day: valleyDay, night: valleyNight },
};

export type Landscape = keyof typeof landscapes;

/**
 * A landscape over the view it is the first child of, cut to its corners. `half`: one side of it, so that two scenes side
 * by side show one landscape.
 */
export function Scenery(props: { name: Landscape; half?: "left" | "right"; radius?: number; bottom?: number }) {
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
      <Image
        src={landscapes[props.name][scheme() === "dark" ? "night" : "day"]}
        class="absolute inset-y-0 h-full object-cover"
        style={{ width: props.half ? "200%" : "100%", left: props.half === "right" ? "-100%" : 0 }}
      />
    </View>
  );
}
