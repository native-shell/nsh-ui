// Generated from `../pages/button.tsx` by `website/scripts/samples.ts`.

export default {
  selected: `import { signal } from "nsh";
import { Button, ThemeScope } from "nsh-ui";

export function ButtonSelected() {
  const chosen = signal("Day");
  return (
    <ThemeScope
      class="flex-row flex-wrap gap-2"
      tokens={{
        "button-secondary-selected": "var(--card)",
        "button-selected-border-width": "1px",
        "button-selected-font-weight": "600",
      }}
    >
      {["Day", "Week", "Month"].map((name) => (
        <Button
          variant="secondary"
          selected={chosen() === name}
          onPress={() => chosen.set(name)}
        >
          {name}
        </Button>
      ))}
    </ThemeScope>
  );
}`,

  variants: `import { View } from "nsh";
import { Button, type ButtonVariant } from "nsh-ui";

const variants: { variant: ButtonVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
  { variant: "ghost", label: "Ghost" },
  { variant: "destructive", label: "Destructive" },
  { variant: "link", label: "Link" },
];

export function ButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {variants.map((v) => (
        <Button variant={v.variant}>{v.label}</Button>
      ))}
    </View>
  );
}`,

  sizes: `import { View } from "nsh";
import { Button, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function ButtonSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <Button size={size}>Continue</Button>
          <Button size={size} variant="outline" icon="plus">
            New file
          </Button>
          <Button size={size} variant="secondary" iconEnd="chevron-down">
            Options
          </Button>
          <Button
            size={size}
            variant="outline"
            iconOnly
            icon="plus"
            accessibilityLabel="Add"
          />
        </View>
      ))}
    </View>
  );
}`,

  toolbar: `import { Text, View } from "nsh";
import { Button, Separator, Tooltip } from "nsh-ui";

const tools = [
  { icon: "plus", label: "Add" },
  { icon: "trash-2", label: "Delete" },
] as const;

export function ButtonToolbar() {
  return (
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
      <Button variant="ghost" size="sm" iconEnd="chevron-down">
        Sort
      </Button>
    </View>
  );
}`,

  customIcons: `import { View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic, Strikethrough, Underline } from "nsh-icon-lucide";
import { Button } from "nsh-ui";

export function ButtonCustomIcons() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {[
        { icon: Bold, label: "Bold" },
        { icon: Italic, label: "Italic" },
        { icon: Underline, label: "Underline" },
        { icon: Strikethrough, label: "Strikethrough" },
      ].map((t) => (
        <Button variant="ghost" size="sm" iconOnly accessibilityLabel={t.label}>
          <Icon icon={t.icon} size={14} />
        </Button>
      ))}
    </View>
  );
}`,

  icons: `import { View } from "nsh";
import { Button } from "nsh-ui";

export function ButtonIcons() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline" icon="plus">
        New file
      </Button>
      <Button iconEnd="arrow-right">Continue</Button>
    </View>
  );
}`,

  disabled: `import { View } from "nsh";
import { Button } from "nsh-ui";

export function ButtonDisabled() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline">Discard</Button>
      <Button disabled>Save changes</Button>
    </View>
  );
}`,

  disabledColors: `import { Button, type ButtonVariant, ThemeScope } from "nsh-ui";

const variants: { variant: ButtonVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
  { variant: "ghost", label: "Ghost" },
  { variant: "destructive", label: "Destructive" },
  { variant: "link", label: "Link" },
];

export function ButtonDisabledColors() {
  return (
    <ThemeScope
      class="w-full flex-row flex-wrap justify-center gap-2"
      tokens={{
        "button-presentation-disabled": "1",
        "button-opacity-disabled": "1",
      }}
    >
      {variants.map(({ variant, label }) => (
        <Button variant={variant} disabled>
          {label}
        </Button>
      ))}
    </ThemeScope>
  );
}`,

  round: `import { Button, ThemeScope } from "nsh-ui";

export function ButtonRound() {
  return (
    <ThemeScope
      class="flex-row flex-wrap gap-2"
      tokens={{ "button-round-radius": "9999px" }}
    >
      <Button variant="outline">Cancel</Button>
      <Button shape="round">Continue</Button>
    </ThemeScope>
  );
}`,

  invalid: `import { Text, View } from "nsh";
import { Button } from "nsh-ui";

export function ButtonInvalid() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline" invalid>
        Choose a file
      </Button>
      <Text class="text-sm text-destructive">A file is required.</Text>
    </View>
  );
}`,

  card: `import { Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-ui";

export function ButtonCard() {
  return (
    <Card class="w-full sm:max-w-[420px]">
      <CardHeader>
        <CardTitle>
          <Text>Delete project</Text>
        </CardTitle>
        <CardDescription>
          <Text>
            The project, its deployments and its domains are removed. This
            cannot be undone.
          </Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <View class="rounded-md bg-muted px-3 py-2">
          <Text class="text-sm text-muted-foreground">
            acme-web · 14 deployments · 2 domains
          </Text>
        </View>
      </CardContent>
      <CardFooter class="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive" icon="trash-2">
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}`,

  loading: `import { signal, View } from "nsh";
import { Button } from "nsh-ui";

export function ButtonLoading() {
  const saving = signal(false);
  const save = () => {
    saving.set(true);
    setTimeout(() => saving.set(false), 2000);
  };
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button loading={saving()} onPress={save}>
        {saving() ? "Saving…" : "Save"}
      </Button>
      <Button
        variant="outline"
        iconOnly
        icon="plus"
        loading={saving()}
        onPress={save}
        accessibilityLabel="Save"
      />
    </View>
  );
}`,
};
