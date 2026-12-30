// Generated from `../pages/switch.tsx` and `tests/samples/switch.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, Separator, Switch } from "nsh-ui";

const settings = [
  {
    id: "sync",
    title: "Sync across devices",
    description: "Your settings follow you to every signed-in device.",
  },
  {
    id: "updates",
    title: "Install updates automatically",
    description: "Restart when you are ready; nothing is lost.",
  },
  {
    id: "beta",
    title: "Try features early",
    description: "Turn on what is still being built. It may change.",
  },
];

export function SwitchOverview() {
  const on = signal<string[]>(["sync", "updates"]);
  return (
    <View class="w-full sm:max-w-[440px] rounded-xl border border-border bg-card">
      {settings.map((s, i) => (
        <View>
          <If when={i > 0}>
            <Separator />
          </If>
          <View class="flex-row items-center gap-6 p-4">
            <View class="flex-1 gap-1">
              <View class="h-5 flex-row items-center gap-2">
                <Text class="text-sm font-medium text-card-foreground">
                  {s.title}
                </Text>
                <If when={s.id === "beta"}>
                  <Badge variant="outline">
                    <Text>Beta</Text>
                  </Badge>
                </If>
              </View>
              <Text class="text-sm text-muted-foreground">{s.description}</Text>
            </View>
            <Switch
              checked={on().includes(s.id)}
              accessibilityLabel={s.title}
              onChange={(e) =>
                on.set(
                  e.checked ? [...on(), s.id] : on().filter((x) => x !== s.id),
                )
              }
            />
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { signal, Text, View } from "nsh";
import { Switch } from "nsh-ui";

const states: { label: string; checked?: boolean; disabled?: boolean }[] = [
  { label: "Off" },
  { label: "On", checked: true },
  { label: "Disabled", disabled: true },
  { label: "Disabled, on", disabled: true, checked: true },
];

export function SwitchStates() {
  const on = signal(states.filter((s) => s.checked).map((s) => s.label));
  return (
    <View class="flex-row flex-wrap items-center gap-x-10 gap-y-4">
      {states.map((s) => (
        <View class="w-1/2 sm:w-auto">
          <Switch
            checked={on().includes(s.label)}
            disabled={s.disabled}
            onChange={(e) =>
              on.set(
                e.checked
                  ? [...on(), s.label]
                  : on().filter((x) => x !== s.label),
              )
            }
          >
            <Text>{s.label}</Text>
          </Switch>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { signal, Text, View } from "nsh";
import { type Size, Switch } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function SwitchSizes() {
  const on = signal(true);
  const bluetooth = signal(false);
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-row items-center gap-8">
            <Switch
              size={size}
              checked={on()}
              onChange={(e) => on.set(e.checked)}
            >
              <Text>Airplane mode</Text>
            </Switch>
            <Switch
              size={size}
              checked={bluetooth()}
              onChange={(e) => bluetooth.set(e.checked)}
            >
              <Text>Bluetooth</Text>
            </Switch>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  mutedLabel: {
    tsx: `import { signal, Text } from "nsh";
import { Switch } from "nsh-ui";

export function SwitchMutedLabel() {
  const quiet = signal(true);
  return (
    <Switch
      checked={quiet()}
      onChange={(e) => quiet.set(e.checked)}
      labelClass="font-normal text-muted-foreground"
      thumbClass="shadow-md"
    >
      <Text>Quiet hours</Text>
    </Switch>
  );
}`,
    rust: ``,
  },

  labelFirst: {
    tsx: `import { signal, Text } from "nsh";
import { Switch } from "nsh-ui";

export function SwitchLabelFirst() {
  const wifi = signal(true);
  return (
    <Switch
      checked={wifi()}
      onChange={(e) => wifi.set(e.checked)}
      class="flex-row-reverse"
    >
      <Text>Wi-Fi</Text>
    </Switch>
  );
}`,
    rust: ``,
  },

  flags: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Badge,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-ui";

const flags = [
  { name: "new-checkout", env: "Production", on: true },
  { name: "dark-mode-v2", env: "Staging", on: false },
  { name: "ai-summaries", env: "Preview", on: true },
];

export function SwitchFlags() {
  const on = signal(flags.filter((f) => f.on).map((f) => f.name));
  return (
    <View class="w-full sm:max-w-[520px] self-center overflow-hidden rounded-lg border border-border">
      <Table size="lg" accessibilityLabel="Feature flags">
        <TableHeader>
          <TableRow>
            <TableHead class="pl-4">
              <Text>Flag</Text>
            </TableHead>
            <TableHead class="w-28 flex-none">
              <Text>Environment</Text>
            </TableHead>
            <TableHead class="w-16 flex-none items-end pr-4">
              <Text>On</Text>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {flags.map((f) => (
            <TableRow>
              <TableCell class="pl-4">
                <Text class="font-mono">{f.name}</Text>
              </TableCell>
              <TableCell class="w-28 flex-none">
                <Badge variant="secondary">
                  <Text>{f.env}</Text>
                </Badge>
              </TableCell>
              <TableCell class="w-16 flex-none items-end pr-4">
                <Switch
                  size="sm"
                  checked={on().includes(f.name)}
                  accessibilityLabel={f.name}
                  onChange={(e) =>
                    on.set(
                      e.checked
                        ? [...on(), f.name]
                        : on().filter((x) => x !== f.name),
                    )
                  }
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </View>
  );
}`,
    rust: ``,
  },
};
