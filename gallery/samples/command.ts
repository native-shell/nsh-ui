// Generated from `../pages/command.tsx` and `tests/samples/command.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { View } from "nsh";
import { Command, type CommandItem } from "nsh-ui";

const commands: CommandItem[] = [
  {
    id: "calendar",
    label: "Calendar",
    group: "Suggestions",
    keywords: ["date", "events"],
  },
  { id: "emoji", label: "Search Emoji", group: "Suggestions" },
  {
    id: "calculator",
    label: "Calculator",
    group: "Suggestions",
    disabled: true,
  },
  {
    id: "profile",
    label: "Profile",
    group: "Settings",
    keywords: ["account", "user"],
    shortcut: "mod+p",
  },
  {
    id: "billing",
    label: "Billing",
    group: "Settings",
    keywords: ["plan", "invoice"],
    shortcut: "mod+b",
  },
  {
    id: "settings",
    label: "Settings",
    group: "Settings",
    keywords: ["preferences"],
    shortcut: "mod+s",
  },
];

export function CommandOverview() {
  return (
    <View class="w-full sm:max-w-[450px]">
      <Command
        items={commands}
        placeholder="Type a command or search…"
        accessibilityLabel="Commands"
      />
    </View>
  );
}`,
    rust: ``,
  },

  palette: {
    tsx: `import { keymap, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Search } from "nsh-icon-lucide";
import { Button, Command, CommandDialog, type CommandItem, Kbd } from "nsh-ui";

const commands: CommandItem[] = [
  {
    id: "calendar",
    label: "Calendar",
    group: "Suggestions",
    keywords: ["date", "events"],
  },
  { id: "emoji", label: "Search Emoji", group: "Suggestions" },
  {
    id: "calculator",
    label: "Calculator",
    group: "Suggestions",
    disabled: true,
  },
  {
    id: "profile",
    label: "Profile",
    group: "Settings",
    keywords: ["account", "user"],
    shortcut: "mod+p",
  },
  {
    id: "billing",
    label: "Billing",
    group: "Settings",
    keywords: ["plan", "invoice"],
    shortcut: "mod+b",
  },
  {
    id: "settings",
    label: "Settings",
    group: "Settings",
    keywords: ["preferences"],
    shortcut: "mod+s",
  },
];

