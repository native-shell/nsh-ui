// The phone a page is previewed on (`preview.ts`): the device, with a frame
// of the site for its screen (its body: `phone-shell.ts`), the switch that brings it out, and the pane it
// stands in on the component pages. Its status bar is drawn by the page in
// the frame (`StatusBar`), so a dialog's overlay dims it with the rest.

import { cleanup, computed, effect, Image, nativeComponent, safeArea, Scroll, signal, Text, untracked, View, windowSize, type JSX } from "nsh";
import { Spinner } from "nsh-ui";
import { Wifi } from "nsh-icon-lucide";
import { pageById, titleOf } from "../catalog";
import {
  canPreview,
  chooseViewport,
  frameAddress,
  frameReady,
  phoneLoads,
  phoneSection,
  phoneSections,
  scrollPhone,
  showInFrame,
  type Viewport,
  viewport,
} from "../preview";
import { route } from "../router";
import { scheme } from "../theme";
import { SiteGlyph } from "./icons";
import { headerHeight, pagePadding, pageTop, SWITCH_RISE } from "./screen";
import { phoneGround } from "./phone-app";
import { DISPLAY, site } from "./site";
import { CORNER, EDGE, phoneShell } from "./phone-shell";
import { Ground } from "./ground";
import { arrive, GLIDE, settle, switchKey } from "./viewport-motion";
import { focusRing, ink, Segmented } from "./site-ui";

const PhoneScreen = nativeComponent<{ address: string; label: string }>("gallery/phone-screen", { props: ["address", "label"] });

/** The screen: that of a phone with an island, in points. `web-host.js` gives the page in it that phone's safe area. */
const SCREEN = { width: 393, height: 852 };

/** The device around it. */
const DEVICE = { width: SCREEN.width + 2 * EDGE, height: SCREEN.height + 2 * EDGE };

/**
 * The largest the device is drawn. A phone's text is a step larger than a desktop's (16 for 14), as it is held closer;
 * on the page both are read from one distance, so at this scale the phone's text is as large as the page's around it.
 */
const LARGEST = 14 / 16;

/**
 * How large the device is drawn where it has `width` by `height` to stand in: whole and in its own proportions, and
 * never so small that its text cannot be read.
 */
const scaleFor = (width: number, height: number) => Math.min(LARGEST, Math.max(0.55, Math.min(width / DEVICE.width, height / DEVICE.height)));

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
    : "0 2px 6px #0e181414, 0 24px 48px -16px #0e181433, 0 60px 90px -40px #0e181440";

