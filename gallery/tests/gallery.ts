// What the gallery's tests share: opening the gallery at a desktop's size and
// going to a page the way a reader does, through the sidebar's filter.

import { expect, open } from "nsh/test";
import type { App } from "nsh/test";

/** The window the tests open: wide enough for the sidebar (from 900 points). */
export const WIDTH = 1200;
export const HEIGHT = 820;

export type Options = NonNullable<Parameters<typeof open>[1]>;

/** Where the screenshots go, relative to `gallery/` (git ignores what is in it). */
export const SHOTS = "tests/screenshots";

/**
 * How long a test or a hook that opens the gallery may take, in
 * milliseconds. Each opens it afresh, which on CI's runners takes 15 to 25 s
 * alone, the run's first more as the browser starts cold: too near
 * `nsh/test`'s 30 s.
 */
export const TIMEOUT = 60_000;

/** The sidebar's filter. */
export const FILTER = "label:Filter pages";

/**
 * Opens the gallery at its home page, then goes to the first component's
 * page, where the sidebar shows (the home page draws none).
 */
export async function openGallery(options: Options = {}): Promise<App> {
  const app = await open("../App.tsx", { width: WIDTH, height: HEIGHT, ...options });
  await app.press("role:link[Browse components]");
  await app.waitFor(FILTER);
  return app;
}

/** The entries that show another text than the page's title: what each is called. */
const NAMES: Record<string, string> = { Chart: "Chart Overview" };

/**
 * Shows the page titled `label`, mostly the sidebar's name for it too:
 * typed into the sidebar's filter, then its entry pressed. Return
 * would open the first match, which for some labels is another page
 * ("Dialog" lists "Alert Dialog" first, "Table" lists "Data Table").
 */
export async function show(app: App, label: string): Promise<void> {
  const name = NAMES[label] ?? label;
  await app.clear(FILTER);
  await app.type(FILTER, name);
  // The sidebar comes before the page: its entry is the first such button.
  await app.press(`role:button[${name}] >> nth=0`);
  // The sidebar's entry and the page's title; the title alone for those.
  await app.waitUntil(() => app.count(`text:${label}`) >= (label in NAMES ? 1 : 2));
}

/** Opens the gallery at the page named `label`. */
export async function openPage(label: string, options: Options = {}): Promise<App> {
  const app = await openGallery(options);
  await show(app, label);
  return app;
}

/** Where layout placed the view `selector` names; fails when none is on screen. */
export function box(app: App, selector: string) {
  const at = app.layout(selector);
  expect(at).not.toBeNull();
  return at!;
}
