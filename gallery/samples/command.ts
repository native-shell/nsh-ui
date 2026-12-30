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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{CommandItem, command};

fn commands() -> Vec<CommandItem> {
    vec![
        CommandItem::new("calendar", "Calendar")
            .group("Suggestions")
            .keywords(["date", "events"]),
        CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
        CommandItem::new("calculator", "Calculator")
            .group("Suggestions")
            .disabled(true),
        CommandItem::new("profile", "Profile")
            .group("Settings")
            .keywords(["account", "user"])
            .shortcut("mod+p"),
        CommandItem::new("billing", "Billing")
            .group("Settings")
            .keywords(["plan", "invoice"])
            .shortcut("mod+b"),
        CommandItem::new("settings", "Settings")
            .group("Settings")
            .keywords(["preferences"])
            .shortcut("mod+s"),
    ]
}

#[component]
pub fn CommandOverview() -> impl IntoElement {
    view().w_full().max_w(px(450.0)).child(
        command()
            .items(commands())
            .placeholder("Type a command or search…")
            .accessibility_label("Commands"),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{
    ButtonVariant, CommandItem, DialogEvent, button, command, command_dialog,
    kbd,
};

fn commands() -> Vec<CommandItem> {
    vec![
        CommandItem::new("calendar", "Calendar")
            .group("Suggestions")
            .keywords(["date", "events"]),
        CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
        CommandItem::new("calculator", "Calculator")
            .group("Suggestions")
            .disabled(true),
        CommandItem::new("profile", "Profile")
            .group("Settings")
            .keywords(["account", "user"])
            .shortcut("mod+p"),
        CommandItem::new("billing", "Billing")
            .group("Settings")
            .keywords(["plan", "invoice"])
            .shortcut("mod+b"),
        CommandItem::new("settings", "Settings")
            .group("Settings")
            .keywords(["preferences"])
            .shortcut("mod+s"),
    ]
}

#[component]
pub fn CommandPalette() -> impl IntoElement {
    let open = signal(false);
    let ran = signal(SharedString::default());
    on_key("mod+k", move |_| open.set(true));
    view()
        .items_center()
        .gap_3()
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .on_press(move |_: &_| open.set(true))
                .child(icon(Lucide::Search))
                .child("Search…")
                .child(kbd().child(key_label("mod+k"))),
        )
        .child(
            text(move || {
                ran.with(|ran| {
                    if ran.is_empty() {
                        format!("Press {} or the button.", key_label("mod+k"))
                    } else {
                        format!("Ran: {ran}")
                    }
                })
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
        .child(
            command_dialog()
                .open(move || Some(open.get()))
                .on_open_change(move |e: &DialogEvent| {
                    if let DialogEvent::OpenChange(next, _) = e {
                        open.set(*next);
                    }
                })
                .child(
                    command()
                        .items(commands())
                        .placeholder("Type a command or search…")
                        .on_select(move |id: &SharedString| {
                            ran.set(id.clone())
                        }),
                ),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::{Icon, Lucide};
use nsh_ui::{CommandEntry, CommandItem, command};

fn commands() -> Vec<CommandItem> {
    vec![
        CommandItem::new("calendar", "Calendar")
            .group("Suggestions")
            .keywords(["date", "events"]),
        CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
        CommandItem::new("calculator", "Calculator")
            .group("Suggestions")
            .disabled(true),
        CommandItem::new("profile", "Profile")
            .group("Settings")
            .keywords(["account", "user"])
            .shortcut("mod+p"),
        CommandItem::new("billing", "Billing")
            .group("Settings")
            .keywords(["plan", "invoice"])
            .shortcut("mod+b"),
        CommandItem::new("settings", "Settings")
            .group("Settings")
            .keywords(["preferences"])
            .shortcut("mod+s"),
    ]
}

fn glyph(id: &str) -> Icon {
    match id {
        "calendar" => Lucide::Calendar,
        "calculator" | "billing" => Lucide::FileText,
        "settings" => Lucide::Search,
        _ => Lucide::Star,
    }
}

#[component]
pub fn CommandIcons() -> impl IntoElement {
    view().w_full().max_w(px(360.0)).child(
        command()
            .items(commands())
            .placeholder("Search commands")
            .accessibility_label("Commands with icons")
            .render_item(|entry: &CommandEntry| {
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(icon(glyph(&entry.id)))
                    .child(
                        text(entry.label.clone())
                            .min_w(px(0.0))
                            .flex_1()
                            .truncate(),
                    )
            }),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{CommandItem, command};

#[component]
pub fn CommandChoice() -> impl IntoElement {
    let theme = signal(SharedString::from("system"));
    let themes = move || {
        [("light", "Light"), ("dark", "Dark"), ("system", "System")]
            .map(|(id, label)| {
                CommandItem::new(id, label)
                    .group("Theme")
                    .checked(theme.with(|t| t == id))
            })
            .to_vec()
    };
    view().w_full().max_w(px(300.0)).child(
        command()
            .items(themes)
            .searchable(false)
            .accessibility_label("Theme")
            .on_select(move |id: &SharedString| theme.set(id.clone())),
    )
}`,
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
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{CommandItem, command};

const PAGES: [&str; 22] = [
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

#[component]
pub fn CommandSearch() -> impl IntoElement {
    let query = signal(SharedString::default());
    let found = signal(Vec::<CommandItem>::new());
    let loading = signal(false);
    let pending = stored(None::<Spawned<()>>);
    let search = move |q: &SharedString| {
        query.set(q.clone());
        if let Some(last) = pending.replace(None) {
            last.cancel();
        }
        let words = q.trim().to_lowercase();
        if words.is_empty() {
            found.set(vec![]);
            loading.set(false);
            return;
        }
        loading.set(true);
        // A server's answer, a moment later.
        pending.replace(Some(set_timeout(
            Duration::from_millis(600),
            move || {
                found.set(
                    PAGES
                        .into_iter()
                        .filter(|p| p.to_lowercase().contains(&words))
                        .map(|p| CommandItem::new(p, p).group("Pages"))
                        .collect(),
                );
                loading.set(false);
            },
        )));
    };
    view().w_full().max_w(px(420.0)).child(
        command()
            .items(found)
            .filterable(false)
            .loading(loading)
            .query(move || Some(query.get()))
            .on_query_change(search)
            .placeholder("Search the docs")
            .empty(text(move || {
                if query.with(|q| q.trim().is_empty()) {
                    "Type to search the docs."
                } else {
                    "No pages match."
                }
            }))
            .accessibility_label("Docs"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{CommandItem, Size, command};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "Settings, xs"),
    (Size::Sm, "Settings, sm"),
    (Size::Md, "Settings, md"),
    (Size::Lg, "Settings, lg"),
];

fn settings() -> Vec<CommandItem> {
    vec![
        CommandItem::new("profile", "Profile")
            .group("Settings")
            .keywords(["account", "user"])
            .shortcut("mod+p"),
        CommandItem::new("billing", "Billing")
            .group("Settings")
            .keywords(["plan", "invoice"])
            .shortcut("mod+b"),
        CommandItem::new("settings", "Settings")
            .group("Settings")
            .keywords(["preferences"])
            .shortcut("mod+s"),
    ]
}

#[component]
pub fn CommandSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, label)| {
        view().flex_row().flex_wrap().items_center().gap_3().child(
            view().w_full().max_w(px(360.0)).child(
                command()
                    .size(size)
                    .items(settings())
                    .placeholder("Search settings")
                    .accessibility_label(label),
            ),
        )
    }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{CommandItem, command};

fn commands() -> Vec<CommandItem> {
    vec![
        CommandItem::new("calendar", "Calendar")
            .group("Suggestions")
            .keywords(["date", "events"]),
        CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
        CommandItem::new("calculator", "Calculator")
            .group("Suggestions")
            .disabled(true),
        CommandItem::new("profile", "Profile")
            .group("Settings")
            .keywords(["account", "user"])
            .shortcut("mod+p"),
        CommandItem::new("billing", "Billing")
            .group("Settings")
            .keywords(["plan", "invoice"])
            .shortcut("mod+b"),
        CommandItem::new("settings", "Settings")
            .group("Settings")
            .keywords(["preferences"])
            .shortcut("mod+s"),
    ]
}

#[component]
pub fn CommandEmpty() -> impl IntoElement {
    view().w_full().max_w(px(320.0)).child(
        command()
            .items(commands())
            .default_query("xyz")
            .accessibility_label("No match"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::command;

#[component]
pub fn CommandOwnEmpty() -> impl IntoElement {
    view().w_full().max_w(px(320.0)).child(
        command()
            .items(vec![])
            .empty(text("No recent files."))
            .placeholder("Open a recent file")
            .accessibility_label("Recent files"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{CommandItem, ScopeTokens, command, theme_scope};

fn items() -> Vec<CommandItem> {
    vec![
        CommandItem::new("profile", "Profile")
            .group("Settings")
            .keywords(["account", "user"])
            .shortcut("mod+p"),
        CommandItem::new("billing", "Billing")
            .group("Settings")
            .keywords(["plan", "invoice"])
            .shortcut("mod+b"),
        CommandItem::new("settings", "Settings")
            .group("Settings")
            .keywords(["preferences"])
            .shortcut("mod+s"),
        CommandItem::new("dark", "Dark theme").checked(true),
    ]
}

#[component]
pub fn CommandPhoneRows() -> impl IntoElement {
    view().w_full().max_w(px(360.0)).child(
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("menu-item-separator", "var(--border)")
                    .set("menu-item-check-size-md", "20px"),
            )
            .child(
                command()
                    .items(items())
                    .placeholder("Search settings")
                    .accessibility_label("Settings, a phone's rows"),
            ),
    )
}`,
  },
};
