// The Button page: variants, sizes, icons, states and buttons at work.

import { signal, Text, View } from "nsh";
import {
  Button,
  type ButtonVariant,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
  type Size,
  ThemeScope,
  Tooltip,
} from "nsh-ui";
import { Bold, Glyph, Italic, Strikethrough, Underline } from "../ui/icons";
import { Demo, Demos, Page, Row, Section } from "../ui/layout";
import { narrow } from "../ui/screen";
import samples from "../samples/button";
import { TokensSection } from "../ui/tokens";

const variants: { variant: ButtonVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
  { variant: "ghost", label: "Ghost" },
  { variant: "destructive", label: "Destructive" },
  { variant: "link", label: "Link" },
];
const sizes: Size[] = ["xs", "sm", "md", "lg"];
const tools = [
  { icon: "plus", label: "Add" },
  { icon: "trash-2", label: "Delete" },
] as const;

// A set of choices as option blocks: the selected tokens give the chosen
// one a card's fill inside a line.
function SelectedDemo() {
  const chosen = signal("Day");
  return (
    <Demo code={samples.selected} row label="Selected as an option block (button-secondary-selected, button-selected-border-width 1px)">
      <ThemeScope
        class="flex-row flex-wrap gap-2"
        tokens={{
          "button-secondary-selected": "var(--card)",
          "button-selected-border-width": "1px",
          "button-selected-font-weight": "600",
        }}
      >
        {["Day", "Week", "Month"].map((name) => (
          <Button variant="secondary" selected={chosen() === name} onPress={() => chosen.set(name)}>
            {name}
          </Button>
        ))}
      </ThemeScope>
    </Demo>
  );
}

