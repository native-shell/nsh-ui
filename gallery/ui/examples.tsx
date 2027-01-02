// A page's examples as a grid of small live cards, and the dialog one opens in: large, with its whole code. For a page
// with many examples of one thing, where each with its code under it (`layout.tsx`'s `Demo`) would leave no overview.
//
// A card holds its example only while it is in or near the window, and keeps its size without it, so a page may have
// any number. The dialog has the page's address with the example's name in it (`router.ts`'s `showExample`).

import { announce, computed, effect, keymap, type Point, safeArea, Scroll, signal, Text, untracked, View, type JSX, type ViewRef, windowSize } from "nsh";
import { Button, Dialog, DialogContent, DialogTitle, ThemeScope } from "nsh-ui";
import { ChevronLeft, ChevronRight, Maximize2 } from "nsh-icon-lucide";
import { framed } from "../preview";
import { addressExample, example, showExample } from "../router";
import { cssColor } from "../theme";
import { ChartScope } from "./chart-scope";
import { Code } from "./code";
import { codeColors, CopyButton, type Source } from "./example-code";
import { SiteGlyph } from "./icons";
import { language } from "./language";
import { LanguageSwitch } from "./language-switch";
import { columnWidth, contentWidth, narrow, pageScroll, topInset } from "./screen";
import { site } from "./site";

/**
 * One example of a chart. `website/scripts/samples.ts` writes `code` from the function `chart` names, a component of the
 * page's own without props.
 */
export interface Example {
  /** What the address calls it: `?example=stacked`. */
  name: string;
  title: string;
  code: Source;
  chart: () => JSX.Element;
  /**
   * The height of what stands with the chart in it (a button, a line of text), which the chart leaves it. What is
   * pressed stands over the chart, where a click does not open the example.
   */
  beside?: number;
  /** A press on the chart itself does something there, so only the title opens the example. */
  pressed?: boolean;
}

const RADIUS = 14;
const SHADOW = "0 1px 2px #0000000a, 0 4px 16px -8px #00000014";
const LIFTED = "0 1px 2px #0000000f, 0 12px 28px -12px #00000033";
export const GAP = 20;
/** A card's title row, and the space around its chart. */
const TITLE = 46;
const PADDING = 16;
/** The height of a chart in a card. */
const SMALL = 208;

/** The columns of a grid of cards: as many as leave a chart 300 points, 3 at most. */
export const columns = () => Math.min(3, Math.max(1, Math.floor((contentWidth(true) + GAP) / (300 + GAP))));

/** `count` cards of one `height`. `card` makes the one at a place, with whether it is in or near the window. */
export function CardGrid(props: { count: number; height: number; card: (at: number, width: number, near: () => boolean) => JSX.Element }) {
  let grid: ViewRef | undefined;
  /** The rows in the window and a window's height around it: a fast scroll finds them drawn. */
  const rows = signal<[number, number]>([0, -1]);
  const look = () =>
    grid?.measure().then((m) => {
      if (!m) return;
      const window = untracked(windowSize).height;
      const row = props.height + GAP;
      const top = -m.pagePosition.y;
      const next: [number, number] = [Math.floor((top - window) / row), Math.floor((top + 2 * window) / row)];
      const now = untracked(rows);
      if (next[0] !== now[0] || next[1] !== now[1]) rows.set(next);
    });
  effect(() => {
    pageScroll();
    windowSize();
    look();
  });
  const width = () => columnWidth(contentWidth(true), columns(), GAP);
  return (
    <View ref={(r: ViewRef) => (grid = r)} class="flex-row flex-wrap" style={{ gap: GAP }} onLayout={look}>
      {Array.from({ length: props.count }, (_, at) => {
        const near = computed(() => {
          const row = Math.floor(at / columns());
          return row >= rows()[0] && row <= rows()[1];
        });
        return <View style={{ width: width(), height: props.height }}>{props.card(at, width(), near)}</View>;
      })}
    </View>
  );
}

/** The frame of a card: the theme's ground, as the chart in it, in the site's edge. */
export const cardFrame = () => ({
  borderRadius: RADIUS,
  borderWidth: framed() ? 0 : 1,
  borderColor: site().border,
  boxShadow: framed() ? undefined : SHADOW,
  backgroundColor: cssColor(framed() ? "card" : "background"),
});
export const cardLift = () => (framed() ? {} : { borderColor: site().input, boxShadow: LIFTED });

