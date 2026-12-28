// The phone a page is previewed on (`preview.ts`): the device, with a frame
// of the site for its screen (its body: `phone-shell.ts`), the switch that brings it out, and the pane it
// stands in on the component pages. Its status bar is drawn by the page in
// the frame (`StatusBar`), so a dialog's overlay dims it with the rest.

import { effect, Image, nativeComponent, safeArea, Text, untracked, View, windowSize, type JSX } from "nsh";
import { Spinner } from "nsh-ui";
import { Wifi } from "nsh-icon-lucide";
import { pageById } from "../catalog";
import { canPreview, chooseViewport, frameAddress, frameReady, showInFrame, type Viewport, viewport } from "../preview";
import { route } from "../router";
import { scheme } from "../theme";
import { Glyph } from "./icons";
import { HEADER, pageTop, SWITCH_RISE } from "./screen";
import { phoneGround } from "./phone-app";
import { DISPLAY, site } from "./site";
import { CORNER, EDGE, KEYS, phoneShell } from "./phone-shell";
import { ink, Segmented } from "./site-ui";

const PhoneScreen = nativeComponent<{ address: string; label: string }>("gallery/phone-screen", { props: ["address", "label"] });

/** The screen: a current phone's, in points, as short as the window makes it. */
const SCREEN = { width: 390, height: 844, least: 520 };

/** The device's width, its keys with it. */
export const PHONE_WIDTH = SCREEN.width + 2 * (EDGE + KEYS);

/** The height of the screen of a device that has `room` to stand in. */
const screenHeight = (room: number) => Math.min(SCREEN.height, Math.max(SCREEN.least, room - 2 * EDGE));

const sizes = [
  { value: "desktop", label: "Desktop" },
  { value: "mobile", label: "Mobile" },
];

/** "Desktop / Mobile": how the page is shown. Nothing where a phone cannot be. */
export function ViewportSwitch() {
  return (
    <If when={canPreview()}>
      <Segmented
        accessibilityLabel="Preview"
        segments={sizes}
        value={viewport()}
        onChange={(v) => chooseViewport(v as Viewport)}
      />
    </If>
  );
}

/** The shadow it casts: close under its edge, then far and soft. */
const shadow = () =>
  scheme() === "dark"
    ? "0 2px 6px #00000080, 0 32px 64px -20px #000000"
    : "0 1px 3px #0e18141f, 0 12px 28px -10px #0e181438, 0 44px 72px -28px #0e181447";

/** The phone, showing the current page, as tall as `room` allows. */
export function Phone(props: { room: number }) {
  frameReady.set(false);
  // The frame loads once, at the page shown now; it is told of the next ones.
  const address = untracked(() => frameAddress(route()));
  effect(() => {
    const id = route();
    if (untracked(frameReady)) showInFrame(id);
  });
  const height = () => screenHeight(props.room);
  return (
    <View style={{ width: PHONE_WIDTH, height: height() + 2 * EDGE, paddingVertical: EDGE, paddingHorizontal: EDGE + KEYS }}>
      <View class="absolute top-0 bottom-0" style={{ left: KEYS, right: KEYS, borderRadius: CORNER + EDGE, boxShadow: shadow() }} />
      {/* Its corners end under the body's border. */}
      <View class="flex-1 overflow-hidden" style={{ borderRadius: CORNER - 4, backgroundColor: site().ground }}>
        <PhoneScreen
          address={address}
          label={`${pageById(route()).label} on a phone`}
          class="flex-1"
          style={{ opacity: frameReady() ? 1 : 0, transitionProperty: "opacity", transitionDuration: 260, transitionTimingFunction: "ease-out" }}
        />
        <If when={!frameReady()}>
          <View class="absolute inset-0 items-center justify-center">
            <Spinner class={ink(site().faint)} />
          </View>
        </If>
      </View>
      <View class="absolute inset-0 pointer-events-none" accessibilityElementsHidden>
        <Image src={phoneShell(SCREEN.width, height(), scheme(), site().ink)} style={{ width: PHONE_WIDTH, height: height() + 2 * EDGE }} />
      </View>
    </View>
  );
}

/** What stands beside the phone in a pane: the head's width, and the least room the head, the phone and the switch take. */
const HEAD = 240;
const ASIDE = HEAD + 24 + PHONE_WIDTH + 160;

/**
 * A component's page with the phone out. `children`: the page's head, which
 * keeps its place at the start as the switch does at the end, the phone
 * between them; where the three do not fit side by side the phone stands
 * under the head.
 */
export function PhonePane(props: { width: number; children?: JSX.Element }) {
  const width = () => props.width;
  const beside = () => width() >= ASIDE;
  const start = () => Math.max(HEAD + 24, Math.round((width() - PHONE_WIDTH) / 2));
  const top = () => (beside() ? pageTop() : pageTop() - 8);
  return (
    <View style={{ width: width(), paddingTop: top(), paddingBottom: 40 }}>
      <View class={beside() ? "flex-row items-start" : "items-center gap-8"}>
        <View style={{ width: beside() ? start() : width(), paddingRight: beside() ? start() - HEAD : 0 }}>{props.children}</View>
        <Phone room={windowSize().height - HEADER - top() - 40} />
      </View>
      <View class="absolute right-0" style={{ top: top() - SWITCH_RISE }}>
        <ViewportSwitch />
      </View>
    </View>
  );
}

/** A phone's signal, network and battery, in the ink around them. */
const SIGNAL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='currentColor'%3E%3Crect x='0' y='11' width='3' height='4' rx='1'/%3E%3Crect x='5' y='8.5' width='3' height='6.5' rx='1'/%3E%3Crect x='10' y='5.5' width='3' height='9.5' rx='1'/%3E%3Crect x='15' y='2.5' width='3' height='12.5' rx='1'/%3E%3C/svg%3E";

/** The top of the phone's screen, drawn by the page in the frame. It says nothing to screen readers. */
export function StatusBar() {
  return (
    <View
      class="flex-row items-center justify-between"
      style={{ height: safeArea().top, paddingLeft: 48, paddingRight: 30, paddingTop: 2, backgroundColor: phoneGround() }}
      accessibilityElementsHidden
    >
      <Text style={{ fontFamily: DISPLAY, color: site().ink, fontSize: 16, fontWeight: "600", letterSpacing: -0.2 }}>9:41</Text>
      <View class="flex-row items-center gap-1.5">
        <Glyph icon={SIGNAL} size={17} class={ink(site().ink)} />
        <Glyph icon={Wifi} size={17} class={ink(site().ink)} />
        <View class="flex-row items-center" style={{ gap: 1.5 }}>
          <View style={{ width: 25, height: 12.5, padding: 2, borderRadius: 4, borderWidth: 1, borderColor: site().faint }}>
            <View class="flex-1" style={{ borderRadius: 1.5, backgroundColor: site().ink }} />
          </View>
          <View style={{ width: 1.5, height: 4.5, borderRadius: 1, backgroundColor: site().faint }} />
        </View>
      </View>
    </View>
  );
}
