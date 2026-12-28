// The phone a page is previewed on (`preview.ts`): the device, with a frame
// of the site for its screen (its body: `phone-shell.ts`), the switch that brings it out, and the pane it
// stands in on the component pages. Its status bar is drawn by the page in
// the frame (`StatusBar`), so a dialog's overlay dims it with the rest.

import { effect, Image, nativeComponent, safeArea, Text, untracked, View, windowSize, type JSX } from "nsh";
import { Spinner } from "nsh-ui";
import { Wifi } from "nsh-icon-lucide";
import { pageById } from "../catalog";
import {
  canPreview,
  chooseViewport,
  frameAddress,
  frameReady,
  phoneSection,
  phoneSections,
  scrollPhone,
  showInFrame,
  type Viewport,
  viewport,
} from "../preview";
import { route } from "../router";
import { scheme } from "../theme";
import { Glyph } from "./icons";
import { HEADER, pageTop, SWITCH_RISE } from "./screen";
import { phoneGround } from "./phone-app";
import { DISPLAY, site } from "./site";
import { CORNER, EDGE, KEYS, phoneShell } from "./phone-shell";
import { focusRing, ink, Segmented } from "./site-ui";

const PhoneScreen = nativeComponent<{ address: string; label: string }>("gallery/phone-screen", { props: ["address", "label"] });

/** The screen: a current phone's, in points. */
const SCREEN = { width: 390, height: 844 };

/** The device around it, its keys with it. */
const DEVICE = { width: SCREEN.width + 2 * (EDGE + KEYS), height: SCREEN.height + 2 * EDGE };

/**
 * How large the device is drawn where it has `room` to stand in: whole and in its own proportions, never so small that
 * its text cannot be read, and larger than life in a tall window, which it would leave half empty.
 */
const scaleFor = (room: number) => Math.min(1.25, Math.max(0.62, room / DEVICE.height));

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

/** The phone, showing the current page, at `scale`: its screen is as many points as the real one's at any. */
function Phone(props: { scale: number }) {
  frameReady.set(false);
  phoneSections.set([]);
  // The frame loads once, at the page shown now; it is told of the next ones.
  const address = untracked(() => frameAddress(route()));
  effect(() => {
    const id = route();
    if (untracked(frameReady)) showInFrame(id);
  });
  return (
    <View style={{ width: DEVICE.width * props.scale, height: DEVICE.height * props.scale }}>
      <View
        class="absolute left-0 top-0"
        style={{ ...DEVICE, paddingVertical: EDGE, paddingHorizontal: EDGE + KEYS, transformOrigin: "0% 0%", transform: [{ scale: props.scale }] }}
      >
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
          <Image src={phoneShell(SCREEN.width, SCREEN.height, scheme(), site().ink)} style={DEVICE} />
        </View>
      </View>
    </View>
  );
}

/** The page's sections, beside the phone: the one it is scrolled to marked, each pressed to scroll it there. */
function Sections() {
  return (
    <View accessibilityLabel="On this page" style={{ borderLeftWidth: 1, borderColor: site().line }}>
      <Text style={{ color: site().faint, fontSize: 12, fontWeight: "550", letterSpacing: 0.2, paddingLeft: 16, paddingBottom: 6 }}>On this page</Text>
      {(() =>
        phoneSections().map((title, i) => (
          <View
            class={`h-8 flex-row items-center self-start rounded-md ${focusRing}`}
            role="link"
            accessibilityLabel={title}
            style={{ cursor: "pointer", paddingLeft: 16, paddingRight: 10 }}
            onPress={() => scrollPhone(i)}
          >
            <View
              class="absolute"
              style={{ left: -1, top: 7, bottom: 7, width: 2, borderRadius: 1, backgroundColor: phoneSection() === i ? site().ink : "#00000000" }}
            />
            <Text style={{ color: phoneSection() === i ? site().ink : site().muted, fontSize: 14, fontWeight: phoneSection() === i ? "550" : "400" }}>{title}</Text>
          </View>
        )))()}
    </View>
  );
}

/** The head's column beside the phone: as wide as reads well, and the least it takes. */
const HEAD = { width: 440, least: 300, gap: 56 };

/** The room over the phone for the switch. */
const SWITCH = 40;

/**
 * A component's page with the phone out. `children`: the page's head, where the desktop's page has it, as the switch
 * is; the phone stands at the end under the switch, whole in the window, so a sheet at its bottom is in sight.
 * Where the two do not fit side by side the phone is under the head. `foot`: what ends the head's column, on the
 * phone's bottom edge (under the phone where that is under the head). `top`: the space over the head.
 */
export function PhonePane(props: { width: number; top?: number; foot?: JSX.Element; children?: JSX.Element }) {
  const width = () => props.width;
  const top = () => props.top ?? pageTop();
  const room = () => windowSize().height - HEADER - 24;
  const besideScale = () => scaleFor(room() - top() - SWITCH);
  const headRoom = () => width() - Math.ceil(DEVICE.width * besideScale()) - HEAD.gap;
  const beside = () => headRoom() >= HEAD.least;
  return (
    <View style={{ width: width(), paddingTop: top(), paddingBottom: 24 }}>
      <View class={beside() ? "flex-row items-stretch justify-between" : "items-center gap-10"}>
        <View class="gap-10" style={{ width: beside() ? Math.min(HEAD.width, headRoom()) : width() }}>
          {props.children}
          <If when={beside() && phoneSections().length > 1}>
            <Sections />
          </If>
          <If when={beside() && props.foot}>
            <View class="flex-1 justify-end">{props.foot!}</View>
          </If>
        </View>
        <View style={{ paddingTop: beside() ? SWITCH : 0 }}>
          <Phone scale={beside() ? besideScale() : scaleFor(room() - 24)} />
        </View>
        <If when={!beside() && props.foot}>
          <View class="w-full">{props.foot!}</View>
        </If>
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