/** The focus ring of a card's own, inside its edge. */
export const cardRing = () => ({ boxShadow: `inset 0 0 0 2px ${cssColor("ring").slice(0, 7)}` });

/** Where the mouse was pressed to open an example, which its dialog grows from. */
const pressed = signal<Point | null>(null);
/** Whether a card opened it, rather than the address. */
const fromCard = signal(false);

/** The titles' rows by their example, for the focus to go to one that was opened from the address. */
const openers = new Map<string, ViewRef>();

/**
 * An example in its card: a chart of `height` under its title. The title opens it, and so does a click of the mouse on
 * the chart; a finger there reads the values, as a drag of the mouse may move a part of the chart.
 */
export function ExampleCard(props: { example: Example; height: number; near: () => boolean }) {
  const e = props.example;
  const open = (at: Point | null) => {
    pressed.set(at);
    fromCard.set(true);
    showExample(e.name);
  };
  /** Where the mouse rested before its button went down; none for one that came with its button down. */
  let from: Point | null = null;
  return (
    <View class="flex-1" style={cardFrame()} hoverStyle={cardLift()}>
      <View
        ref={(r: ViewRef) => openers.set(e.name, r)}
        class="flex-row items-center justify-between gap-2"
        style={{ height: TITLE, paddingLeft: PADDING, paddingRight: 14, borderTopLeftRadius: RADIUS - 1, borderTopRightRadius: RADIUS - 1, cursor: "pointer" }}
        focusVisibleStyle={cardRing()}
        role="button"
        accessibilityLabel={`${e.title}, larger and with its code`}
        onPress={(p) => open(p.clickCount > 0 ? p.pagePosition : null)}
      >
        <Text class="flex-1 truncate text-foreground" style={{ fontSize: 14, lineHeight: 20, fontWeight: "500", letterSpacing: -0.1 }}>
          {e.title}
        </Text>
        <SiteGlyph icon={Maximize2} size={13} class="text-muted-foreground" />
      </View>
      <View
        class="justify-end"
        style={{ height: props.height + PADDING, paddingHorizontal: PADDING, paddingBottom: PADDING, cursor: e.pressed ? undefined : "pointer" }}
        onMouseEnter={(m) => (from = m.pressedButton === null ? m.pagePosition : null)}
        onMouseMove={(m) => {
          if (m.pressedButton === null) from = m.pagePosition;
        }}
        onMouseUp={(m) => {
          if (e.pressed || m.button !== "left" || m.pointerType === "touch" || !from) return;
          if (m.position.y < (e.beside ?? 0)) return;
          if (Math.hypot(m.pagePosition.x - from.x, m.pagePosition.y - from.y) < 4) open(m.pagePosition);
        }}
      >
        <If when={props.near()}>
          <Sized example={e} height={props.height} />
        </If>
      </View>
    </View>
  );
}

/** An example, `height` tall with all that is in it. */
function Sized(props: { example: Example; height: number }) {
  const Chart = props.example.chart;
  return (
    <ChartScope height={props.height - (props.example.beside ?? 0)}>
      <Chart />
    </ChartScope>
  );
}

/** The examples as small cards, all of one height. */
export function ExampleGrid(props: { examples: Example[] }) {
  return (
    <CardGrid
      count={props.examples.length}
      height={TITLE + SMALL + PADDING + (framed() ? 0 : 2)}
      card={(at, _, near) => <ExampleCard example={props.examples[at]} height={SMALL} near={near} />}
    />
  );
}

/** An example across the page. */
export function LargeExample(props: { example: Example }) {
  const height = () => (narrow() || framed() ? 260 : 380);
  return (
    <View>
      <ExampleCard example={props.example} height={height()} near={() => true} />
    </View>
  );
}

