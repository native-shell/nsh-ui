// The gallery's page on the web (nsh.json `web.host`), which runs before the
// app does. It answers no `host` calls; it is here for the phone preview
// (`preview.ts`), which needs three things only the page can give:
//
// - the component `gallery/phone-screen`: a frame of one of the site's own
//   pages. NSH's `WebView` puts a page of the app's own origin in a sandbox
//   without that origin, where the theme the visitor chose (`localStorage`)
//   and the site's channel (`sync.ts`) do not reach;
// - `?idiom=phone` in the address: the app runs as on a phone, whatever the
//   pointer. A browser with a mouse is a desktop to NSH at any width, and a
//   dialog would never be the phone's sheet. NSH's own player page takes the
//   same option from the same address (`createPlayer`'s `idiom`); the page
//   `nsh package` writes passes none, so it is set here, before the app
//   starts and reads it;
// - the phone's safe area, in the preview's frame.
export function createHost(player) {
  // Headless `nsh test` runs this module too, with no page and so no address.
  const idiom = /[?&]idiom=(phone|pad|desktop)(?:&|$)/.exec(globalThis.location?.search ?? "")?.[1];
  if (idiom && player.options) player.options.idiom = idiom;
  // The phone's island and home bar (`ui/phone-shell.ts`) stand over the frame, where the browser reports no safe
  // area: the element NSH measures it by is given theirs, so a sheet or a toast keeps clear of them.
  if (/[?&]preview=/.test(globalThis.location?.search ?? "")) {
    const insets = document.createElement("style");
    insets.textContent = ".nsh-probe { padding: 54px 0 24px !important; }";
    document.head.append(insets);
  }

  player.registerComponent("gallery/phone-screen", () => {
    const frame = document.createElement("iframe");
    frame.style.cssText = "display:block;width:100%;height:100%;border:0;background:transparent";
    return {
      element: frame,
      setProp(name, value) {
        if (name === "label") frame.title = value ?? "";
        // Resolved as the app's own links are: the page's path may have moved since it loaded.
        if (name === "address" && value) frame.src = new URL(value, document.baseURI).href;
      },
    };
  });

  return {
    call(name) {
      throw new Error(`no host function ${name}`);
    },
  };
}
