// The gallery's page layout. The page's own words (its head, the sections'
// headings, the scenes' captions) and the frames around the scenes are the
// site's, in its colors and Figtree, as the home page's; what stands inside a
// scene is the library's, on the theme's background, so a preset or a token
// edit recolors the demos and never the page around them.

import { effect, Text, View, type JSX, type ViewRef, windowSize } from "nsh";
import { ThemeScope } from "nsh-ui";
import { route } from "../router";
import { pageKind } from "./kinds";
import { canPreview, framed, markSection, previewing } from "../preview";
import { headerHeight, narrow, pageScroll, SWITCH_RISE } from "./screen";
import { LargeTitle } from "./phone-app";
import { ViewportSwitch } from "./phone";
import { ExampleCode, type Source } from "./example-code";
import { DISPLAY, site } from "./site";
import { Kicker } from "./site-ui";
import { Ground, type Landscape, Scenery } from "./ground";
import { arrive, GLIDE, shared, switchKey } from "./viewport-motion";
import { numberOf } from "../theme";

/**
 * A page: a short line (the component's kind on a component's page), its
 * title and one sentence under it, then its sections. On the phone
 * (`preview.ts`) the two are apart: the head stays on the page, the sections
 * are on the phone's screen.
 */
export function Page(props: { title: string; description: string; eyebrow?: string; children?: JSX.Element }) {
  return (
    <View style={{ gap: framed() ? 28 : narrow() ? 40 : 56 }}>
      <If when={framed()}>
        <SectionMark title="Overview" />
        {/* A page that opens with a heading keeps the sections' gap under its title. */}
        <LargeTitle class={props.eyebrow === "Components" ? "-mb-3" : ""}>{props.title}</LargeTitle>
      </If>
      <If when={!framed()}>
        <PageHead title={props.title} description={props.description} eyebrow={props.eyebrow} />
      </If>
      <If when={!previewing()}>{props.children}</If>
    </View>
  );
}

function PageHead(props: { title: string; description: string; eyebrow?: string }) {
  const kicker = () => (props.eyebrow === "Components" ? pageKind(route()) : props.eyebrow);
  const size = () => (narrow() ? 32 : 40);
  const leadIn = arrive({ rise: 0, delay: 80 });
  return (
    <View class="gap-4">
      <If when={kicker()}>
        <View class="self-start" sharedElement={shared("kicker")} sharedTransition={GLIDE}>
          <Kicker>{kicker()!}</Kicker>
        </View>
      </If>
      <View class="gap-3">
        <Text
          class="self-start"
          sharedElement={shared("title")}
          sharedTransition={GLIDE}
          style={{
            fontFamily: DISPLAY,
            color: site().ink,
            fontSize: size(),
            lineHeight: Math.round(size() * 1.1),
            fontWeight: "650",
            letterSpacing: -size() * 0.03,
          }}
        >
          {props.title}
        </Text>
        <Text style={{ ...leadIn, color: site().muted, fontSize: previewing() ? 15 : narrow() ? 15.5 : 16.5, lineHeight: narrow() || previewing() ? 24 : 27, maxWidth: 600 }}>
          {props.description}
        </Text>
      </View>
      {/* The phone's pane places its own, where this one was. */}
      <If when={canPreview() && !previewing()}>
        <View class="absolute right-0" style={{ top: -SWITCH_RISE }} sharedElement={switchKey()} sharedTransition={GLIDE}>
          <ViewportSwitch />
        </View>
      </If>
    </View>
  );
}

/** On the phone: where a section starts for the list beside it, a little over its heading. It takes no room. */
function SectionMark(props: { title: string }) {
  return <View ref={markSection(props.title)} class="absolute left-0 h-px w-px" style={{ top: -12 }} />;
}

/**
 * A section: a heading, a sentence, and what it shows. On the phone the heading alone, as an app heads a group: the
 * sentences are about the API and the keyboard, and the desktop's page has them. `desktop`: a section for that page alone (what
 * a phone shows nothing of).
 */
export function Section(props: { title: string; description?: string; desktop?: boolean; children?: JSX.Element; class?: string }) {
  if (framed()) {
    if (props.desktop) return null;
    return (
      <View class={`gap-3 ${props.class ?? ""}`}>
        <SectionMark title={props.title} />
        <Text class="px-4 text-foreground" style={{ fontSize: 20, lineHeight: 25, fontWeight: "600", letterSpacing: -0.4 }}>
          {props.title}
        </Text>
        {props.children}
      </View>
    );
  }
  return (
    <View class={`gap-6 ${props.class ?? ""}`} style={arrive({ rise: 20, delay: 80 })}>
      <View class="gap-2">
        <Text
          style={{ fontFamily: DISPLAY, color: site().ink, fontSize: 22, lineHeight: 28, fontWeight: "600", letterSpacing: -0.5 }}
        >
          {props.title}
        </Text>
        <If when={props.description}>
          <Text style={{ color: site().muted, fontSize: 14.5, lineHeight: 23, maxWidth: 620 }}>{props.description!}</Text>
        </If>
      </View>
      {props.children}
    </View>
  );
}

