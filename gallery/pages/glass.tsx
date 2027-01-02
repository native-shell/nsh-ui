// The Glass page: a surface over content, every component a theme with glass draws on it, and such a theme. A browser has
// no Liquid Glass, and its flat controls say nothing of it: there the controls are pictures of an iPhone and a Mac.

import { Image, type JSX, platform, signal, Text, View } from "nsh";
import {
  Button,
  ButtonGroup,
  Combobox,
  ContextMenu,
  DatePicker,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Glass,
  HoverCard,
  Popover,
  Select,
  SelectionBar,
  SelectionBarAction,
  Slider,
  Switch,
  ThemeScope,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "nsh-ui";
import iphoneDark from "../pictures/glass-iphone-dark.webp";
import iphoneLight from "../pictures/glass-iphone-light.webp";
import macDark from "../pictures/glass-mac-dark.webp";
import macLight from "../pictures/glass-mac-light.webp";
import { framed } from "../preview";
import samples from "../samples/glass";
import { scheme } from "../theme";
import type { Landscape } from "../ui/ground";
import { Demo, Page, Section } from "../ui/layout";
import { columnWidth, compact, contentWidth, narrow } from "../ui/screen";
import { site } from "../ui/site";
import { TokensSection } from "../ui/tokens";

const cities = [
  { value: "lisbon", title: "Lisbon" },
  { value: "kyoto", title: "Kyoto" },
  { value: "oslo", title: "Oslo" },
  { value: "lima", title: "Lima" },
];

/** A style in the manner of the system's own: glass, controls as round as they are tall, and the system's blue and red. */
const style = {
  glass: 1,
  "button-radius": "9999px",
  "toggle-radius": "9999px",
  "popover-radius": "16px",
  // A field is clear by default, which no landscape lets it be.
  "input-background": { light: "#ffffff", dark: "#0a0a0a" },
  "select-trigger-hover": { light: "#ffffff", dark: "#1f1f1f" },
  primary: { light: "#0088ff", dark: "#0091ff" },
  "primary-foreground": "#ffffff",
  destructive: { light: "#ff383c", dark: "#ff4245" },
};

/** What a scene of one component is given: its caption, its landscape, and the side of it. */
type TileProps = { name: string; note: string; over: Landscape; half?: "left" | "right"; children?: JSX.Element; class?: string };

/** One component on glass, over a landscape. */
const Tile = (props: TileProps) => (
  <Demo label={`${props.name}: ${props.note}`} texture={props.over} half={props.half} row class={`min-h-[200px] ${props.class ?? ""}`}>
    <ThemeScope tokens={style} class="w-full flex-row flex-wrap items-center justify-center gap-3">
      {props.children}
    </ThemeScope>
  </Demo>
);

/** Two tiles side by side where they fit. */
const Pair = (props: { children?: JSX.Element }) => <View class={framed() ? "gap-4" : "flex-row flex-wrap gap-4"}>{props.children}</View>;

/** What opens a popup in these scenes: a piece of glass around a quiet button, which a browser blurs too. */
const Pill = (props: { children?: JSX.Element }) => <Glass class="h-10 flex-row items-center rounded-full p-1">{props.children}</Glass>;

/** A picture `width` wide of a screen `aspect` times as high, in its frame. */
const Screen = (props: { light: typeof macLight; dark: typeof macDark; label: string; width: number; aspect: number; radius: number; bezel?: boolean }) => (
  <View
    style={{
      borderRadius: props.radius,
      borderWidth: props.bezel ? 4 : 0,
      borderColor: scheme() === "dark" ? "#3a3f42" : "#16181a",
      boxShadow: "0 24px 48px -16px #00000059, 0 0 0 0.5px #00000033",
    }}
  >
    <Image
      src={scheme() === "dark" ? props.dark : props.light}
      accessibilityLabel={props.label}
      style={{ width: props.width, height: Math.round(props.width * props.aspect), borderRadius: props.radius - (props.bezel ? 4 : 0) }}
    />
  </View>
);

/** An app on a Mac and on an iPhone, each control on the system's glass: side by side, or one under the other. */
function Screens() {
  const stacked = () => framed() || narrow();
  // The scene's padding and edge off the page's width.
  const room = () => contentWidth() - (stacked() ? 34 : 58);
  const phone = () => (stacked() ? 220 : Math.round(room() * 0.22));
  const mac = () => (stacked() ? room() : room() - phone() - 32);
  return (
    <Demo label="Screenshots, not live controls: a browser draws these flat." texture="dots" class="py-9">
      <View class={`items-center ${stacked() ? "gap-7" : "flex-row gap-6"}`}>
        <Screen light={macLight} dark={macDark} label="A trip planner on a Mac, its controls on Liquid Glass" width={mac()} aspect={820 / 1200} radius={stacked() ? 8 : 12} />
        <Screen light={iphoneLight} dark={iphoneDark} label="The same app on an iPhone" width={phone()} aspect={2622 / 1206} radius={phone() * 0.17} bezel />
      </View>
    </Demo>
  );
}

const controls = [
  { name: "Button", note: "Clear, or tinted with its variant's color." },
  { name: "ButtonGroup", note: "One piece for the whole row." },
  { name: "Toggle", note: "Clear while off, lit while on." },
  { name: "ToggleGroup", note: "One piece, with a capsule on the choice." },
  { name: "Switch", note: "Held, its thumb turns to glass." },
  { name: "Slider", note: "Dragged, its thumb turns to glass." },
];

/** The controls by name, as many abreast as fit. */
function Controls() {
  const columns = () => (framed() || narrow() ? 1 : compact() ? 2 : 3);
  // Under the section's title, which a phone insets.
  const inset = () => (framed() ? 16 : 0);
  return (
    <View class="flex-row flex-wrap" style={{ columnGap: 32, rowGap: 20, paddingHorizontal: inset() }}>
      {controls.map((control) => (
        <View class="gap-1" style={{ width: columnWidth(contentWidth() - 2 * inset(), columns(), 32) }}>
          <Text style={{ color: site().ink, fontSize: 14, lineHeight: 20, fontWeight: "600" }}>{control.name}</Text>
          <Text style={{ color: site().muted, fontSize: 13.5, lineHeight: 20 }}>{control.note}</Text>
        </View>
      ))}
    </View>
  );
}

export function GlassPage() {
  const alerts = signal(true);
  const offline = signal(false);
  const shuffle = signal(true);
  const repeat = signal(false);
  const wifi = signal(true);
  const bluetooth = signal(false);
  return (
    <Page
      eyebrow="Components"
      title="Glass"
      description="A surface that floats over content: Liquid Glass on iOS 26, macOS 26 and Android 13, a blur in a browser and on older systems."
    >
      <Demo code={samples.overview} hero texture="coast">
        <View class="h-[320px] w-full justify-between sm:h-[300px] sm:flex-row sm:items-end">
          <View>
            <Text class="text-4xl font-bold text-white">Lagoon Bay</Text>
            <Text class="text-base font-medium text-white">Friday at nine, four hours by sea</Text>
          </View>
          <Glass class="w-full gap-5 rounded-3xl p-5 sm:w-[300px]">
            <View class="flex-row items-center justify-between">
              <Text class="text-sm font-medium">Weather alerts</Text>
              <Switch checked={alerts()} onChange={(e) => alerts.set(e.checked)} accessibilityLabel="Weather alerts" />
            </View>
            <View class="flex-row items-center justify-between">
              <Text class="text-sm font-medium">Offline map</Text>
              <Switch checked={offline()} onChange={(e) => offline.set(e.checked)} accessibilityLabel="Offline map" />
            </View>
            <Slider defaultValue={60} accessibilityLabel="Zoom" />
          </Glass>
        </View>
      </Demo>

      <If when={platform.os === "web"}>
        <Section
          title="Controls on glass"
          description="Set glass to 1 in the theme and these turn to Liquid Glass, with nothing to change where they are used."
        >
          <Screens />
          <Controls />
        </Section>
      </If>
      <If when={platform.os !== "web"}>
        <Section
          title="Controls on glass"
          description="Set glass to 1 in the theme and these turn to Liquid Glass, with nothing to change where they are used."
        >
          <View class="gap-4">
            <Pair>
              <Tile name="Button" note="its color tints the glass" over="coast" half="left">
                <Button>Save</Button>
                <Button variant="secondary">Later</Button>
                <Button variant="outline">Edit</Button>
                <Button variant="destructive">Delete</Button>
              </Tile>
              <Tile name="ButtonGroup" note="one piece of glass for the row" over="coast" half="right">
                <ButtonGroup accessibilityLabel="Page">
                  <Button variant="outline" iconOnly icon="chevron-left" accessibilityLabel="Previous" />
                  <Button variant="outline">Today</Button>
                  <Button variant="outline" iconOnly icon="chevron-right" accessibilityLabel="Next" />
                </ButtonGroup>
              </Tile>
            </Pair>
            <Pair>
              <Tile name="Toggle" note="an outline one, as a button" over="valley" half="left">
                <Toggle variant="outline" pressed={shuffle()} onChange={(e) => shuffle.set(e.pressed)}>
                  Shuffle
                </Toggle>
                <Toggle variant="outline" pressed={repeat()} onChange={(e) => repeat.set(e.pressed)}>
                  Repeat
                </Toggle>
              </Tile>
              <Tile name="ToggleGroup" note="one piece of glass for an outline row" over="valley" half="right">
                <ToggleGroup variant="outline" defaultValue={["list"]} accessibilityLabel="View">
                  <ToggleGroupItem value="list">List</ToggleGroupItem>
                  <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
                  <ToggleGroupItem value="map">Map</ToggleGroupItem>
                </ToggleGroup>
              </Tile>
            </Pair>
            <Pair>
              <Tile name="Switch" note="hold one, and its thumb turns to glass" over="coast" half="left">
                <Switch size="lg" checked={wifi()} onChange={(e) => wifi.set(e.checked)} accessibilityLabel="Wi-Fi" />
                <Switch size="lg" checked={bluetooth()} onChange={(e) => bluetooth.set(e.checked)} accessibilityLabel="Bluetooth" />
              </Tile>
              <Tile name="Slider" note="drag it, and its thumb turns to glass" over="coast" half="right">
                <Slider class="w-[220px]" defaultValue={60} accessibilityLabel="Brightness" />
              </Tile>
            </Pair>
          </View>
        </Section>
      </If>

      <Section
        title="Surfaces on glass"
        description="What floats over the page: menus, popovers, lists, the calendar and the selection bar. Open them: in a browser the glass is a blur, on iOS 26 and macOS 26 it is Liquid Glass."
      >
        <View class="gap-4">
          <Pair>
            <Tile name="DropdownMenu and ContextMenu" note={platform.desktop ? "press one, right-click the other" : "press one, hold the other"} over="valley" half="left">
              <Pill>
                <DropdownMenu trigger={<Button variant="ghost">Actions</Button>}>
                  <Actions />
                </DropdownMenu>
              </Pill>
              <ContextMenu
                trigger={
                  <Glass class="h-10 justify-center rounded-full px-4">
                    <Text class="text-sm font-medium">{platform.desktop ? "Right-click me" : "Hold me"}</Text>
                  </Glass>
                }
              >
                <Actions />
              </ContextMenu>
            </Tile>
            <Tile name="Popover and HoverCard" note={platform.desktop ? "press one, hover the other" : "press either"} over="valley" half="right">
              <Pill>
                <Popover trigger={<Button variant="ghost">Details</Button>}>
                  <Trip />
                </Popover>
              </Pill>
              <Pill>
                <HoverCard trigger={<Button variant="ghost">{platform.desktop ? "Hover me" : "Press me"}</Button>}>
                  <Trip />
                </HoverCard>
              </Pill>
            </Tile>
          </Pair>
          <Pair>
            <Tile name="Select and Combobox" note="the list is glass, the field is not" over="coast" half="left">
              <Select class="w-[150px]" items={cities} defaultValue="lisbon" accessibilityLabel="From" />
              <Combobox class="w-[170px]" items={cities} placeholder="To" accessibilityLabel="To" />
            </Tile>
            <Tile name="DatePicker" note="the calendar is glass, the field is not" over="coast" half="right">
              <DatePicker class="w-[220px]" accessibilityLabel="Departure" />
            </Tile>
          </Pair>
          <Tile name="SelectionBar" note="the whole bar" over="valley">
            <View class="h-24 w-full">
              <SelectionBar placement="container" count={3} onClear={() => {}}>
                <SelectionBarAction icon="tag" label="Tags" />
                <SelectionBarAction icon="archive" label="Archive" />
                <SelectionBarAction icon="trash-2" iconOnly variant="destructive" label="Delete" />
              </SelectionBar>
            </View>
          </Tile>
        </View>
      </Section>

      <Section
        title="A theme with glass"
        description="Set it once in the app's theme file, or here for part of a screen. Everything above follows."
      >
        <Demo code={samples.theme} row texture={platform.os === "web" ? "dots" : "coast"}>
          <ThemeScope tokens={{ glass: 1, "button-radius": "9999px" }} class="flex-row flex-wrap items-center gap-3">
            <Button>Save</Button>
            <Button variant="secondary">Cancel</Button>
            <Button variant="destructive">Delete</Button>
            <Popover trigger={<Button variant="outline">Details</Button>}>
              <Text class="text-sm">On glass.</Text>
            </Popover>
          </ThemeScope>
        </Demo>
      </Section>

      <TokensSection prefix="glass" component="Glass" />
    </Page>
  );
}

const Actions = () => (
  <>
    <DropdownMenuItem icon="copy">Duplicate</DropdownMenuItem>
    <DropdownMenuItem icon="archive">Archive</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon="trash-2" variant="destructive">
      Delete
    </DropdownMenuItem>
  </>
);

const Trip = () => (
  <View class="gap-1">
    <Text class="text-sm font-semibold">Lisbon to Kyoto</Text>
    <Text class="text-sm text-muted-foreground">Leaves Friday at nine, one stop on the way.</Text>
  </View>
);
