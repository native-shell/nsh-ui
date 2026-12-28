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
//   link pressed in it to the page (`preview-go`), which moves both.
//
// The theme needs nothing here: every page of the site follows it already.

import { computed, signal, UrlScheme, untracked, windowSize } from "nsh";
import { launchParams } from "./router";
import { channel } from "./sync";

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

export function chooseViewport(value: Viewport) {
  viewport.set(value);
  try {
    storage?.setItem(KEY, value);
  } catch {}
}

/** Whether a page can be shown on a phone here: on the web, in a window that is not a phone's itself. */
export const canPreview = computed(
  () => !!channel && !!UrlScheme.url() && !("solo" in launchParams) && !framed() && windowSize().width >= 640,
);

/** Whether pages show on the phone. */
export const previewing = computed(() => canPreview() && viewport() === "mobile");

type Message = { t?: string; preview?: string; id?: string };

const listen = (id: string, handle: (m: Message) => void) =>
  channel?.addEventListener("message", (e) => {
    const m = e.data as Message;
    if (m?.preview === id) handle(m);
  });

// ---------------------------------------------------------------- the page

/** This page's preview: one frame at a time. */
const own = Math.random().toString(36).slice(2, 10);

/** The page the frame shows at first, as an address beside the site's own. */
export const frameAddress = (page: string) => `${page}?solo&idiom=phone&preview=${own}`;

/** Whether the frame has drawn. */
export const frameReady = signal(false);

export const showInFrame = (id: string) => channel?.postMessage({ t: "preview-show", preview: own, id });

/** Hears the frame: `go` moves the page to where a link pressed in it leads. Call once, as the app starts. */
export function hostPreview(current: () => string, go: (id: string) => void) {
  listen(own, (m) => {
    if (m.t === "preview-go" && m.id) go(m.id);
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
  });

/** In the frame: the page `id` is on screen. */
export const frameDrawn = (id: string) => channel?.postMessage({ t: "preview-ready", preview: framed(), id });