/** A group's corner on the phone. */
const GROUP_RADIUS = 16;

/** What draws the page's background itself is on a group here: it takes the group's, as it does in a Card. */
const grouped = { "calendar-background": "#00000000", "field-separator-content-background": "var(--card)" };

/** A Card that is a phone's whole group: the group has the corner, and the page under it the contrast. */
const flush = { ...grouped, "card-border": "#00000000", "card-shadow": 0, "card-radius": "0px", "card-padding": "16px", "card-gap": "20px" };

/** A Card within a group's padding. */
const flat = { ...flush, "card-padding": "0px" };

/**
 * A scene's caption on the phone: none with code in it (a prop, a class, a value), without the tokens a sentence ends
 * with, and starting as a sentence does, except with a size's name.
 */
const phoneCaption = (label?: string) => {
  const said = label?.replace(/ \([^)]*[-\d][^)]*\)$/, "");
  if (!said || /[={[]|[a-z][A-Z]|[a-z]\.[a-z]|\b[a-z]+-\d|^[a-z]+-[a-z]+\b/.test(said)) return undefined;
  return /^(xs|sm|md|lg)\b/.test(said) ? said : said[0].toUpperCase() + said.slice(1);
};

/** A panel's padding: on the phone the group's, so its content starts where the headings do. */
export const pad = (classes: string) => (framed() ? "p-4" : classes);

/** The classes of a panel's own edge (`rounded-xl border border-border`): none on the phone, where its scene is the edge (`phone="flush"`). */
export const edge = (classes: string) => (framed() ? "" : classes);

/** A panel of the page itself, outside any scene: with its edge, or a group on the phone. */
export const panel = () => (framed() ? "overflow-hidden rounded-[16px] bg-card" : "rounded-xl border border-border");

/** The scenes' frame: its corner, and a soft neutral shadow under its edge. */
const RADIUS = 14;
const SHADOW = "0 1px 2px #0000000a, 0 4px 16px -8px #00000014";

/**
 * A scene: the components on the theme's background (or the class a page gives it), in the site's frame (a
 * hairline, a soft shadow), with its caption (`label`) in the frame's foot. The ground is plain unless the scene
 * asks for the dots (`texture`).
 * `hero` is the large one at the top of a component page.
 *
 * With `code` the scene is an example: as wide as the page, its caption over the frame and its source in the foot
 * (`ExampleCode`). On the phone, an app's screen, there is no code.
 */
export function Demo(props: {
  children?: JSX.Element;
  class?: string;
  hero?: boolean;
  label?: string;
  row?: boolean;
  /**
   * The scene's source, `samples.<name>` of the page's file in `samples/`, which `website/scripts/samples.ts` writes
   * from this very element, and its Rust from `tests/samples/`: a new or changed example is followed by writing its
   * Rust there and running it.
   */
  code?: Source;
  /**
   * What stands in for the scene's frame on the phone, where a frame around a card around a field would leave the
   * field no room. `"flush"`: the content is one panel (a Card, a list with an edge: `edge`) and becomes the group.
   * `"flat"`: a group with its padding, any Card in it without an edge or padding of its own.
   * `"backed"`: one translucent surface (an alert's tint) on the page, over the groups' color rather than the page's.
   * `"bare"`: it is surfaces of its own (alerts, several cards) and stands on the page.
   */
  phone?: "flush" | "flat" | "bare" | "backed";
  /**
   * The scene's ground: plain (the default), or the phone's stage's, tinted with faint dots (`Ground`). Only for a lone
   * floating element (a tooltip, a popover, one control): anything with rows or edges of its own stays on the plain one.
   * A landscape (`coast`, `valley`) is for what is glass, which shows on nothing plain.
   */
  texture?: "dots" | Landscape;
  /** The side of the landscape this scene shows, where two scenes side by side share one. */
  half?: "left" | "right";
  /**
   * Told whether the scene's top is in the window (below the header), as the page scrolls: a scene holding a layer
   * open shows it only then, so the layer never stays at the window's edge or over the header.
   */
  inView?: (shown: boolean) => void;
}) {
  let sceneRef: ViewRef | undefined;
  const landscape = () => (props.texture === "dots" ? undefined : props.texture);
  if (props.inView) {
    const report = props.inView;
    effect(() => {
      pageScroll();
      const height = windowSize().height;
      sceneRef?.measure().then((m) => {
        if (m) report(m.pagePosition.y > (framed() ? 90 : headerHeight() - 16) && m.pagePosition.y < height - 64);
      });
    });
  }
  if (framed()) {
    const { phone } = props;
    const onPage = phone === "bare" || phone === "backed";
    const caption = () => phoneCaption(props.label);
    const scene = () => (
      <View
        class={`items-center justify-center ${
          onPage ? (phone === "backed" ? "overflow-hidden bg-card" : "") : `overflow-hidden bg-card ${phone === "flush" ? "" : props.hero ? "min-h-[132px] px-4 py-6" : "min-h-[76px] p-4"}`
        } ${props.row ? "flex-row flex-wrap content-center gap-3" : "gap-3"} ${onPage ? "items-stretch" : (props.class ?? "")}`}
        style={{ borderRadius: phone === "bare" ? 0 : phone === "backed" ? numberOf("alert-radius") : GROUP_RADIUS }}
      >
        <If when={props.texture === "dots"}>
          <Ground />
        </If>
        <If when={landscape()}>
          <Scenery name={landscape()!} half={props.half} />
        </If>
        {props.children}
      </View>
    );
    return (
      <View ref={(r: ViewRef) => (sceneRef = r)} class="gap-2">
        {onPage ? scene() : <ThemeScope tokens={phone === "flush" ? flush : phone === "flat" ? flat : grouped}>{scene()}</ThemeScope>}
        <If when={caption()}>
          <Text class="px-4 text-muted-foreground" style={{ fontSize: 13, lineHeight: 18 }}>
            {caption()!}
          </Text>
        </If>
      </View>
    );
  }
  const s = () => site();
  // Inside the edge: the fills turn with the frame's corners.
  const inner = RADIUS - 1;
  const arriving = props.hero ? arrive({ rise: 24, delay: 40 }) : undefined;
  const { code } = props;
  const foot = () => code !== undefined || !!props.label;
  const frame = () => (
    <View
      class={code === undefined ? "flex-1 min-w-[240px]" : "w-full"}
      style={{ ...arriving, borderRadius: RADIUS, borderWidth: 1, borderColor: s().border, boxShadow: SHADOW, backgroundColor: s().band }}
      ref={(r: ViewRef) => (sceneRef = r)}
    >
      <View
        class={`${code === undefined ? "flex-1" : ""} items-center justify-center bg-background ${
          props.hero ? `min-h-[216px] ${narrow() ? "p-5" : "px-10 py-12"}` : `min-h-[148px] ${narrow() ? "p-4" : "p-7"}`
        } ${props.row ? "flex-row flex-wrap content-center gap-3" : "gap-4"} ${props.class ?? ""}`}
        style={{
          borderTopLeftRadius: inner,
          borderTopRightRadius: inner,
          borderBottomLeftRadius: foot() ? 0 : inner,
          borderBottomRightRadius: foot() ? 0 : inner,
        }}
      >
        <If when={props.texture === "dots"}>
          <Ground radius={inner} bottom={foot() ? 0 : inner} />
        </If>
        <If when={landscape()}>
          <Scenery name={landscape()!} half={props.half} radius={inner} bottom={foot() ? 0 : inner} />
        </If>
        {props.children}
      </View>
      <If when={code !== undefined}>
        <ExampleCode source={code!} radius={inner} />
      </If>
      <If when={code === undefined && props.label}>
        <View
          class="justify-center"
          style={{
            minHeight: 40,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderTopWidth: 1,
            borderColor: s().line,
            borderBottomLeftRadius: inner,
            borderBottomRightRadius: inner,
          }}
        >
          <Text style={{ color: s().muted, fontSize: 12.5, lineHeight: 18 }}>{props.label!}</Text>
        </View>
      </If>
    </View>
  );
  if (code === undefined || !props.label) return frame();
  return (
    <View class="w-full gap-2.5">
      <Text style={{ color: s().ink, fontSize: 14, lineHeight: 20, fontWeight: "500" }}>{props.label}</Text>
      {frame()}
    </View>
  );
}

/** Scenes one under the other, each as wide as the page: their code is. */
export function Demos(props: { children?: JSX.Element }) {
  return <View class={framed() ? "gap-4" : "gap-8"}>{props.children}</View>;
}

/** A small muted caption. */
export function Caption(props: { children: string; class?: string }) {
  return <Text class={`text-xs text-muted-foreground ${props.class ?? ""}`}>{props.children}</Text>;
}

/** A row of a scene: a muted name at the start (above, at phone widths), the components after it. */
export function Row(props: { label: string; children?: JSX.Element; class?: string; labelClass?: string }) {
  return (
    <View class={`${narrow() ? "w-full gap-2" : "flex-row items-center gap-4"} ${props.class ?? ""}`}>
      <Text class={`${narrow() ? "" : "w-20"} text-xs text-muted-foreground ${props.labelClass ?? ""}`}>{props.label}</Text>
      <View class="flex-1 flex-row flex-wrap items-center gap-3">{props.children}</View>
    </View>
  );
}
