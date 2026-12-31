// What the hero's loop marks as it moves the theme on (`hero-demo.tsx`), as a
// designer marks a drawing: guides across the sheet with a band over the
// spacing that changes and its amount, arcs just outside the corners that change, with
// their radius, then the primary color, what it was beside what it is. All of
// it follows the theme on screen, so it moves in the same frame as what it
// marks. Each goes after what it marks, in a view that has its box. Beside them,
// the name of the theme that comes.

import { type JSX, Text, View } from "nsh";
import { DISPLAY, SYSTEM } from "./site";

const RED = "#e5174f";
/** The guides while what they measure moves: out of its way. */
const GRAY = "#71717a";
const INK = "#18181b";
/** How far an arc is from its corner, how much of the sides it takes with it, and its line, in points. */
const OFF = 4;
const REACH = 8;
const LINE = 2;

/** How long marks take to come and to go, in milliseconds. */
export const MARK = 200;

/** Marks over what they mark, which come and go. */
function Marks(props: { shown: boolean; children?: JSX.Element }) {
  return (
    <View
      class="absolute inset-0"
      style={{
        pointerEvents: "none",
        opacity: props.shown ? 1 : 0,
        transitionProperty: "opacity",
        transitionDuration: MARK,
        transitionTimingFunction: "ease-out",
      }}
      accessibilityElementsHidden
    >
      {props.children}
    </View>
  );
}

function Pill(props: { color: string; children?: JSX.Element }) {
  return (
    <View
      class="flex-row items-center gap-1"
      style={{ height: 18, paddingHorizontal: 7, borderRadius: 9, backgroundColor: props.color, boxShadow: "0 0 0 1px #ffffff2e, 0 2px 6px #0000002e" }}
    >
      {props.children}
    </View>
  );
}

function PillText(props: { quiet?: boolean; children: string }) {
  return (
    <Text class="tabular-nums" style={{ fontFamily: SYSTEM, fontSize: 11, lineHeight: 18, fontWeight: "600", color: props.quiet ? "#ffffffa6" : "#ffffff" }}>
      {props.children}
    </Text>
  );
}

/** The arc of one corner: a round of the corner's own, cut to the quarter there. */
function Arc(props: { x: "left" | "right"; y: "top" | "bottom"; radius: number }) {
  const size = () => props.radius + OFF + REACH;
  return (
    <View class="absolute overflow-hidden" style={{ [props.x]: -OFF, [props.y]: -OFF, width: size(), height: size() }}>
      <View
        class="absolute"
        style={{ [props.x]: 0, [props.y]: 0, width: size() * 2, height: size() * 2, borderWidth: LINE, borderColor: RED, borderRadius: props.radius + OFF }}
      />
    </View>
  );
}

/**
 * How far a guide has come: its lines cross the sheet, the band between them fills and its amount shows, then both go
 * gray and move with what they measure, and fade as they are (`gone`).
 */
export type GuideStep = "none" | "lines" | "bands" | "turning" | "gone";

/** How far guides stand out of the sheet: over it, at its start (where the stage has room), under it and at its end. */
const OUT = { top: 12, left: 40, bottom: 12, right: 18 };

/**
 * Two lines and the band between them. `box`: where the band is, from what holds it; `along`: the way its lines run,
 * from the amount at their start.
 */
function Guide(props: { step: GuideStep; along: "x" | "y"; box: Record<string, number>; from: number; now: number; delay: number }) {
  const shown = () => props.step !== "none" && props.step !== "gone";
  const turned = () => props.step === "turning" || props.step === "gone";
  const color = () => (turned() ? GRAY : RED);
  const filled = () => props.step === "bands" || turned();
  const x = () => props.along === "x";
  const line = (edge: Record<string, number>) => (
    <View
      class="absolute"
      style={{
        ...(x() ? { left: 0, right: 0, height: 1 } : { top: 0, bottom: 0, width: 1 }),
        ...edge,
        backgroundColor: color(),
        transformOrigin: x() ? "0% 50%" : "50% 0%",
        scale: x() ? [shown() ? 1 : 0, 1] : [1, shown() ? 1 : 0],
        transitionProperty: "scale, background-color",
        // Gone behind the fade, not drawn back.
        transitionDuration: shown() ? 320 : 0,
        transitionDelay: props.step === "lines" ? props.delay : shown() ? 0 : MARK,
        transitionTimingFunction: "ease-out",
      }}
    />
  );
  return (
    <View
      class="absolute"
      style={{ ...props.box, pointerEvents: "none", opacity: shown() ? 1 : 0, transitionProperty: "opacity", transitionDuration: shown() ? 0 : MARK }}
      accessibilityElementsHidden
    >
      <View
        class="absolute inset-0"
        style={{ backgroundColor: color(), opacity: filled() ? 0.2 : 0, transitionProperty: "opacity, background-color", transitionDuration: MARK }}
      />
      {line(x() ? { top: 0 } : { left: 0 })}
      {line(x() ? { bottom: 0 } : { right: 0 })}
      {/* At the lines' start, as wide or as high as nothing, so that it is centered on the band. */}
      <View
        class={`absolute items-center justify-center ${x() ? "h-0" : "w-0"}`}
        style={{
          ...(x() ? { left: 0, top: "50%", translate: ["-100%", 0] } : { top: -9, left: "50%" }),
          opacity: filled() ? 1 : 0,
          transitionProperty: "opacity",
          transitionDuration: MARK,
        }}
      >
        <View class="shrink-0">
          <Pill color={color()}>
            {/* What it was only while it differs: at first the amount alone. */}
            <If when={turned()}>
              <PillText quiet>{`${Math.round(props.from)} →`}</PillText>
            </If>
            <PillText>{`${Math.round(props.now)}`}</PillText>
          </Pill>
        </View>
      </View>
    </View>
  );
}

