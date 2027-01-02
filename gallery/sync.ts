// The theme the visitor chose, kept and shared on the web: the color preset,
// the density, light / dark / system and the studio's edits are saved in the
// site's `localStorage` (one key), so a component page opened from the home
// page shows the same look, and are announced on a `BroadcastChannel`, so
// the website's home page (Astro, the same origin) and the demos it embeds
// follow each other live, both ways, without a reload. The website posts the
// same message (`website/src/lib/theme.ts`). The channel also carries the
// embeds' own messages (`embed.tsx`). Native apps have neither: there this
// does nothing.
//
// The home page's hero loop moves the preset on by itself (`showPreset`):
// that preset is only passing, so it is not saved, and only the page that
// embeds the loop follows it (the message is marked `passing`, with the
// page's id); the gallery's other tabs keep the visitor's. Once the visitor
// takes the loop over, the preset it shows becomes theirs (`adoptTheme`).

import { batch, effect, signal, untracked } from "nsh";
import type { Choices } from "./create";
import { launchParams } from "./router";
import { type Appearance, appearance, changedChoices, choosePreset, colorPreset, colorPresets, densityPreset, densityPresets, edits, knownChoices, turn } from "./theme";

const KEY = "nsh-ui:theme";

/** The channel's name, which the website uses too. */
export const CHANNEL = "nsh-ui";

interface Shared {
  preset: string;
  density: string;
  /** The studio's choices over the preset's. */
  choices: Partial<Choices>;
  appearance: Appearance;
  edits: ReturnType<typeof edits>;
  /** The visitor chose the preset; left out while it is only the one every page starts with. The website's Charts page
   * opens in another until then, and the charts' pages here have colors of their own until then (`ui/chart-scope.tsx`). */
  named?: true;
}

// The browser's globals, which the web runtime keeps (the app runs on the
// browser's engine); absent on native platforms.
const web = globalThis as unknown as {
  localStorage?: { getItem(k: string): string | null; setItem(k: string, v: string): void };
  BroadcastChannel?: new (name: string) => Channel;
};

export interface Channel {
  postMessage(data: unknown): void;
  addEventListener(type: "message", listener: (e: { data: unknown }) => void): void;
}

/** The site's channel, or null off the web. */
export const channel: Channel | null = (() => {
  try {
    return web.BroadcastChannel ? new web.BroadcastChannel(CHANNEL) : null;
  } catch {
    return null;
  }
})();

const named = signal(false);

/** Whether the look shown is one that was chosen: by the visitor, the default one included, or by the page's address. */
export const isThemed = () =>
  named() || "preset" in launchParams || colorPreset() !== "neutral" || Object.keys(changedChoices()).length > 0;

const snapshot = (): Shared => ({
  preset: colorPreset(),
  density: densityPreset(),
  choices: changedChoices(),
  appearance: appearance(),
  edits: edits(),
  ...(named() && { named: true as const }),
});

/** What of `s` the gallery knows: a page of another release may name a preset this one does not have. */
function known(s: Partial<Shared>): Partial<Shared> {
  const out: Partial<Shared> = {};
  if (s.preset && colorPresets.some((p) => p.id === s.preset)) out.preset = s.preset;
  // A page of an earlier release sends none: a preset it names is meant as it was made.
  if (s.choices || s.preset) out.choices = knownChoices(s.choices);
  if (s.density && densityPresets.some((p) => p.id === s.density)) out.density = s.density;
  if (s.appearance === "light" || s.appearance === "dark" || s.appearance === "system") out.appearance = s.appearance;
  if (s.edits && typeof s.edits === "object") {
    const e: Partial<Shared["edits"]> = s.edits;
    out.edits = { theme: e.theme ?? {}, light: e.light ?? {}, dark: e.dark ?? {} };
  }
  if (s.named === true) out.named = true;
  return out;
}

/** Sets the signals to what `s` names (`known`). */
function apply(s: Partial<Shared>) {
  batch(() => {
    if (s.preset) colorPreset.set(s.preset);
    if (s.choices) changedChoices.set(s.choices);
    if (s.density) densityPreset.set(s.density);
    if (s.appearance) appearance.set(s.appearance);
    if (s.edits) edits.set(s.edits);
    if (s.named) named.set(true);
  });
}

/** The saved theme, applied: call before the address's options, which win. */
export function restoreTheme() {
  try {
    const saved = web.localStorage?.getItem(KEY);
    if (saved) apply(known(JSON.parse(saved)));
  } catch {}
}

/** The preset the hero's loop shows for now, and the one the visitor chose. */
let passing: string | null = null;
let chosen = "";
/** The embedding page's id, when this is one of the website's demos. */
let embedPage = "";

/** The hero's loop shows preset `id`, without making it the visitor's. */
export function showPreset(id: string) {
  passing = id;
  choosePreset(id);
}

/** The visitor picks preset `id`: theirs also when it is the one shown already. */
export function pickPreset(id: string) {
  batch(() => {
    named.set(true);
    choosePreset(id);
  });
}

/** The visitor took the loop over: the preset it shows is theirs now. */
export function adoptTheme() {
  if (passing === null) return;
  passing = null;
  chosen = untracked(colorPreset);
  named.set(true);
  save(untracked(snapshot));
}

function save(now: Shared) {
  const stored = { ...now, preset: passing !== null && now.preset === passing ? chosen : now.preset };
  try {
    web.localStorage?.setItem(KEY, JSON.stringify(stored));
  } catch {}
  const quiet = stored.preset !== now.preset;
  channel?.postMessage(quiet ? { t: "theme", ...now, passing: true, page: embedPage } : { t: "theme", ...now });
}

/**
 * Saves and announces each change from here, and takes the changes announced
 * elsewhere. `page`: the embedding page's id, for one of its demos.
 */
export function shareTheme(page = "") {
  if (!channel && !web.localStorage) return;
  embedPage = page;
  chosen = untracked(colorPreset);
  let last = JSON.stringify(untracked(snapshot));
  channel?.addEventListener("message", (e) => {
    const m = e.data as { t?: string; passing?: boolean; page?: string } & Partial<Shared>;
    if (m?.t !== "theme") return;
    // Another page's loop: none of this page's business.
    if (m.passing && (!embedPage || m.page !== embedPage)) return;
    // Only what is applied counts as announced: the rest would look like a
    // change made here, and send every other page back to this one's theme.
    const shared = known(m);
    if (!m.passing && shared.preset) chosen = shared.preset;
    last = JSON.stringify({ ...untracked(snapshot), ...shared });
    // A loop's preset is only passing by: what follows it is out of the visitor's view, and changes at once.
    if (m.passing) apply(shared);
    else turn(() => apply(shared));
  });
  effect(() => {
    const now = snapshot();
    const json = JSON.stringify(now);
    if (json === last) return;
    last = json;
    if (passing !== null && now.preset !== passing) passing = null;
    if (passing === null) {
      // The studio names a preset by what the choices make.
      if (now.preset !== chosen) named.set(true);
      chosen = now.preset;
    }
    save(now);
  });
}