/** The example the address names, large and with its code, over the page. Its neighbors are a press or an arrow away. */
export function ExampleDialog(props: { examples: Example[] }) {
  const at = () => props.examples.findIndex((e) => e.name === example());
  // What it shows on its way out is what it showed.
  let last = 0;
  const shown = computed(() => {
    if (at() >= 0) last = at();
    return last;
  });
  const open = () => at() >= 0;
  const phone = () => narrow() || framed();
  return (
    <ThemeScope
      tokens={{
        "dialog-presentation": phone() ? 1 : 0,
        "dialog-padding": "0px",
        "dialog-gap": "0px",
        "dialog-close-offset": "18px",
        "dialog-title-font-size": "16px",
        "sheet-radius": "16px",
      }}
    >
      <Dialog
        open={open()}
        // An address opens the page with no control focused, as any page.
        autoFocus={fromCard()}
        pressPosition={pressed()}
        onOpen={addressExample}
        onOpenChange={(e) => {
          if (!e.open) showExample(null);
        }}
        onClose={() => {
          // The focus goes back to the card by itself; from the address there was none.
          const opener = fromCard() ? undefined : openers.get(props.examples[last].name);
          fromCard.set(false);
          pressed.set(null);
          opener?.reveal({ vertical: "center" });
          opener?.focus();
        }}
      >
        <DialogContent
          class="bg-background"
          style={{
            maxWidth: phone() ? undefined : 1040,
            height: phone() ? windowSize().height - topInset() - 12 : Math.min(windowSize().height - 64, 880),
          }}
        >
          <Large examples={props.examples} at={shown()} />
        </DialogContent>
      </Dialog>
    </ThemeScope>
  );
}

function Large(props: { examples: Example[]; at: number }) {
  const go = (by: number) => {
    const { length } = props.examples;
    const next = props.examples[(props.at + by + length) % length];
    showExample(next.name);
    announce(next.title);
  };
  // A chart with the focus takes its own arrows first.
  keymap.bind({ left: () => go(-1), right: () => go(1) }, { when: "notEditing" });
  const wide = () => !narrow() && !framed();
  const height = () => Math.max(180, Math.min(wide() ? 400 : 300, Math.round(windowSize().height * 0.42)));
  const side = () => (wide() ? 24 : 16);
  /** What a sheet pads by over the home bar, where the code's ground goes on. */
  const under = () => (wide() ? 0 : safeArea().bottom);
  const source = () => props.examples[props.at].code;
  const text = () => source()[language()];
  return (
    <>
      <View class="flex-row items-center gap-3" style={{ height: 52, paddingLeft: side(), paddingRight: 52 }}>
        <View class="min-w-0 flex-1 flex-row items-baseline gap-2.5">
          <DialogTitle class="shrink truncate">{props.examples[props.at].title}</DialogTitle>
          <Text class="text-xs tabular-nums text-muted-foreground">{`${props.at + 1} of ${props.examples.length}`}</Text>
        </View>
        <View class="flex-row items-center">
          <Button size="sm" variant="ghost" iconOnly accessibilityLabel="Previous example" onPress={() => go(-1)}>
            <SiteGlyph icon={ChevronLeft} />
          </Button>
          <Button size="sm" variant="ghost" iconOnly accessibilityLabel="Next example" onPress={() => go(1)}>
            <SiteGlyph icon={ChevronRight} />
          </Button>
        </View>
      </View>
      <View style={{ paddingHorizontal: side(), paddingTop: 8, paddingBottom: 20 }}>
        {(() => {
          const shown = props.examples[props.at];
          return <Sized example={shown} height={height()} />;
        })()}
      </View>
      <View class="min-h-0 flex-1 border-t border-border" style={{ backgroundColor: codeColors().bg, marginBottom: -under() }}>
        <View class="flex-row items-center justify-between border-b border-border" style={{ height: 44, paddingLeft: side() - 4, paddingRight: 12 }}>
          <LanguageSwitch />
          <CopyButton text={text()} />
        </View>
        {/* Made again for another example, which starts at its first line. */}
        {(() => {
          const code = text();
          return (
            <Scroll class="flex-1" contentStyle={{ paddingBottom: under() }}>
              <Scroll horizontal contentStyle={{ paddingVertical: 14, paddingHorizontal: side() }}>
                <Code text={code} language={language()} size={13} lineHeight={21} colors={codeColors()} />
              </Scroll>
            </Scroll>
          );
        })()}
      </View>
    </>
  );
}
