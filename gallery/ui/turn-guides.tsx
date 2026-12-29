// What the hero's loop marks as it moves the theme on (`hero-demo.tsx`), as a
// designer marks a drawing: arcs just outside the corners that change, with
// their radius, then the primary color, what it was beside what it is. All of
// it follows the theme on screen, so it moves in the same frame as what it
// marks. Each goes after what it marks, in a view that has its box. Beside them,
// the name of the theme that comes.

import { type JSX, Text, View } from "nsh";
import { DISPLAY, SYSTEM } from "./site";

const RED = "#e5174f";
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
