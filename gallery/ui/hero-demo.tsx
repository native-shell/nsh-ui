// The home page's hero demo: a "New invoice" sheet on the stage that fills
// itself in, on a loop. It starts as a draft for one customer, ready to
// send; then it clears the customer, types another's name and picks the
// match, picks a due date, slides the amount up, sends, and a note confirms; then
// the theme moves on (the next preset), marked as it goes: its spacing, its
// corners, then its colors (`turn-guides.tsx`). It starts over in it, so a visitor sees the same components restyled without doing a
// thing. Every step is the components' real state, set from timers: a
// press, a drag or a pick by the visitor, or any control under the sheet,
// stops the loop and leaves everything live. It does not play while the
// user asks for less motion, nor while the stage is scrolled out of view.
//
// The sheet and the note are the library's components inside a
// `ThemeScope`, which carries the radius and the light or dark look the
// controls set; the color is the gallery's preset, as everywhere, though the
// loop's is only shown, not saved, until the visitor takes over (`sync.ts`).

import { batch, computed, effect, type JSX, reduceMotion, signal, Text, untracked, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Combobox,
  DatePicker,
  type DatePickerRef,
  Label,
  type SelectItem,
  Slider,
  Switch,
  ThemeScope,
} from "nsh-ui";
import { CircleCheck, Moon, Pause, Play, Sun } from "nsh-icon-lucide";
import { adoptTheme, showPreset } from "../sync";
import { styles } from "../create";
import { cornersFrom, lengthIn } from "../morph";
import { choices, colorPreset, colorPresets, cssColor, currentTheme, evenMeasures, evenTokens, isCorner, onScreen, scheme, screenColor, settle, themeWith, turn, turnAhead, turnHere, turning, WATCHED } from "../theme";
import { toHex } from "./color";
import { Glyph } from "./icons";
import { AmountsCard, CollectedCard, Floating, type Pointer, PresenceCard } from "./hero-cards";
import { COLLECTED, DUE, heroLayout, money, OVERLAP, SPACING, spacingHeight } from "./hero-data";
import { floatShadow, stageFill, windowShadow } from "./stage";
import { keyboardUsed } from "./screen";
import { RollingNumber } from "./rolling-number";
import { presetLabel, PresetSwatches } from "./theme-picker";
import { focusRing } from "./site-ui";
import { ColorMark, CornerMark, CornerMarks, GapGuide, type GuideStep, MARK, PaddingGuides, ThemeName } from "./turn-guides";

const customers: SelectItem[] = [
  { value: "harbor", title: "Harbor & Pine" },
  { value: "halden", title: "Halden Studio" },
  { value: "lumen", title: "Lumen Labs" },
  { value: "northwind", title: "Northwind Rail" },
  { value: "kestrel", title: "Kestrel Health" },
  { value: "orbit", title: "Orbit Freight" },
];

