// The code of an example, under the components it draws (`layout.tsx`'s
// `Demo`): its first lines fading out under a button, then all of it, in a
// box that scrolls under a bar with its language (`language.ts`) and a button
// that copies it. It is on the theme, as the scene over it is: its ground
// and its highlighting are made from the theme's own colors (`code-colors.ts`).

import { cleanup, Clipboard, computed, reduceMotion, Scroll, type Signal, signal, View, type ViewRef } from "nsh";
import { Button } from "nsh-ui";
import { colorOf, scheme } from "../theme";
import { Code } from "./code";
import { codePalette } from "./code-colors";
import type { Language } from "./code-tokens";
import { language } from "./language";
import { LanguageSwitch } from "./language-switch";

const SIZE = 13;
const LINE = 22;
/** The lines that show before the button is pressed. */
const PEEK = 3;
const PADDING = 14;
/** The bar over the open code. */
const BAR = 44;
/** The tallest the code gets before it scrolls: a long example leaves the next one in reach. */
const MAX_HEIGHT = 288;

const BLACK = { l: 0, a: 0, b: 0, alpha: 1 };

export const codeColors = computed(() => {
  const read = (name: string) => colorOf(name) ?? BLACK;
  return codePalette(
    { primary: read("primary"), background: read("background"), foreground: read("foreground"), muted: read("muted") },
    scheme(),
  );
});

/** An example's source, a whole module in each language, as `samples/` has it. */
export type Source = Record<Language, string>;

/** Copies `text`, and says so for a moment. */
export function CopyButton(props: { text: string; ref?: Signal<ViewRef | undefined> }) {
  const copied = signal(false);
  let timer: number | undefined;
  cleanup(() => clearTimeout(timer));
  const copy = async () => {
    const result = await Clipboard.writeText(props.text);
    clearTimeout(timer);
    copied.set(result !== "failed");
    timer = setTimeout(() => copied.set(false), 1600);
  };
  return (
    <Button
      ref={props.ref}
      size="sm"
      variant="ghost"
      iconOnly
      icon={copied() ? "check" : "copy"}
      accessibilityLabel={copied() ? "Copied" : "Copy the code"}
      onPress={copy}
    />
  );
}

/** `source` in the chosen language. `radius`: the frame's corner inside its edge, at the bottom. */
export function ExampleCode(props: { source: Source; radius: number }) {
  const open = signal(false);
  let box: ViewRef | undefined;
  const copyButton = signal<ViewRef>();
  const ground = () => codeColors().bg;
  // A line more than shows, for the fade to end on.
  const text = () => props.source[language()];
  const lines = computed(() => text().split("\n"));
  const peek = () => lines().slice(0, PEEK + 1).join("\n");
  // The code does not wrap, so its height is known, and the box can move to it.
  const height = () => (open() ? Math.min(MAX_HEIGHT, 2 * PADDING + lines().length * LINE) : 2 * PADDING + PEEK * LINE);

  return (
    <View
      ref={(r: ViewRef) => (box = r)}
      class="overflow-hidden border-t border-border"
      style={{ backgroundColor: ground(), borderBottomLeftRadius: props.radius, borderBottomRightRadius: props.radius }}
    >
      <If when={open()}>
        <View class="flex-row items-center justify-between border-b border-border" style={{ height: BAR, paddingLeft: 12, paddingRight: 10 }}>
          <LanguageSwitch />
          <CopyButton ref={copyButton} text={text()} />
        </View>
      </If>
      <View
        class="overflow-hidden"
        style={{ height: height() }}
      >
        {open() ? (
          <Scroll class="h-full">
            <Scroll horizontal contentStyle={{ paddingVertical: PADDING, paddingHorizontal: 16 }}>
              <Code text={text()} language={language()} size={SIZE} lineHeight={LINE} colors={codeColors()} />
            </Scroll>
          </Scroll>
        ) : (
          <View accessibilityElementsHidden style={{ paddingVertical: PADDING, paddingLeft: 16 }}>
            <Code text={peek()} language={language()} count={lines().length} size={SIZE} lineHeight={LINE} colors={codeColors()} />
          </View>
        )}
      </View>
      {open() ? null : (
        <View
          class="absolute inset-0 items-center justify-end"
          style={{ paddingBottom: 14, backgroundImage: `linear-gradient(0deg, ${ground()} 0%, ${ground()}99 55%, ${ground()}00 100%)` }}
        >
          <Button
            size="sm"
            variant="outline"
            onPress={(e) => {
              if (!reduceMotion()) box?.animateLayout({ type: "easeOut", duration: 200 });
              open.set(true);
              // The button is gone: the keyboard goes on from what came in its place.
              if (e.pointerType === null) setTimeout(() => copyButton()?.focus(), 0);
            }}
          >
            View Code
          </Button>
        </View>
      )}
    </View>
  );
}