/** The sheet's border, in points: outside its padding, and the same in every preset. */
const BORDER = 1;

const outLeft = (side: number) => Math.min(OUT.left, side - 60);

/**
 * The sheet's padding, on its four sides: after the sheet, in a view that has its box. The outer lines go over the
 * sheet's border, so that they are on its edge: inside it, the border would show past them.
 */
export function PaddingGuides(props: { step: GuideStep; side: number; from: number; now: number }) {
  const amounts = () => ({ step: props.step, from: props.from, now: props.now });
  const across = () => ({ left: -outLeft(props.side), right: -OUT.right, height: props.now + BORDER });
  const down = () => ({ top: -OUT.top, bottom: -OUT.bottom, width: props.now + BORDER });
  return (
    <>
      <Guide {...amounts()} along="y" box={{ ...down(), left: 0 }} delay={0} />
      <Guide {...amounts()} along="y" box={{ ...down(), right: 0 }} delay={50} />
      <Guide {...amounts()} along="x" box={{ ...across(), top: 0 }} delay={0} />
      <Guide {...amounts()} along="x" box={{ ...across(), bottom: 0 }} delay={100} />
    </>
  );
}

/** The gap over a part of the sheet: the part's first child, so that it is where the gap is on every frame. */
export function GapGuide(props: { step: GuideStep; side: number; from: number; now: number }) {
  return (
    <Guide
      step={props.step}
      from={props.from}
      now={props.now}
      along="x"
      box={{ left: -outLeft(props.side) - BORDER, right: -OUT.right - BORDER, top: -props.now, height: props.now }}
      delay={50}
    />
  );
}

/** The first corner of a control among several that turn alike: the arc alone. */
export function CornerMark(props: { shown: boolean; radius: number }) {
  return (
    <Marks shown={props.shown}>
      <Arc x="left" y="top" radius={props.radius} />
    </Marks>
  );
}

/** The four corners of a box, `radius` now and `from` before, the label over it or under it. */
export function CornerMarks(props: { shown: boolean; from: number; radius: number; label: "over" | "under" }) {
  const now = () => Math.round(props.radius);
  return (
    <Marks shown={props.shown}>
      <Arc x="left" y="top" radius={props.radius} />
      <Arc x="right" y="top" radius={props.radius} />
      <Arc x="left" y="bottom" radius={props.radius} />
      <Arc x="right" y="bottom" radius={props.radius} />
      <View class="absolute" style={props.label === "over" ? { left: 0, top: -28 } : { right: 0, bottom: -22 }}>
        <Pill color={RED}>
          <PillText quiet>{`Radius ${Math.round(props.from)} →`}</PillText>
          <PillText>{`${now()}`}</PillText>
        </Pill>
      </View>
    </Marks>
  );
}

const Swatch = (props: { color: string }) => (
  <View class="rounded-full" style={{ width: 10, height: 10, backgroundColor: props.color, boxShadow: "0 0 0 1px #ffffff66" }} />
);

/** Under what has it, the color it was and the one it is `now`. */
export function ColorMark(props: { shown: boolean; from: string; now: string }) {
  return (
    <Marks shown={props.shown}>
      <View class="absolute" style={{ right: 0, bottom: -22 }}>
        <Pill color={INK}>
          <Swatch color={props.from} />
          <PillText quiet>→</PillText>
          <Swatch color={props.now} />
          <PillText>{props.now}</PillText>
        </Pill>
      </View>
    </Marks>
  );
}

/** The theme's name and a line on its look, in the stage's white. */
export function ThemeName(props: { name: string; line: string; shown: boolean; size: number }) {
  const come = (delay: number) => ({
    opacity: props.shown ? 1 : 0,
    translate: [props.shown ? 0 : -16, 0] as [number, number],
    filter: props.shown ? "blur(0px)" : "blur(6px)",
    transitionProperty: "opacity, translate, filter",
    transitionDuration: props.shown ? 420 : MARK,
    transitionDelay: props.shown ? delay : 0,
    transitionTimingFunction: "ease-out" as const,
  });
  return (
    <View class="items-start gap-1.5" accessibilityElementsHidden>
      <View style={come(60)}>
        <Text style={{ fontFamily: DISPLAY, fontSize: props.size, lineHeight: Math.round(props.size * 1.1), fontWeight: "650", letterSpacing: -props.size * 0.03, color: "#ffffff" }}>
          {props.name}
        </Text>
      </View>
      <View style={come(140)}>
        <Text style={{ fontFamily: SYSTEM, fontSize: 14, lineHeight: 20, color: "#ffffffb3" }}>{props.line}</Text>
      </View>
    </View>
  );
}