/** The corners the controls offer: sharp, the look's own, round; never rounder than its own when sharp, nor sharper when round. */
const radii: { label: string; made?: { radius: number; bound: (own: number, made: number) => number }; glyph: number }[] = [
  { label: "Sharp corners", made: { radius: 4, bound: Math.min }, glyph: 2 },
  { label: "Default corners", glyph: 4.5 },
  { label: "Round corners", made: { radius: 24, bound: Math.max }, glyph: 7 },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDate = (iso: string) => `${months[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

/** The customer each run's draft starts with: the sheet is ready to send from the first frame. */
const START_CUSTOMER = "lumen";
const START_AMOUNT = 1200;
const END_AMOUNT = 3400;

/** When a run moves the theme on, in milliseconds from its start: the note and the cards are gone. */
const MOVE_ON = 8200;
const isSpacing = (name: string) => SPACING.includes(name);
/** How long the guides' lines take to cross the sheet, in milliseconds. */
const DRAW = 420;
/** How long what has turned can be read, in milliseconds. */
const READ = 300;

/**
 * The demo, `width` points wide; `inView` says whether the stage is on
 * screen; `bare`: without the stage's backdrop and corners (an embed: the
 * website draws them); `pointer`: where the pointer is over the stage, each
 * axis -1 to 1 (the cards around the sheet lean from it).
 */
export function HeroDemo(props: { width: number; inView: boolean; bare?: boolean; pointer?: Pointer }) {
  // The sheet's state, which the loop and the visitor both set.
  const query = signal("");
  const open = signal(false);
  const customer = signal<string[]>([START_CUSTOMER]);
  const due = signal<string | null>(null);
  const dueOpen = signal(false);
  const amount = signal(START_AMOUNT);
  const email = signal(true);
  const sent = signal(false);
  const sending = signal(false);
  const radius = signal(1);
  const look = signal<"light" | "dark" | null>(null);
  // Each run's combobox is a new one: one cleared from outside keeps the text it showed.
  const run = signal(0);
  // The cards around the sheet: who has it open, the month's collections, and whether each is shown.
  const viewing = signal(2);
  const collected = signal(COLLECTED);
  const shown = signal([true, true, true]);
  // The loop clears the calendar's side a moment before it opens it.
  const makeWay = signal(false);

  // What is marked while the theme moves on, and what it was before.
  const marked = signal<"corners" | "color" | null>(null);
  const before = signal({ card: 0, button: 0, field: 0, cardTurns: false, buttonTurns: false, fieldTurns: false, color: "#000000" });
  // The guides over the spacing that changes, and what it was.
  const guides = signal<GuideStep>("none");
  const spacingBefore = signal({ padding: 0, gap: 0, paddingTurns: false, gapTurns: false });
  const buttonHeight = signal(32);
  turnHere();

  // The theme's name beside the sheet, whoever chose it: the last one goes before the next one comes.
  const theme = () => ({ name: presetLabel(), line: styles.find((s) => s.id === choices().style)?.line ?? "" });
  const named = signal(untracked(theme));
  const nameShown = signal(false);
  effect(() => {
    const next = theme();
    nameShown.set(false);
    const timer = setTimeout(() => batch(() => (named.set(next), nameShown.set(true))), MARK);
    return () => clearTimeout(timer);
  });

  const playing = signal(!untracked(reduceMotion) && !untracked(keyboardUsed));
  let ownPreset = untracked(colorPreset);
  let noteTimer: number | undefined;
  let dueField: DatePickerRef | undefined;

  /** The visitor took over: the loop stops where it is, and closes what it opened. */
  const takeOver = () => {
    if (!playing()) return;
    adoptTheme();
    batch(() => {
      playing.set(false);
      open.set(false);
      dueOpen.set(false);
      makeWay.set(false);
      shown.set([true, true, true]);
    });
  };

  const reset = () =>
    batch(() => {
      run.set(run() + 1);
      query.set("");
      open.set(false);
      customer.set([START_CUSTOMER]);
      due.set(null);
      dueOpen.set(false);
      amount.set(START_AMOUNT);
      sent.set(false);
      sending.set(false);
      viewing.set(2);
      collected.set(COLLECTED);
    });

  const showNote = (ms: number) => {
    clearTimeout(noteTimer);
    sent.set(true);
    collected.set(Math.min(DUE, collected() + amount()));
    noteTimer = setTimeout(() => sent.set(false), ms);
  };

  // Not playing from the start (less motion, the keyboard in use): the sheet as the loop leaves it.
  if (!untracked(playing)) {
    customer.set(["harbor"]);
    due.set("2026-12-12");
    amount.set(END_AMOUNT);
    viewing.set(3);
    collected.set(COLLECTED + END_AMOUNT);
  }

  // A key pressed anywhere stops it: the loop's popups take the focus as they open.
  effect(() => {
    if (keyboardUsed()) untracked(takeOver);
  });

  // A choice of preset made anywhere else (the header's Theme menu) stops the loop too.
  effect(() => {
    const p = colorPreset();
    if (p !== ownPreset) untracked(takeOver);
  });

  // The loop, while it plays and the stage is in view.
  effect(() => {
    if (!playing() || !props.inView) return;
    const timers: number[] = [];
    const at = (ms: number, step: () => void) => timers.push(setTimeout(step, ms));
    const loop = () => {
      timers.length = 0;
      reset();
      // The cards come back one after another (from the second run: the first starts with them).
      [0, 1, 2].forEach((i) => at(250 + i * 110, () => shown.set(shown().map((v, j) => (j === i ? true : v)))));
      // A new combobox for the cleared field, as at a reset.
      at(500, () => batch(() => (run.set(run() + 1), customer.set([]), open.set(true))));
      ["H", "Ha", "Har"].forEach((q, i) => at(800 + i * 170, () => query.set(q)));
      at(1700, () => batch(() => (customer.set(["harbor"]), open.set(false), query.set(""))));
      at(2000, () => viewing.set(3));
      at(2050, () => makeWay.set(true));
      at(2300, () => dueOpen.set(true));
      at(3200, () => due.set("2026-12-12"));
      at(3500, () => batch(() => (dueOpen.set(false), makeWay.set(false))));
      // Closing, the calendar gives its field the focus: nobody is there, and its ring would stay through the run.
      at(3550, () => dueField?.node.blur());
      for (let i = 1; i <= 8; i++) at(3900 + i * 70, () => amount.set(START_AMOUNT + ((END_AMOUNT - START_AMOUNT) * i) / 8));
      at(5000, () => sending.set(true));
      at(5200, () => batch(() => (sending.set(false), showNote(2600))));
      // The cards leave before the theme moves on, and come back in it.
      [0, 1, 2].forEach((i) => at(7550 + i * 110, () => shown.set(shown().map((v, j) => (j === i ? false : v)))));
      at(MOVE_ON, moveOn);
    };
    // The next preset: its spacing first, then its corners, both ahead of it, then the preset with its colors.
    const moveOn = () => {
      const i = colorPresets.findIndex((p) => p.id === colorPreset());
      const next = colorPresets[(i + 1) % colorPresets.length].id;
      const choose = () => {
        ownPreset = next;
        showPreset(next);
      };
      // A phone has no room for the marks.
      if (phone()) {
        turn(choose, WATCHED);
        at(WATCHED.ms + READ, loop);
        return;
      }
      const [from, to] = [cornersIn(onScreen()), cornersIn(themeWith(next))];
      before.set({
        ...from,
        cardTurns: from.card !== to.card,
        buttonTurns: from.button !== to.button,
        fieldTurns: from.field !== to.field,
        color: primary(),
      });
      const [was, comes] = [spacingIn(onScreen()), spacingIn(themeWith(next))];
      spacingBefore.set({ ...was, paddingTurns: was.padding !== comes.padding, gapTurns: was.gap !== comes.gap });
      let ms = 0;
      if (spacingBefore().paddingTurns || spacingBefore().gapTurns) {
        guides.set("lines");
        at((ms += DRAW), () => guides.set("bands"));
        at((ms += MARK + READ), () => batch(() => (guides.set("turning"), turnAhead(next, isSpacing, WATCHED))));
        at((ms += WATCHED.ms + READ), () => guides.set("gone"));
        at((ms += MARK), () => guides.set("none"));
      }
      // Corners chosen under the sheet stay through every preset.
      if (radius() === 1 && (before().cardTurns || before().buttonTurns)) {
        at(ms, () => marked.set("corners"));
        at((ms += MARK), () => turnAhead(next, (name) => isSpacing(name) || isCorner(name), WATCHED));
        at((ms += WATCHED.ms + READ), () => marked.set(null));
      }
      // Under the button, where its corners' label was.
      at((ms += MARK), () => marked.set("color"));
      at((ms += MARK), () => turn(choose, WATCHED));
      at((ms += WATCHED.ms + READ), () => marked.set(null));
      at((ms += MARK), loop);
    };
    untracked(loop);
    return () => {
      for (const t of timers) clearTimeout(t);
      untracked(() => {
        batch(() => (open.set(false), dueOpen.set(false), makeWay.set(false), marked.set(null), guides.set("none")));
        settle();
      });
    };
  });

  /** The corners of the sheet, its buttons and its fields in `theme`, in points: a capsule's are half its height. */
  const cornersIn = (theme: ReturnType<typeof onScreen>) => ({
    card: lengthIn(theme, "card-radius"),
    button: Math.min(lengthIn(theme, "button-radius"), buttonHeight() / 2),
    field: Math.min(lengthIn(theme, "input-radius"), buttonHeight() / 2),
  });
  /** The sheet's spacing in `theme`, in points. */
  const spacingIn = (theme: ReturnType<typeof onScreen>) => ({ padding: lengthIn(theme, "card-padding"), gap: lengthIn(theme, "card-gap") });
  /** Half of what the sheet is lower by than in the roomiest preset: left over and under it, so that the page around the stage stands still. */
  const spare = () => {
    const heightIn = (theme: ReturnType<typeof onScreen>) => spacingHeight((name) => lengthIn(theme, name));
    return Math.max(0, tallest() - heightIn(onScreen())) / 2;
  };
  const tallest = computed(() => Math.max(...colorPresets.map((p) => spacingHeight((name) => lengthIn(themeWith(p.id), name)))));
  /** The primary color on screen. */
  const primary = () => {
    const color = screenColor("primary", look() ?? scheme());
    return color ? toHex(color) : "#000000";
  };

  const layout = () => heroLayout(props.width);
  const phone = () => layout().phone;
  /** The corners chosen under the sheet; none, and the preset's own show. */
  const corners = (): Record<string, string> => {
    const { made } = radii[radius()];
    return made ? cornersFrom(currentTheme(), made.radius, made.bound) : {};
  };
  const gapStep = (): GuideStep => (spacingBefore().gapTurns ? guides() : "none");
  const fieldMarked = () => marked() === "corners" && before().fieldTurns;
  const sheetWidth = () => layout().sheet;
  const cards = () => layout().cards;
  // The calendar opens beside the sheet, on its left: the cards there make way.
  const leftShown = (i: number) => shown()[i] && !((dueOpen() || makeWay()) && room());
  const matches = () => customers.filter((c) => c.title.toLowerCase().includes(query().toLowerCase()));
  // Beside the sheet where the stage has room for a popup (the calendar, the note), over it where not.
  const room = () => (props.width - sheetWidth()) / 2 - 32 >= 300;
  // What the loop types shows where the field's placeholder is, in the text's color: an input
  // shows its query only while it has the focus, and the loop never takes the visitor's.
  const typing = () => playing() && open() && query() !== "";
  const customerName = () => customers.find((c) => c.value === customer()[0])?.title ?? "the customer";

  return (
    <View
      class="items-center overflow-hidden"
      style={{
        borderRadius: props.bare ? 0 : phone() ? 20 : 28,
        paddingTop: phone() ? 24 : 40,
        paddingBottom: phone() ? 20 : 28,
        paddingHorizontal: 12,
        ...(props.bare ? {} : stageFill()),
      }}
    >
      {/* A new scope for new measures (the density, an edit): one given new ones in place does not pass them on. */}
      <Each of={[JSON.stringify(evenMeasures())]}>
        {() => (
      <ThemeScope tokens={{ ...evenTokens({}, SPACING), ...corners() }} appearance={look()} class="relative" style={{ marginTop: spare(), marginBottom: 20 + spare() }}>
        <Card style={{ width: sheetWidth(), boxShadow: windowShadow(), transitionProperty: "all", transitionDuration: turning() ? 0 : 250 }}>
          <CardHeader>
            <CardTitle>
              <Text>New invoice</Text>
            </CardTitle>
            <CardDescription>
              <Text>INV-2042, billed from Northwind Studio</Text>
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-5">
            <GapGuide step={gapStep()} side={layout().side} from={spacingBefore().gap} now={spacingIn(onScreen()).gap} />
            <View class="gap-2">
              <Label>
                <Text>Customer</Text>
              </Label>
              <View>
                <Each of={[run()]}>
                  {() => (
                    <Combobox
                      items={matches()}
                      value={customer()}
                      onChange={(e) => (takeOver(), customer.set(e.value))}
                      query={query()}
                      onQueryChange={(e) => (takeOver(), query.set(e.query))}
                      open={open()}
                      onOpenChange={(e) => (takeOver(), open.set(e.open))}
                      placeholder={typing() ? query() : "Search customers"}
                      inputStyle={typing() ? { placeholderColor: cssColor("foreground") } : undefined}
                      accessibilityLabel="Customer"
                    />
                  )}
                </Each>
                <CornerMark shown={fieldMarked()} radius={cornersIn(onScreen()).field} />
              </View>
            </View>
            <View class={phone() ? "gap-5" : "flex-row gap-4"}>
              <View class="flex-1 gap-2">
                <Label>
                  <Text>Due date</Text>
                </Label>
                <View>
                  <DatePicker
                    ref={(r: DatePickerRef) => (dueField = r)}
                    class="w-full"
                    value={due()}
                    onChange={(e) => (takeOver(), due.set(e.value as string | null))}
                    open={dueOpen()}
                    onOpenChange={(e) => (takeOver(), dueOpen.set(e.open))}
                    placement={room() ? "left" : "bottom"}
                    align={room() ? "center" : "start"}
                    placeholder="Pick a date"
                    accessibilityLabel="Due date"
                  />
                  <CornerMark shown={fieldMarked()} radius={cornersIn(onScreen()).field} />
                </View>
              </View>
              <View class="flex-1 gap-2">
                <View class="flex-row items-center justify-between">
                  <Label>
                    <Text>Amount</Text>
                  </Label>
                  {/* As tall as the label beside it, whose line is its type's size; the wheels need more, for figures that hang below the line. */}
                  <View class="justify-center" style={{ height: parseFloat(evenMeasures()["text-control"]) }}>
                    <RollingNumber text={money(amount())} fontSize={parseFloat(evenMeasures()["text-control"])} lineHeight={20} class="font-medium" />
                  </View>
                </View>
                <View class="h-8 justify-center">
                  <Slider
                    min={0}
                    max={6000}
                    step={50}
                    value={amount()}
                    onChange={(e) => (takeOver(), amount.set(e.value as number))}
                    accessibilityLabel="Amount"
                  />
                </View>
              </View>
            </View>
            <View class="flex-row items-center justify-between gap-4">
              <Label>
                <Text>Email it to the customer</Text>
              </Label>
              <Switch checked={email()} onChange={(e) => (takeOver(), email.set(e.checked))} accessibilityLabel="Email it to the customer" />
            </View>
          </CardContent>
          <CardFooter class="justify-end gap-2">
            <GapGuide step={gapStep()} side={layout().side} from={spacingBefore().gap} now={spacingIn(onScreen()).gap} />
            <View>
              <Button variant="outline" onPress={() => (takeOver(), reset())}>
                <Text>Cancel</Text>
              </Button>
              <CornerMark shown={marked() === "corners" && before().buttonTurns} radius={cornersIn(onScreen()).button} />
            </View>
            <View onLayout={(e) => buttonHeight.set(e.bounds.size.height)}>
              <Button
                loading={sending()}
                disabled={customer().length === 0}
                onPress={() => (takeOver(), showNote(3200))}
              >
                <Text>Send invoice</Text>
              </Button>
              <CornerMarks shown={marked() === "corners" && before().buttonTurns} from={before().button} radius={cornersIn(onScreen()).button} label="under" />
              <ColorMark shown={marked() === "color"} from={before().color} now={primary()} />
            </View>
          </CardFooter>
        </Card>
        <CornerMarks shown={marked() === "corners" && before().cardTurns} from={before().card} radius={cornersIn(onScreen()).card} label="over" />
        <PaddingGuides
          step={spacingBefore().paddingTurns ? guides() : "none"}
          side={layout().side}
          from={spacingBefore().padding}
          now={spacingIn(onScreen()).padding}
        />

        {/* Under the amounts, where the note comes when there is room for it: the name makes way. */}
        <If when={cards() >= 2}>
          <View class="absolute" style={{ left: sheetWidth() + 28, bottom: 36 - spare(), width: layout().side - 52, pointerEvents: "none" }}>
            <ThemeName name={named().name} line={named().line} shown={nameShown() && !(sent() && cards() === 3)} size={cards() === 3 ? 48 : 34} />
          </View>
        </If>

        {/* Around the sheet, over its edges, each at one place on the stage however high the sheet is: who has it open, the amount among the quarter's, the month's collections. */}
        <If when={cards() >= 2}>
          <Floating place={{ right: sheetWidth() - OVERLAP, top: 28 - spare() }} shown={leftShown(0)} from={[-14, 0]} depth={6} pointer={props.pointer ?? null}>
            <PresenceCard count={viewing()} />
          </Floating>
          <Floating place={{ left: sheetWidth() - OVERLAP, top: 52 - spare() }} shown={shown()[1]} from={[14, 0]} depth={9} pointer={props.pointer ?? null}>
            <AmountsCard
              width={cards() === 3 ? 280 : Math.min(260, layout().side - 8)}
              amount={amount()}
              onAmount={(v) => (takeOver(), amount.set(v))}
            />
          </Floating>
        </If>
        <If when={cards() === 3}>
          <Floating place={{ right: sheetWidth() - OVERLAP, bottom: 36 - spare() }} shown={leftShown(2)} from={[-14, 0]} depth={7} pointer={props.pointer ?? null}>
            <CollectedCard width={256} collected={collected()} />
          </Floating>
        </If>

        {/* The note the send leaves: over the sheet's foot at its end, or over the sheet. */}
        <View
          class="absolute"
          style={cards() === 3 ? { left: sheetWidth() - 16, bottom: 18 - spare() } : { left: 0, right: 0, bottom: 72, alignItems: "center" }}
          accessibilityElementsHidden={!sent()}
        >
          <Card
            class="flex-row items-center gap-3 py-3 px-4"
            style={{
              width: Math.min(300, sheetWidth() - 24),
              boxShadow: floatShadow,
              opacity: sent() ? 1 : 0,
              translate: [0, sent() ? 0 : 10],
              transitionProperty: "opacity, translate",
              transitionDuration: 220,
              transitionTimingFunction: "ease-out",
            }}
          >
            <Glyph icon={CircleCheck} size={18} class="text-primary" />
            <View class="flex-1 min-w-0 gap-0.5">
              <CardTitle class="text-sm">
                <Text>{`Invoice sent to ${customerName()}`}</Text>
              </CardTitle>
              <CardDescription class="text-xs">
                <Text>{`${money(amount())}${due() ? `, due ${shortDate(due()!)}` : ""}`}</Text>
              </CardDescription>
            </View>
          </Card>
        </View>
      </ThemeScope>
        )}
      </Each>

      <Controls
        radius={radius()}
        onRadius={(i) => (takeOver(), radius.set(i))}
        look={look() ?? scheme()}
        onLook={(l) => (takeOver(), look.set(l === scheme() ? null : l))}
        playing={playing()}
        onPlay={() => {
          if (playing()) takeOver();
          else {
            ownPreset = colorPreset();
            playing.set(true);
          }
        }}
        phone={phone()}
      />
    </View>
  );
}

// ---------------------------------------------------------------- the controls

/** A square button on the stage's glass, lit while `on`. */
function GlassButton(props: { on?: boolean; label: string; onPress: () => void; children?: JSX.Element }) {
  return (
    <View
      class={`size-7 items-center justify-center rounded-full ${focusRing}`}
      style={{ backgroundColor: props.on ? "#ffffff2e" : "transparent", cursor: "default" }}
      hoverStyle={props.on ? undefined : { backgroundColor: "#ffffff14" }}
      role="button"
      accessibilityLabel={props.label}
      accessibilityState={props.on === undefined ? undefined : { selected: props.on }}
      onPress={props.onPress}
    >
      {props.children}
    </View>
  );
}

const Divider = () => <View style={{ width: 1, height: 18, backgroundColor: "#ffffff26" }} />;

/** Under the sheet, on the glass: the color presets, the radius, light or dark, and the loop's play / pause. */
function Controls(props: {
  radius: number;
  onRadius: (i: number) => void;
  look: "light" | "dark";
  onLook: (l: "light" | "dark") => void;
  playing: boolean;
  onPlay: () => void;
  phone: boolean;
}) {
  const rest = () => (
    <View class="flex-row items-center gap-2">
      <View class="flex-row items-center gap-0.5" role="radiogroup" accessibilityLabel="Corners">
        {radii.map((r, i) => (
          <GlassButton on={props.radius === i} label={r.label} onPress={() => props.onRadius(i)}>
            <View style={{ width: 14, height: 14, borderWidth: 1.5, borderColor: "#ffffff", borderRadius: r.glyph }} />
          </GlassButton>
        ))}
      </View>
      <Divider />
      <View class="flex-row items-center gap-0.5" role="radiogroup" accessibilityLabel="Appearance of the demo">
        <GlassButton on={props.look === "light"} label="Light" onPress={() => props.onLook("light")}>
          <Glyph icon={Sun} size={14} class="text-white" />
        </GlassButton>
        <GlassButton on={props.look === "dark"} label="Dark" onPress={() => props.onLook("dark")}>
          <Glyph icon={Moon} size={14} class="text-white" />
        </GlassButton>
      </View>
      <Divider />
      <GlassButton label={props.playing ? "Pause the demo" : "Play the demo"} onPress={props.onPlay}>
        <Glyph icon={props.playing ? Pause : Play} size={14} class="text-white" />
      </GlassButton>
    </View>
  );
  return (
    <View
      class={props.phone ? "items-center gap-2 rounded-2xl px-3 py-2" : "flex-row items-center gap-3 rounded-full py-1.5 pl-3 pr-1.5"}
      style={{ backgroundColor: "#ffffff14", boxShadow: "inset 0 0 0 1px #ffffff1f", backdropFilter: "blur(12px)" }}
    >
      <PresetSwatches tone="stage" size={18} gap={8} />
      <If when={!props.phone}>
        <Divider />
      </If>
      {rest()}
    </View>
  );
}
