// The phone preview: the site's pages as a phone shows them, beside the
// desktop's (the "Desktop / Mobile" switch by a page's title). The library
// picks its layouts by the window's width and the device (a dialog is a sheet
// on a phone), so a narrower column would not do: the page runs a second
// time, in a frame the size of a phone's screen, with NSH told it is on a
// phone (`web-host.js`).
//
// The two talk on the site's channel (`sync.ts`), each message with the
// preview's id so tabs never answer each other. The frame stays while the
// visitor moves between pages:
//
// - the page tells the frame which page to show (`preview-show`);
// - the frame says when it has drawn (`preview-ready`), and hands every
//   link pressed in it to the page (`preview-go`), which moves both;
// - the frame names its page's sections (`preview-sections`) and the one it
//   is scrolled to (`preview-at`), which the page lists beside the phone; a
//   section pressed there scrolls the frame (`preview-scroll`).
//
// The theme needs little here: every page of the site follows its changes already. The frame's address carries the look
// it starts in, which an address of the page may have chosen (`?preset=blue`, `?look=b3Hv`) without saving it.

import { computed, host, signal, UrlScheme, untracked, type ViewRef, windowSize } from "nsh";
import { launchParams, route } from "./router";
import { channel, isThemed } from "./sync";
import { appearance, colorPreset, lookCode } from "./theme";

export type Viewport = "desktop" | "mobile";

const KEY = "nsh-ui:viewport";

const storage = (globalThis as unknown as { localStorage?: { getItem(k: string): string | null; setItem(k: string, v: string): void } })
  .localStorage;

/** The preview's id when this is the app in the phone's frame, else "". */
export const framed = () => launchParams.preview ?? "";

/** What the visitor chose; `mobile` shows only where there is room for it (`previewing`). */
export const viewport = signal<Viewport>("desktop");

/** The choice made earlier on the site; `?view=mobile` in the address wins. Call once the address is read. */
export function restoreViewport() {
  let saved: string | null = null;
  try {
    saved = storage?.getItem(KEY) ?? null;
  } catch {}
  viewport.set((launchParams.view ?? saved) === "mobile" ? "mobile" : "desktop");
}

/** When the visitor last used the switch, for the motion between the two (`ui/viewport-motion.ts`). */
let switched = 0;
export const switchedAt = () => switched;

export function chooseViewport(value: Viewport) {
  if (value !== untracked(viewport)) switched = Date.now();
  viewport.set(value);
  try {
    storage?.setItem(KEY, value);
  } catch {}
}

/** The pages to read, which a phone would show nothing new of: they have no switch, and show as they are whatever was chosen. */
const reading = new Set(["home", "skill", "colors", "typography", "sizes", "icons"]);

/** Whether the page can be shown on a phone here: one of components, on the web, in a window that is not a phone's itself. */
export const canPreview = computed(
  () => !reading.has(route()) && !!channel && !!UrlScheme.url() && !("solo" in launchParams) && !framed() && windowSize().width >= 640,
);

/** Whether pages show on the phone. */
export const previewing = computed(() => canPreview() && viewport() === "mobile");

type Message = { t?: string; preview?: string; id?: string; titles?: string[]; at?: number };

const listen = (id: string, handle: (m: Message) => void) =>
  channel?.addEventListener("message", (e) => {
    const m = e.data as Message;
    if (m?.preview === id) handle(m);
  });

// ---------------------------------------------------------------- the page

/** This page's preview: one frame at a time. */
const own = Math.random().toString(36).slice(2, 10);

/** The page the frame shows at first, as an address beside the site's own, in the theme shown now. */
export const frameAddress = (page: string) =>
  `${page}?solo&idiom=phone&preview=${own}${isThemed() ? `&preset=${colorPreset()}` : ""}&look=${lookCode()}&appearance=${appearance()}`;

/**
 * Whether the frame loads. A test may say no (`open`'s `host.params`): the page in it connects to the test as the app
 * does, and the steps that follow would go to it.
 */
export const phoneLoads = (host.params as { phoneLoads?: boolean }).phoneLoads !== false;

/** Whether the frame has drawn. */
export const frameReady = signal(false);

/** The sections of the page on the phone, and the one it is scrolled to. */
export const phoneSections = signal<string[]>([]);
export const phoneSection = signal(0);

export function showInFrame(id: string) {
  phoneSections.set([]);
  channel?.postMessage({ t: "preview-show", preview: own, id });
}

/** Scrolls the phone to its section `at`. */
export function scrollPhone(at: number) {
  phoneSection.set(at);
  channel?.postMessage({ t: "preview-scroll", preview: own, at });
}

/** Hears the frame: `go` moves the page to where a link pressed in it leads. Call once, as the app starts. */
export function hostPreview(current: () => string, go: (id: string) => void) {
  listen(own, (m) => {
    if (m.t === "preview-go" && m.id) go(m.id);
    if (m.t === "preview-sections" && m.titles) {
      phoneSections.set(m.titles);
      phoneSection.set(0);
    }
    if (m.t === "preview-at" && m.at !== undefined) phoneSection.set(m.at);
    if (m.t === "preview-ready") {
      // The visitor may have moved on while it loaded.
      if (m.id !== untracked(current)) showInFrame(untracked(current));
      frameReady.set(true);
    }
  });
}

// ---------------------------------------------------------------- the frame

/** In the frame: a link pressed is the page's to follow. */
export const goFromFrame = (id: string) => channel?.postMessage({ t: "preview-go", preview: framed(), id });

/** In the frame: shows the page it is told to. Call once, as the app starts. */
export const followPage = (show: (id: string) => void) =>
  listen(framed(), (m) => {
    if (m.t === "preview-show" && m.id) show(m.id);
    if (m.t === "preview-scroll" && m.at !== undefined) scrollToSection(m.at);
  });

/** In the frame: the page `id` is on screen. */
export const frameDrawn = (id: string) => channel?.postMessage({ t: "preview-ready", preview: framed(), id });

/** The page's sections in order, each with a mark at its start. */
let marks: { title: string; view?: ViewRef }[] = [];
/** Until when the section shown is the one that was asked for, which a page that ends soon after it may not reach. */
let asked = 0;

/** In the frame: a page is about to be drawn. Its sections (`markSection`) are named to the page around it once they are there. */
export function startSections() {
  marks = [];
  asked = 0;
  const own = marks;
  setTimeout(() => {
    if (own === marks) channel?.postMessage({ t: "preview-sections", preview: framed(), titles: marks.map((m) => m.title) });
  }, 60);
}

/** In the frame: a section starts here. Returns the ref of its mark. */
export function markSection(title: string) {
  const mark: { title: string; view?: ViewRef } = { title };
  marks.push(mark);
  return (view: ViewRef) => {
    mark.view = view;
  };
}

function scrollToSection(at: number) {
  asked = Date.now() + 900;
  marks[at]?.view?.reveal({ vertical: "start" });
}

/** In the frame, as its page scrolls: tells which section is at the top (`top`: where the page starts on the screen), the last one at the page's end. */
export async function reportSection(top: number, atEnd: boolean) {
  if (Date.now() < asked || marks.length < 2) return;
  const own = marks;
  const places = await Promise.all(own.map((m) => m.view?.measure()));
  if (own !== marks) return;
  let at = 0;
  places.forEach((p, i) => {
    if (p && p.pagePosition.y < top + 80) at = i;
  });
  channel?.postMessage({ t: "preview-at", preview: framed(), at: atEnd ? own.length - 1 : at });
}