export function ButtonPage() {
  return (
    <Page
      eyebrow="Components"
      title="Button"
      description="Runs one action when pressed: six variants, four sizes, icons, an icon-only square and a loading state."
    >
      <Demo code={samples.variants} hero row>
        {variants.map((v) => (
          <Button variant={v.variant}>{v.label}</Button>
        ))}
      </Demo>

      <Section
        title="Sizes"
        description="Height, type, icon and padding change together. Touch screens get taller buttons and a 44 point press area."
      >
        <Demo code={samples.sizes} class="items-stretch">
          {sizes.map((size) => (
            <Row label={size}>
              <Button size={size}>Continue</Button>
              <Button size={size} variant="outline" icon="plus">New file</Button>
              <If when={!narrow()}>
                <Button size={size} variant="secondary" iconEnd="chevron-down">Options</Button>
              </If>
              <Button size={size} variant="outline" iconOnly icon="plus" accessibilityLabel="Add" />
            </Row>
          ))}
        </Demo>
      </Section>

      <Section title="Icons" description="An icon before or after the label, or alone in a square that names itself to screen readers.">
        <Demos>
          <Demo code={samples.toolbar} label="A toolbar of icon buttons, with their names on hover">
            <View class="flex-row items-center gap-1 rounded-lg border border-border p-0.5">
              {tools.map((t) => (
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  icon={t.icon}
                  accessibilityLabel={t.label}
                  tooltip={
                    <Tooltip>
                      <Text>{t.label}</Text>
                    </Tooltip>
                  }
                />
              ))}
              <Separator orientation="vertical" class="mx-1 h-5 self-center" />
              <Button variant="ghost" size="sm" iconEnd="chevron-down">Sort</Button>
            </View>
          </Demo>
          <Demo code={samples.customIcons} row label="Icons of the app's own set: the element child is the square's icon">
            {[
              { icon: Bold, label: "Bold" },
              { icon: Italic, label: "Italic" },
              { icon: Underline, label: "Underline" },
              { icon: Strikethrough, label: "Strikethrough" },
            ].map((t) => (
              <Button variant="ghost" size="sm" iconOnly accessibilityLabel={t.label}>
                <Glyph icon={t.icon} size={14} />
              </Button>
            ))}
          </Demo>
          <Demo code={samples.icons} row label="Leading and trailing icons">
            <Button variant="outline" icon="plus">New file</Button>
            <Button iconEnd="arrow-right">Continue</Button>
          </Demo>
        </Demos>
      </Section>

      <Section
        title="States"
        description="Disabled dims and takes no presses. Loading shows a spinner, takes no presses and does not dim. Invalid marks the edge. Tab shows the focus ring."
      >
        <Demos>
          <Demo code={samples.disabled} row label="Disabled until something changes">
            <Button variant="outline">Discard</Button>
            <Button disabled>Save changes</Button>
          </Demo>
          <Demo code={samples.disabledColors} row label="Disabled in colors of its own (button-presentation-disabled 1, button-opacity-disabled 1)">
            <ThemeScope
              class="w-full flex-row flex-wrap justify-center gap-2"
              tokens={{ "button-presentation-disabled": "1", "button-opacity-disabled": "1" }}
            >
              {variants.map(({ variant, label }) => (
                <Button variant={variant} disabled>
                  {label}
                </Button>
              ))}
            </ThemeScope>
          </Demo>
          <Demo code={samples.round} row label="Round beside square, where the theme tells them apart (button-round-radius 9999px)">
            <ThemeScope class="flex-row flex-wrap gap-2" tokens={{ "button-round-radius": "9999px" }}>
              <Button variant="outline">Cancel</Button>
              <Button shape="round">Continue</Button>
            </ThemeScope>
          </Demo>
          <Demo code={samples.linkPadding} label="A link in line with the text above it (button-link-padding-visible 0)">
            <ThemeScope class="w-full items-start gap-1" tokens={{ "button-link-padding-visible": 0 }}>
              <Text class="text-sm text-foreground">Your trial ends in 3 days.</Text>
              <Button variant="link" iconEnd="arrow-right">Compare plans</Button>
            </ThemeScope>
          </Demo>
          <SelectedDemo />
          <SaveDemo />
          <Demo code={samples.invalid} row label="Invalid, beside the field it belongs to">
            <Button variant="outline" invalid>Choose a file</Button>
            <Text class="text-sm text-destructive">A file is required.</Text>
          </Demo>
        </Demos>
      </Section>

      <Section title="At work" description="A destructive action and its way out, at the end of a card.">
        <Demo code={samples.card} phone="flush">
          <Card class="w-full sm:max-w-[420px]">
            <CardHeader>
              <CardTitle>
                <Text>Delete project</Text>
              </CardTitle>
              <CardDescription>
                <Text>The project, its deployments and its domains are removed. This cannot be undone.</Text>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <View class="rounded-md bg-muted px-3 py-2">
                <Text class="text-sm text-muted-foreground">acme-web · 14 deployments · 2 domains</Text>
              </View>
            </CardContent>
            <CardFooter class="justify-end gap-2">
              <Button variant="outline">Cancel</Button>
              <Button variant="destructive" icon="trash-2">Delete</Button>
            </CardFooter>
          </Card>
        </Demo>
      </Section>

      <TokensSection
        prefix="button"
        component="Button"
        exclude={["button-group"]}
        extra={["link-cursor", "link-hover-underline"]}
        note="The link variant's pointing hand and underline follow link-cursor and link-hover-underline: 1 by default, 0 turns each off, for a host whose links have neither."
      />
    </Page>
  );
}

function SaveDemo() {
  const saving = signal(false);
  const save = () => {
    saving.set(true);
    setTimeout(() => saving.set(false), 2000);
  };
  return (
    <Demo code={samples.loading} row label="Loading: press it">
      <Button loading={saving()} onPress={save}>
        {saving() ? "Saving…" : "Save"}
      </Button>
      <Button variant="outline" iconOnly icon="plus" loading={saving()} onPress={save} accessibilityLabel="Save" />
    </Demo>
  );
}