export function CommandPalette() {
  const open = signal(false);
  const ran = signal("");
  keymap.bind("mod+k", () => open.set(true));
  return (
    <View class="items-center gap-3">
      <Button variant="outline" onPress={() => open.set(true)}>
        <Icon icon={Search} />
        <Text>Search…</Text>
        <Kbd>{keymap.label("mod+k")}</Kbd>
      </Button>
      <Text class="text-xs text-muted-foreground">
        {ran()
          ? \`Ran: \${ran()}\`
          : \`Press \${keymap.label("mod+k")} or the button.\`}
      </Text>
      <CommandDialog
        open={open()}
        onOpenChange={({ open: next }) => open.set(next)}
      >
        <Command
          items={commands}
          placeholder="Type a command or search…"
          onSelect={({ id }) => ran.set(id)}
        />
      </CommandDialog>
    </View>
  );
}`,
    rust: ``,
  },

  icons: {
    tsx: `import { Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Calendar, FileText, Search, Star } from "nsh-icon-lucide";
import { Command, type CommandItem } from "nsh-ui";

const commands: CommandItem[] = [
  {
    id: "calendar",
    label: "Calendar",
    group: "Suggestions",
    keywords: ["date", "events"],
  },
  { id: "emoji", label: "Search Emoji", group: "Suggestions" },
  {
    id: "calculator",
    label: "Calculator",
    group: "Suggestions",
    disabled: true,
  },
  {
    id: "profile",
    label: "Profile",
    group: "Settings",
    keywords: ["account", "user"],
    shortcut: "mod+p",
  },
  {
    id: "billing",
    label: "Billing",
    group: "Settings",
    keywords: ["plan", "invoice"],
    shortcut: "mod+b",
  },
  {
    id: "settings",
    label: "Settings",
    group: "Settings",
    keywords: ["preferences"],
    shortcut: "mod+s",
  },
];

const icons: Record<string, string> = {
  calendar: Calendar,
  emoji: Star,
  calculator: FileText,
  profile: Star,
  billing: FileText,
  settings: Search,
};

export function CommandIcons() {
  return (
    <View class="w-full sm:max-w-[360px]">
      <Command
        items={commands}
        placeholder="Search commands"
        accessibilityLabel="Commands with icons"
        renderItem={(entry) => (
          <View class="flex-row items-center gap-2">
            <Icon icon={icons[entry.id] ?? Star} />
            <Text class="min-w-0 flex-1 truncate">{entry.label}</Text>
          </View>
        )}
      />
    </View>
  );
}`,
    rust: ``,
  },

  choice: {
    tsx: `import { signal, View } from "nsh";
import { Command } from "nsh-ui";

export function CommandChoice() {
  const theme = signal("system");
  const themes = () =>
    [
      { id: "light", label: "Light" },
      { id: "dark", label: "Dark" },
      { id: "system", label: "System" },
    ].map((t) => ({
      id: t.id,
      label: t.label,
      group: "Theme",
      checked: t.id === theme(),
    }));
  return (
    <View class="w-full sm:max-w-[300px]">
      <Command
        items={themes()}
        searchable={false}
        accessibilityLabel="Theme"
        onSelect={({ id }) => theme.set(id)}
      />
    </View>
  );
}`,
    rust: ``,
  },

  search: {
    tsx: `import { signal, Text, View } from "nsh";
import { Command, type CommandItem } from "nsh-ui";

const pages = [
  "Getting started",
  "Installation",
  "Theming",
  "Tokens",
  "Dark mode",
  "Button",
  "Card",
  "Combobox",
  "Command",
  "Data table",
  "Date picker",
  "Dialog",
  "Dropdown menu",
  "Field",
  "Input",
  "Popover",
  "Select",
  "Slider",
  "Table",
  "Tabs",
  "Toast",
  "Tooltip",
];

export function CommandSearch() {
  const query = signal("");
  const found = signal<CommandItem[]>([]);
  const loading = signal(false);
  let pending: ReturnType<typeof setTimeout> | undefined;
  const search = (q: string) => {
    query.set(q);
    if (pending) clearTimeout(pending);
    if (!q.trim()) {
      found.set([]);
      loading.set(false);
      return;
    }
    loading.set(true);
    // A server's answer, a moment later.
    pending = setTimeout(() => {
      const words = q.trim().toLowerCase();
      found.set(
        pages
          .filter((p) => p.toLowerCase().includes(words))
          .map((p) => ({ id: p, label: p, group: "Pages" })),
      );
      loading.set(false);
    }, 600);
  };
  return (
    <View class="w-full sm:max-w-[420px]">
      <Command
        items={found()}
        filterable={false}
        loading={loading()}
        query={query()}
        onQueryChange={({ query }) => search(query)}
        placeholder="Search the docs"
        empty={
          <Text>
            {query().trim() ? "No pages match." : "Type to search the docs."}
          </Text>
        }
        accessibilityLabel="Docs"
      />
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import { Command, type CommandItem, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const commands: CommandItem[] = [
  {
    id: "calendar",
    label: "Calendar",
    group: "Suggestions",
    keywords: ["date", "events"],
  },
  { id: "emoji", label: "Search Emoji", group: "Suggestions" },
  {
    id: "calculator",
    label: "Calculator",
    group: "Suggestions",
    disabled: true,
  },
  {
    id: "profile",
    label: "Profile",
    group: "Settings",
    keywords: ["account", "user"],
    shortcut: "mod+p",
  },
  {
    id: "billing",
    label: "Billing",
    group: "Settings",
    keywords: ["plan", "invoice"],
    shortcut: "mod+b",
  },
  {
    id: "settings",
    label: "Settings",
    group: "Settings",
    keywords: ["preferences"],
    shortcut: "mod+s",
  },
];

export function CommandSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="w-full sm:max-w-[360px]">
            <Command
              size={size}
              items={commands.slice(3)}
              placeholder="Search settings"
              accessibilityLabel={\`Settings, \${size}\`}
            />
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  empty: {
    tsx: `import { View } from "nsh";
import { Command, type CommandItem } from "nsh-ui";

const commands: CommandItem[] = [
  {
    id: "calendar",
    label: "Calendar",
    group: "Suggestions",
    keywords: ["date", "events"],
  },
  { id: "emoji", label: "Search Emoji", group: "Suggestions" },
  {
    id: "calculator",
    label: "Calculator",
    group: "Suggestions",
    disabled: true,
  },
  {
    id: "profile",
    label: "Profile",
    group: "Settings",
    keywords: ["account", "user"],
    shortcut: "mod+p",
  },
  {
    id: "billing",
    label: "Billing",
    group: "Settings",
    keywords: ["plan", "invoice"],
    shortcut: "mod+b",
  },
  {
    id: "settings",
    label: "Settings",
    group: "Settings",
    keywords: ["preferences"],
    shortcut: "mod+s",
  },
];

export function CommandEmpty() {
  return (
    <View class="w-full sm:max-w-[320px]">
      <Command
        items={commands}
        defaultQuery="xyz"
        accessibilityLabel="No match"
      />
    </View>
  );
}`,
    rust: ``,
  },

  ownEmpty: {
    tsx: `import { Text, View } from "nsh";
import { Command } from "nsh-ui";

export function CommandOwnEmpty() {
  return (
    <View class="w-full sm:max-w-[320px]">
      <Command
        items={[]}
        empty={<Text>No recent files.</Text>}
        placeholder="Open a recent file"
        accessibilityLabel="Recent files"
      />
    </View>
  );
}`,
    rust: ``,
  },

  phoneRows: {
    tsx: `import { View } from "nsh";
import { Command, type CommandItem, ThemeScope } from "nsh-ui";

const commands: CommandItem[] = [
  {
    id: "calendar",
    label: "Calendar",
    group: "Suggestions",
    keywords: ["date", "events"],
  },
  { id: "emoji", label: "Search Emoji", group: "Suggestions" },
  {
    id: "calculator",
    label: "Calculator",
    group: "Suggestions",
    disabled: true,
  },
  {
    id: "profile",
    label: "Profile",
    group: "Settings",
    keywords: ["account", "user"],
    shortcut: "mod+p",
  },
  {
    id: "billing",
    label: "Billing",
    group: "Settings",
    keywords: ["plan", "invoice"],
    shortcut: "mod+b",
  },
  {
    id: "settings",
    label: "Settings",
    group: "Settings",
    keywords: ["preferences"],
    shortcut: "mod+s",
  },
];

export function CommandPhoneRows() {
  return (
    <View class="w-full sm:max-w-[360px]">
      <ThemeScope
        tokens={{
          "menu-item-separator": "var(--border)",
          "menu-item-check-size-md": "20px",
        }}
      >
        <Command
          items={[
            ...commands.slice(3),
            { id: "dark", label: "Dark theme", checked: true },
          ]}
          placeholder="Search settings"
          accessibilityLabel="Settings, a phone's rows"
        />
      </ThemeScope>
    </View>
  );
}`,
    rust: ``,
  },
};