/** The phone, showing the current page, at `scale`: its screen is as many points as the real one's at any. */
function Phone(props: { scale: number }) {
  frameReady.set(false);
  phoneSections.set([]);
  // The frame loads once, at the page shown then; it is told of the next ones.
  const address = signal("");
  const load = () => {
    if (phoneLoads) address.set(untracked(() => frameAddress(route())));
  };
  const wait = settle();
  if (wait) {
    const timer = setTimeout(load, wait);
    cleanup(() => clearTimeout(timer));
  } else load();
  effect(() => {
    const id = route();
    if (untracked(frameReady)) showInFrame(id);
  });
  return (
    <View style={{ width: DEVICE.width * props.scale, height: DEVICE.height * props.scale }}>
      <View
        class="absolute left-0 top-0"
        style={{ ...DEVICE, padding: EDGE, transformOrigin: "0% 0%", transform: [{ scale: props.scale }] }}
      >
        <View class="absolute inset-0" style={{ borderRadius: CORNER + EDGE, boxShadow: shadow() }} />
        {/* Its corners end under the body's border. */}
        <View class="flex-1 overflow-hidden" style={{ borderRadius: CORNER - 4, backgroundColor: site().ground }}>
          <PhoneScreen
            address={address()}
            label={`${titleOf(pageById(route()))} on a phone`}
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

/** The page's sections, numbered: the one the phone is scrolled to filled, each pressed to scroll it there. */
function Sections() {
  // A step off the page's ground in either appearance.
  const fill = () => (scheme() === "dark" ? site().raised : site().inset);
  return (
    <View accessibilityLabel="On this page" class="gap-0.5 -mx-3">
      {(() =>
        phoneSections().map((title, i) => {
          const here = () => phoneSection() === i;
          return (
            <View
              class={`h-9 flex-row items-center rounded-lg px-3 ${focusRing}`}
              role="link"
              accessibilityLabel={title}
              style={{ cursor: "pointer", backgroundColor: here() ? fill() : "#00000000" }}
              hoverStyle={{ backgroundColor: here() ? fill() : site().hover }}
              onPress={() => scrollPhone(i)}
            >
              <Text class="w-7 font-mono tabular-nums" style={{ color: site().faint, fontSize: 11 }}>{String(i + 1).padStart(2, "0")}</Text>
              <Text class="flex-1 truncate" style={{ color: here() ? site().ink : site().muted, fontSize: 14, fontWeight: here() ? "550" : "400" }}>{title}</Text>
            </View>
          );
        }))()}
    </View>
  );
}

/** The least room around the phone on its stage, and what the switch takes in the corner. */
const AROUND = 40;
const CORNER_SWITCH = { width: 190, height: 64 };

/** The phone in the middle of a ground of its own, `width` by `height`, lit behind it. `corner`: the switch is in its corner. */
function Stage(props: { width: number; height: number; corner?: boolean }) {
  // Under the switch where a phone as tall as the stage would reach it.
  const over = () => {
    const wide = DEVICE.width * scaleFor(props.width - 2 * AROUND, props.height - 2 * AROUND);
    return props.corner && (props.width - wide) / 2 < CORNER_SWITCH.width ? CORNER_SWITCH.height : AROUND;
  };
  const scale = () => scaleFor(props.width - 2 * AROUND, props.height - over() - AROUND);
  const groundIn = arrive({ rise: 0 });
  const phoneIn = arrive({ rise: 40, scale: 0.96, delay: 60 });
  return (
    <View
      class="items-center justify-center overflow-hidden"
      style={{
        width: props.width,
        height: Math.max(props.height, DEVICE.height * scale() + over() + AROUND),
        paddingTop: over(),
        paddingBottom: AROUND,
      }}
    >
      <View class="absolute inset-0" style={groundIn}>
        <Ground />
      </View>
      <View style={phoneIn}>
        <Phone scale={scale()} />
      </View>
      <If when={props.corner}>
        <View class="absolute" style={{ top: 20, right: 24 }} sharedElement={switchKey()} sharedTransition={GLIDE}>
          <ViewportSwitch />
        </View>
      </If>
    </View>
  );
}

/** The column of what the page says, beside the stage, and the least the stage is beside it. */
const INFO = 380;
const STAGE = 380;

/**
 * A page with the phone out, from the header to the window's bottom, `left` from its start: the page's head
 * (`children`) and its sections in a column, `foot` at the column's end, and the phone on its stage, whole in the
 * window, so a sheet at its bottom is in sight. Where the two do not fit side by side the stage is under the head.
 * `alone`: the stage is all there is.
 */
export function PhonePane(props: { left: number; alone?: boolean; foot?: JSX.Element; children?: JSX.Element }) {
  const width = () => windowSize().width - props.left;
  const height = () => windowSize().height - headerHeight();
  const beside = computed(() => props.alone || width() >= INFO + STAGE);
  const footIn = arrive({ rise: 8, delay: 120 });
  return (
    <>
      {beside() ? (
        <View class="flex-1 flex-row">
          <If when={!props.alone}>
            <View style={{ width: INFO, borderRightWidth: 1, borderColor: site().line, backgroundColor: site().ground }}>
              <Scroll class="flex-1">
                <View class="gap-8 px-10 pb-8" style={{ paddingTop: pageTop() - 4 }}>
                  {props.children}
                  <If when={phoneSections().length > 1}>
                    <Sections />
                  </If>
                </View>
              </Scroll>
              <View class="mx-10 py-5" style={{ borderTopWidth: 1, borderColor: site().line, ...footIn }}>{props.foot}</View>
            </View>
          </If>
          <Scroll class="flex-1">
            <Stage width={width() - (props.alone ? 0 : INFO)} height={height()} corner />
          </Scroll>
        </View>
      ) : (
        <Scroll class="flex-1" style={{ backgroundColor: site().ground }}>
          <View style={{ paddingHorizontal: pagePadding(), paddingTop: pageTop(), paddingBottom: 32 }}>
            {props.children}
            <View class="absolute" style={{ top: pageTop() - SWITCH_RISE, right: pagePadding() }} sharedElement={switchKey()} sharedTransition={GLIDE}>
              <ViewportSwitch />
            </View>
          </View>
          <Stage width={width()} height={height()} />
          <View style={{ paddingHorizontal: pagePadding(), paddingVertical: 24 }}>{props.foot}</View>
        </Scroll>
      )}
    </>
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
      style={{ height: safeArea().top, paddingLeft: 48, paddingRight: 30, backgroundColor: phoneGround() }}
      accessibilityElementsHidden
    >
      <Text style={{ fontFamily: DISPLAY, color: site().ink, fontSize: 16, fontWeight: "600", letterSpacing: -0.2 }}>9:41</Text>
      <View class="flex-row items-center gap-1.5">
        <SiteGlyph icon={SIGNAL} size={17} class={ink(site().ink)} />
        <SiteGlyph icon={Wifi} size={17} class={ink(site().ink)} />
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
