// Generated from `../pages/kbd.tsx` and `tests/samples/kbd.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { keymap, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Search } from "nsh-icon-lucide";
import { Kbd, KbdGroup, Separator } from "nsh-ui";

const commands = [
  {
    group: "Files",
    items: [
      { label: "New file", keys: "mod+n" },
      { label: "Open…", keys: "mod+o" },
      { label: "Save", keys: "mod+s" },
    ],
  },
  {
    group: "View",
    items: [
      { label: "Toggle sidebar", keys: "mod+b" },
      { label: "Command palette", keys: "mod+shift+p" },
    ],
  },
];

export function keyCaps(combo: string): string[] {
  return keymap
    .label(combo)
    .split(/(?<=[⌘⇧⌥⌃])|\\+/)
    .filter((k) => k);
}

function Shortcut(props: { keys: string }) {
  return (
    <KbdGroup>
      {keyCaps(props.keys).map((k) => (
        <Kbd>
          <Text>{k}</Text>
        </Kbd>
      ))}
    </KbdGroup>
  );
}

export function KbdOverview() {
  return (
    <View class="w-full sm:max-w-[380px] rounded-lg border border-border bg-popover shadow-md">
      <View class="h-11 flex-row items-center gap-2 border-b border-border px-3">
        <Icon icon={Search} size={16} class="text-muted-foreground" />
        <Text class="flex-1 text-sm text-muted-foreground">
          Type a command or search…
        </Text>
        <Kbd>
          <Text>Esc</Text>
        </Kbd>
      </View>
      <View class="p-1">
        {commands.map((g, i) => (
          <View>
            <If when={i > 0}>
              <Separator class="my-1" />
            </If>
            <Text class="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
              {g.group}
            </Text>
            {g.items.map((item, j) => (
              <View
                class={\`h-8 flex-row items-center justify-between rounded-sm px-2 \${i === 0 && j === 0 ? "bg-accent" : ""}\`}
              >
                <Text
                  class={\`text-sm \${i === 0 && j === 0 ? "text-accent-foreground" : "text-popover-foreground"}\`}
                >
                  {item.label}
                </Text>
                <Shortcut keys={item.keys} />
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  keys: {
    tsx: `import { Text, View } from "nsh";
import { Kbd } from "nsh-ui";

const keys = ["⌘", "⇧", "⌥", "⌃", "Esc", "Enter", "Tab", "←"];

export function KbdKeys() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {keys.map((k) => (
        <Kbd>
          <Text>{k}</Text>
        </Kbd>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  chord: {
    tsx: `import { Text } from "nsh";
import { Kbd, KbdGroup } from "nsh-ui";

export function KbdChord() {
  return (
    <KbdGroup>
      <Kbd>
        <Text>Ctrl</Text>
      </Kbd>
      <Text class="text-xs text-muted-foreground">+</Text>
      <Kbd>
        <Text>B</Text>
      </Kbd>
    </KbdGroup>
  );
}`,
    rust: ``,
  },

  platform: {
    tsx: `import { keymap, Text, View } from "nsh";
import { Kbd, KbdGroup } from "nsh-ui";

export function keyCaps(combo: string): string[] {
  return keymap
    .label(combo)
    .split(/(?<=[⌘⇧⌥⌃])|\\+/)
    .filter((k) => k);
}

function Shortcut(props: { keys: string }) {
  return (
    <KbdGroup>
      {keyCaps(props.keys).map((k) => (
        <Kbd>
          <Text>{k}</Text>
        </Kbd>
      ))}
    </KbdGroup>
  );
}

export function KbdPlatform() {
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <Shortcut keys="mod+k" />
      <Shortcut keys="mod+shift+p" />
      <Shortcut keys="alt+enter" />
    </View>
  );
}`,
    rust: ``,
  },

  inButton: {
    tsx: `import { keymap, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Search } from "nsh-icon-lucide";
import { Button, Kbd } from "nsh-ui";

export function KbdInButton() {
  return (
    <Button variant="outline" class="w-72 justify-between">
      <View class="flex-row items-center gap-2">
        <Icon icon={Search} size={14} class="text-muted-foreground" />
        <Text class="font-normal text-muted-foreground">
          Search documentation…
        </Text>
      </View>
      <Kbd>
        <Text>{keymap.label("mod+k")}</Text>
      </Kbd>
    </Button>
  );
}`,
    rust: ``,
  },

  inTooltip: {
    tsx: `import { keymap, Text, View } from "nsh";
import { Button, Kbd, Tooltip } from "nsh-ui";

export function KbdInTooltip() {
  return (
    <View
      tooltip={
        <Tooltip>
          <Text>Save</Text>
          <Kbd>
            <Text>{keymap.label("mod+s")}</Text>
          </Kbd>
        </Tooltip>
      }
    >
      <Button>
        <Text>Save</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },
};
