// The page shown, kept in the address's path on the web (`<base>button`, the
// home page at the base itself), so a page can be linked and the browser's
// back and forward move between pages. The base is wherever the site is
// served from (a local preview, Pages, a domain of its own), found from the
// address at launch. Addresses of the old form (`#/button`) move to the path.
// Native apps have no address: the page lives in `route` alone.
//
// On the web the home page is the website's (Astro, at the base): the
// gallery's own home page is the native app's, and going home on the web
// loads the website's page instead (a full navigation).

import { batch, signal, untracked, UrlScheme } from "nsh";

/** An address in its parts: `origin` (`https://host`), `path`, `query` (`?…`) and `hash` (`#…`), each "" when absent. */
function parse(url: string) {
  const m = /^([a-z][a-z0-9+.-]*:\/\/[^/?#]*)?([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(url);
  return { origin: m?.[1] ?? "", path: m?.[2] || "/", query: m?.[3] ?? "", hash: m?.[4] ?? "" };
}

/** `?a=1&b=2` (or `a=1&b=2`) as its pairs; a bare name (`?solo`) is the name with "". */
const paramsOf = (query: string): Record<string, string> =>
  Object.fromEntries(
    query
      .replace(/^\?/, "")
      .split("&")
      .filter(Boolean)
      .map((kv) => [...kv.split("=").map(decodeURIComponent), ""].slice(0, 2) as [string, string]),
  );

/** The page and the query an old address's hash names (`#/button?preset=blue`), or null. */
function fromHash(hash: string): { id: string; query: string } | null {
  const m = /^#\/?([^?]*)(\?.*)?$/.exec(hash);
  return m && m[1] ? { id: m[1].replace(/\/+$/, ""), query: m[2] ?? "" } : null;
}

let ids = new Set<string>();
let origin = "";
let base = "/";

/** The page a path shows: its last segment when that is a page's id (a slash after it allowed), else the home page. */
function idOf(path: string): string {
  const last = path.split("/").filter(Boolean).pop() ?? "";
  return ids.has(last) ? last : "home";
}

/** The full address of page `id` (the home page is the base itself), with `query`. */
const urlOf = (id: string, query = "") => `${origin}${base}${id === "home" ? "" : id}${query}`;

/** The options the address gave at launch (`?preset=blue&appearance=dark`; an old `#/home?…` too). Set by `startRouter`. */
export const launchParams: Record<string, string> = {};

/**
 * Whether the address asked for the page alone (`?solo`): no header, sidebar or pager around it, to look at one
 * component (or shoot it) without the gallery's frame. Read once, at launch, like the other options.
 */
export const solo = () => "solo" in launchParams && launchParams.solo !== "0";

export const route = signal<string>("home");

/** The example the address names (`?example=stacked`), which the page shows large over itself; null for none. */
export const example = signal<string | null>(null);

/** The document the app runs in (on the web the app's realm is an iframe of it), or null off the web. */
const page = (): Page | null => {
  const w = globalThis as unknown as Partial<Page> & { parent?: Partial<Page> };
  const doc = w.parent && w.parent !== w ? w.parent : w;
  return doc.location ? (doc as Page) : null;
};
interface Page {
  location: { assign(url: string): void; replace(url: string): void };
}

/** Loads the website's page `id` in place of the gallery (the web only); false where there is none. */
function leaveFor(id: "home" | "charts", replace: boolean): boolean {
  const doc = UrlScheme.url() ? page() : null;
  if (!doc) return false;
  const url = urlOf(id);
  if (replace) doc.location.replace(url);
  else doc.location.assign(url);
  return true;
}

/** Opens the website's Charts page, which the gallery has none of (`website/src/pages/charts.astro`). */
export const openCharts = () => leaveFor("charts", false);

let follow: ((id: string) => void) | null = null;

/** Hands every later `navigate` to `go` instead: in the phone preview's frame the page around it moves (`preview.ts`). */
export function handNavigation(go: (id: string) => void) {
  follow = go;
}

/**
 * Reads the address (`url`) once, at launch: the site's base, the page and the
 * options. `pageIds`: every page's id, which a path's last segment is
 * matched against. An old `#/…` address is replaced by its path.
 */
export function startRouter(pageIds: string[], url: string | null) {
  ids = new Set(pageIds);
  if (!url) return;
  const at = parse(url);
  origin = at.origin;
  const segments = at.path.split("/").filter(Boolean);
  if (ids.has(segments[segments.length - 1] ?? "")) segments.pop();
  base = `/${segments.map((s) => `${s}/`).join("")}`;
  const old = fromHash(at.hash);
  const id = old && ids.has(old.id) ? old.id : idOf(at.path);
  Object.assign(launchParams, paramsOf(at.query), old ? paramsOf(old.query) : {});
  // Launched at the base itself, the gallery is what that address serves (a local `nsh run --target web`, where no
  // website sits at the base): leaving for it would load this same address again, forever. Show the gallery's own
  // home page there instead.
  if (id === "home" && at.path !== base && leaveFor("home", true)) return;
  route.set(id);
  if (launchParams.example) {
    // The page's own entry first, which closing the example goes back to: the dialog's comes once that one is written.
    if (!("preview" in launchParams)) UrlScheme.setUrl(withExample(url, null));
    setTimeout(() => example.set(launchParams.example), 60);
  }
  if (old) UrlScheme.setUrl(urlOf(id, old.query || at.query), { history: "replace" });
}

/** Shows example `name` over the page, or none. */
export function showExample(name: string | null) {
  example.set(name);
  if (addressed) addressExample();
}

/** Whether the dialog of an example is open, with a history entry of its own. */
let addressed = false;

/**
 * Names the example shown in the address. NSH gives an open dialog an entry of the browser's history, which Back leaves
 * and closing goes back from: the name is that entry's, so the page's own address is there again after it. Called once
 * the dialog is open.
 */
export function addressExample() {
  // The phone preview's frame has no address of its own to a visitor.
  const url = "preview" in launchParams ? null : UrlScheme.url();
  const name = untracked(example);
  addressed = name !== null;
  if (url && name !== null) UrlScheme.setUrl(withExample(url, name));
}

/** `url` with `name` as its example, its other options as they are. */
function withExample(url: string, name: string | null) {
  const { origin, path, query } = parse(url);
  const rest = query.replace(/^\?/, "").split("&").filter((p) => p && !/^example(=|$)/.test(p));
  if (name !== null) rest.push(`example=${encodeURIComponent(name)}`);
  return `${origin}${path}${rest.length ? `?${rest.join("&")}` : ""}`;
}

/** The address of the theme studio showing the look `code`: on this site, or on the library's own from a native app. */
export const lookUrl = (code: string) =>
  origin ? urlOf("customize", `?look=${code}`) : `https://ui.nsh.dev/customize?look=${code}`;

/** Keeps the look `code` in the studio's address while it is open (the web only), over the current entry. */
export function showLook(code: string) {
  if (UrlScheme.url() && route() === "customize") UrlScheme.setUrl(lookUrl(code), { history: "replace" });
}

/** Shows page `id`, as a new entry of the browser's history. */
export function navigate(id: string) {
  if (follow) return follow(id);
  if (id === "home" && leaveFor("home", false)) return;
  if (id === route()) return;
  example.set(null);
  route.set(id);
  if (UrlScheme.url()) UrlScheme.setUrl(urlOf(id), { history: "push" });
}

UrlScheme.on("change", (e) => {
  const at = parse(e.url);
  const old = fromHash(at.hash);
  if (old && ids.has(old.id)) {
    route.set(old.id);
    UrlScheme.setUrl(urlOf(old.id, old.query || at.query), { history: "replace" });
    return;
  }
  const id = idOf(at.path);
  if (id === "home" && leaveFor("home", true)) return;
  batch(() => {
    route.set(id);
    example.set(paramsOf(at.query).example ?? null);
  });
});

// The browser's forward to an example that was closed: an entry whose dialog is no longer there.
UrlScheme.on("open", (e) => {
  const at = parse(e.url);
  if (idOf(at.path) === untracked(route)) example.set(paramsOf(at.query).example ?? null);
});
