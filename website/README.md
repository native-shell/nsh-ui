# Website

The site's home page and its Charts page (`src/pages/`), built with [Astro](https://astro.build): HTML and CSS around
live demos. The demos are the gallery's web build (`gallery/`, NSH) shown in iframes (`embed/hero`, `embed/tokens` and
`embed/sample` on the home page, `embed/charts` on the Charts page). The component
pages and the theme studio are the gallery itself, at their usual addresses.

The components on the home page are drawings in HTML over the theme's tokens (`src/lib/drawings.ts`), with no demo of their
own: a new component needs one there and a place in `cells`, or the build fails.

"Desktop / Mobile" by the title of a component's page and of the theme studio shows it on a phone: a frame of the same page at
`<page>?solo&idiom=phone&preview=<id>`, where NSH runs as on a phone (`gallery/preview.ts`, `gallery/web-host.js`).
There the page is laid out as an app's, its scenes groups on a muted ground (`gallery/ui/phone-app.tsx`, `gallery/ui/layout.tsx`).
`?view=mobile` opens a page that way. `nsh run --target web` serves no page but `/`, so there the phone stays empty:
preview a build with `serve.mjs`, below.

The Charts page opens with a drawing of a chart (`src/lib/chart-drawing.ts`), whose code it shows; the examples under it
are the component, all in one frame over their section (`gallery/ui/charts-demo.tsx`), which the page tells where each one
goes. Their files are in `gallery/examples/charts/`. The page
opens in the NSH preset for a visitor who has chosen none (`preset` of `Base.astro`), without saving it. On a light page
the charts drawn in lines take a darker shade of the theme's colors where those would not show on it
(`gallery/ui/chart-colors.ts`).

## Commands

Uses [Bun](https://bun.sh) (`bun install` once).

```sh
bun run dev     # the site's own pages, without the demos (their posters show)
bun run build   # the site's own pages, into dist/
bun run site    # the whole Pages site into site/: the gallery's web build and these pages
```

`bun run site` runs `scripts/build-site.sh [out-dir]`. It builds the gallery with
`nsh package --target web`, which needs clang and `llvm-ar` for wasm32 (on macOS:
`PATH=/opt/homebrew/opt/llvm/bin:$PATH AR_wasm32_unknown_unknown=llvm-ar`). Then it writes:

- every gallery page as `<id>.html`, with `<base href>` and the script that sweeps the page when the appearance changes
  (`src/lib/gallery-sweep.ts`; the home page has the same sweep from `src/lib/client.ts`);
- `404.html`;
- the demos as `embed/<name>.html`;
- the style registry (`registry/`) as `r/<name>.json`, listed in `r/registry.json`;
- these pages as `index.html` and `charts.html`.

The code under a component page's examples (`gallery/samples/`) is generated, in TSX and Rust. The TSX is taken from the
pages. The Rust is written by hand in `tests/samples/<page>.rs`, a module per example, and `cargo test --test samples`
fails unless it draws what the TSX does, at first and once hovered and pressed. After changing a `Demo` that has `code`:

1. change its Rust in `tests/samples/` (typed styles and `theme()`, as a Rust app writes them);
2. run `bun scripts/samples.ts`, which fails for an example without Rust;
3. run `cargo test --test samples <page>`.

`bun run site` and that test fail while the generated files are out of date.

The charts have a page per type in the sidebar's "Charts" (`chartPages` in `gallery/catalog.ts`), after their overview
(`gallery/pages/chart.tsx`, at `/chart`). A new type is one file of examples (`gallery/pages/chart-bar.tsx` is the one to
follow) and one entry in `chartPages`: the sidebar, its filter, the overview's card, the page's head and the gallery's
tests take it from there. Its first example is the large one; a card opens at `/<page>?example=<name>`. An example's code
is generated like a `Demo`'s, with its Rust in `tests/samples/<page>.rs` (listed there and in `tests/samples/main.rs`).

`bun scripts/samples.ts` also writes `gallery/api/chart.ts`, the props and events under the overview's "Parts", from the
tables of `docs/components/chart.md`, and `--check` fails while it is out of date.

`SITE_BASE` sets the base (default `/`). `PUBLIC_SITE_URL` sets the origin used in the share links (default `https://ui.nsh.dev`).

Cloudflare Pages (project `nsh-ui`) builds each push to `main` with `scripts/cloudflare-build.sh`, output directory
`website/site`, and serves it at [ui.nsh.dev](https://ui.nsh.dev). The script installs the build's tools first.

To preview it as Pages serves it:

```sh
node gallery/tools/serve.mjs website/site --port 8080 --pages
```

The tab's title and a tag at the page's corner name the branch, to tell the previews of several tasks apart;
`--label "<task>"` names the task instead, `--label ""` nothing.
