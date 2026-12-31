// The Glass page: a surface over content, every component a theme with glass draws on it, and such a theme.

import { type JSX, signal, Text, View } from "nsh";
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
import samples from "../samples/glass";
import type { Landscape } from "../ui/ground";
import { Demo, Page, Section } from "../ui/layout";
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
  primary: { light: "#0088ff", dark: "#0091ff" },
  "primary-foreground": "#ffffff",
  destructive: { light: "#ff383c", dark: "#ff4245" },
};

/** One component on glass, over a landscape. */
const Tile = (props: { name: string; note: string; over: Landscape; children?: JSX.Element; class?: string }) => (
  <Demo label={`${props.name}: ${props.note}`} texture={props.over} row class={`min-h-[184px] ${props.class ?? ""}`}>
    <ThemeScope tokens={style} class="w-full flex-row flex-wrap items-center justify-center gap-3">
      {props.children}
    </ThemeScope>
  </Demo>
);

/** Two tiles side by side where they fit. */
const Pair = (props: { children?: JSX.Element }) => <View class="flex-row flex-wrap gap-4">{props.children}</View>;

export function GlassPage() {
  const shuffle = signal(true);
  const repeat = signal(false);
  const wifi = signal(true);
  const bluetooth = signal(false);
  return (
    <Page
      eyebrow="Components"
      title="Glass"
      description="A surface that floats over content: the system's Liquid Glass on iOS 26, macOS 26 and Android 13, a blur elsewhere, the popover's surface where there is no blur."
    >
      <Demo code={samples.overview} hero texture="lagoon">
        <View class="h-[220px] w-full items-center justify-end">
          <Glass class="w-full sm:max-w-[400px] flex-row items-center justify-between rounded-full py-1.5 pl-5 pr-1.5">
            <Text class="text-sm">Write a message</Text>
            <Button class="rounded-full" iconOnly icon="arrow-right" accessibilityLabel="Send" />
          </Glass>
        </View>
      </Demo>

      <Section
        title="Controls on glass"
        description="With glass 1 in the theme these follow, with nothing to change where they are used. In a browser they stay flat."
      >
        <View class="gap-4">
          <Pair>
            <Tile name="Button" note="its color tints the glass" over="meadow">
              <Button>Save</Button>
              <Button variant="secondary">Later</Button>
              <Button variant="outline">Edit</Button>
              <Button variant="destructive">Delete</Button>
            </Tile>
            <Tile name="ButtonGroup" note="one piece of glass for the row" over="lagoon">
              <ButtonGroup accessibilityLabel="Page">
                <Button variant="outline" iconOnly icon="chevron-left" accessibilityLabel="Previous" />
                <Button variant="outline">Today</Button>
                <Button variant="outline" iconOnly icon="chevron-right" accessibilityLabel="Next" />
              </ButtonGroup>
            </Tile>
          </Pair>
          <Pair>
            <Tile name="Toggle" note="an outline one, as a button" over="dusk">
              <Toggle variant="outline" pressed={shuffle()} onChange={(e) => shuffle.set(e.pressed)}>
                Shuffle
              </Toggle>
              <Toggle variant="outline" pressed={repeat()} onChange={(e) => repeat.set(e.pressed)}>
                Repeat
              </Toggle>
            </Tile>
            <Tile name="ToggleGroup" note="one piece of glass for an outline row" over="dawn">
              <ToggleGroup variant="outline" defaultValue={["list"]} accessibilityLabel="View">
                <ToggleGroupItem value="list">List</ToggleGroupItem>
                <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
                <ToggleGroupItem value="map">Map</ToggleGroupItem>
              </ToggleGroup>
            </Tile>
          </Pair>
          <Pair>
            <Tile name="Switch" note="hold one, and its thumb turns to glass" over="lagoon">
              <Switch size="lg" checked={wifi()} onChange={(e) => wifi.set(e.checked)} accessibilityLabel="Wi-Fi" />
              <Switch size="lg" checked={bluetooth()} onChange={(e) => bluetooth.set(e.checked)} accessibilityLabel="Bluetooth" />
            </Tile>
            <Tile name="Slider" note="drag it, and its thumb turns to glass" over="dawn">
              <Slider class="w-[220px]" defaultValue={60} accessibilityLabel="Brightness" />
            </Tile>
          </Pair>
        </View>
      </Section>

      <Section
        title="Surfaces on glass"
        description="What floats over the page: menus, popovers, lists, the calendar and the selection bar. In a browser these blur what is behind them."
      >
        <View class="gap-4">
          <Pair>
            <Tile name="DropdownMenu and ContextMenu" note="open one, or right-click" over="meadow">
              <DropdownMenu trigger={<Button variant="outline">Actions</Button>}>
                <Actions />
              </DropdownMenu>
              <ContextMenu
                trigger={
                  <Glass class="rounded-full px-4 py-2">
                    <Text class="text-sm">Right-click me</Text>
                  </Glass>
                }
              >
                <Actions />
              </ContextMenu>
            </Tile>
            <Tile name="Popover and HoverCard" note="press one, hover the other" over="dusk">
              <Popover trigger={<Button variant="outline">Details</Button>}>
                <Trip />
              </Popover>
              <HoverCard trigger={<Button variant="outline">Hover me</Button>}>
                <Trip />
              </HoverCard>
            </Tile>
          </Pair>
          <Pair>
            <Tile name="Select and Combobox" note="the list is glass, the field is not" over="dawn">
              <Select class="w-[150px]" triggerClass="bg-background" items={cities} defaultValue="lisbon" accessibilityLabel="From" />
              <Combobox class="w-[170px] bg-background" items={cities} placeholder="To" accessibilityLabel="To" />
            </Tile>
            <Tile name="DatePicker" note="the calendar is glass, the field is not" over="lagoon">
              <DatePicker class="w-[220px]" triggerClass="bg-background" accessibilityLabel="Departure" />
            </Tile>
          </Pair>
          <Tile name="SelectionBar" note="the whole bar" over="dusk">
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
        <Demo code={samples.theme} row texture="meadow">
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
