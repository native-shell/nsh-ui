// The Glass page: a surface over content, and the buttons, menus and
// popovers of a theme with glass.

import { Text, View } from "nsh";
import { Button, Glass, Popover, ThemeScope } from "nsh-ui";
import samples from "../samples/glass";
import { Demo, Page, Section } from "../ui/layout";
import { TokensSection } from "../ui/tokens";

const notes = [
  "The harbor closes at nine tonight.",
  "Bring the blue folder, not the green one.",
  "Two of the crates are still in customs.",
  "Ada has the keys to the north gate.",
  "The last ferry leaves from pier four.",
  "Someone left a bicycle by the office.",
];

export function GlassPage() {
  return (
    <Page
      eyebrow="Components"
      title="Glass"
      description="A surface that floats over content: the system's Liquid Glass on iOS 26, macOS 26 and Android 13, a blur elsewhere, the popover's surface where there is no blur."
    >
      <Demo code={samples.overview} hero>
        <View class="w-full sm:max-w-[360px] rounded-xl bg-primary/10 p-4">
          <View class="gap-3 pb-4">
            {notes.map((note) => (
              <Text class="text-sm text-foreground">{note}</Text>
            ))}
          </View>
          <Glass class="absolute inset-x-3 bottom-3 rounded-full flex-row items-center justify-between py-1.5 pl-4 pr-1.5">
            <Text class="text-sm">Write a message</Text>
            <Button shape="round" size="sm" iconOnly icon="arrow-right" accessibilityLabel="Send" />
          </Glass>
        </View>
      </Demo>

      <Section
        title="A theme with glass"
        description="glass 1 draws buttons, menus and popovers on the material where the system has it. A button's own color is the glass's tint. In a browser buttons stay flat, and popups are blurred."
      >
        <Demo code={samples.theme} row>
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
