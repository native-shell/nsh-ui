// How a page goes between the desktop and the phone (`preview.ts`): what both have (the title, the switch) moves from
// where it was to where it is, and what only one of them has rises into its place. The scene and the stage are not
// paired: a view that moves from its pair is drawn over the rest, so it would hide the phone until it stops. It plays
// when the visitor uses the switch, never as a page opens or changes.

import { createMotion, type LayoutAnimationAnimation, reduceMotion, untracked } from "nsh";
import { switchedAt } from "../preview";
import { route } from "../router";

/** Quick off, then a long settle. */
export const GLIDE: LayoutAnimationAnimation = { type: "bezier", bezier: [0.22, 1, 0.36, 1], duration: 460 };

/** The key, for `sharedElement`, that pairs `name` on a page with the same on its other viewport. The page's own for as long as it is there, so that one page's title never becomes the next one's. */
export const shared = (name: string) => untracked(() => (reduceMotion() ? undefined : `${route()}:${name}`));

/** The switch is one on every page. */
export const switchKey = () => (reduceMotion() ? undefined : "viewport-switch");

/** How long the phone's page waits to load: loading takes the thread the motion runs its layout on. */
export const settle = () => (justSwitched() && !untracked(reduceMotion) ? 480 : 0);

const justSwitched = () => Date.now() - switchedAt() < 200;

/** The style of a view that comes in with the other viewport, `rise` under its place and at `scale`, `delay` after the switch; none when the switch was not used just now. Called once as the view is made, not in a style that is read again. */
export function arrive(from: { rise?: number; scale?: number; delay?: number } = {}) {
  if (!justSwitched()) return undefined;
  return createMotion({
    enter: {
      keyframes: { opacity: [0, 1], translateY: [from.rise ?? 12, 0], scale: [from.scale ?? 1, 1] },
      duration: 420,
      delay: from.delay ?? 0,
      easing: [0.22, 1, 0.36, 1],
    },
  }).style;
}
