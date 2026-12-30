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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{kbd, kbd_group, separator};

const COMMANDS: [(&str, &[(&str, &str)]); 2] = [
    (
        "Files",
        &[("New file", "mod+n"), ("Open…", "mod+o"), ("Save", "mod+s")],
    ),
    (
        "View",
        &[
            ("Toggle sidebar", "mod+b"),
            ("Command palette", "mod+shift+p"),
        ],
    ),
];

fn key_caps(combo: &str) -> Vec<String> {
    key_label(combo)
        .split_inclusive(['⌘', '⇧', '⌥', '⌃'])
        .flat_map(|keys| keys.split('+'))
        .filter(|key| !key.is_empty())
        .map(str::to_owned)
        .collect()
}

fn shortcut(keys: &str) -> impl IntoElement {
    kbd_group().children(key_caps(keys).into_iter().map(|key| kbd().child(key)))
}

#[component]
pub fn KbdOverview() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(380.0))
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().popover)
        .shadow_md()
        .child(
            view()
                .h_11()
                .flex_row()
                .items_center()
                .gap_2()
                .border_b_1()
                .border_color(move || theme().border)
                .px_3()
                .child(
                    icon(Lucide::Search)
                        .size(px(16.0))
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text("Type a command or search…")
                        .flex_1()
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(kbd().child("Esc")),
        )
        .child(view().p_1().children(COMMANDS.iter().enumerate().map(
            |(i, (group, items))| {
                view()
                    .child((i > 0).then(|| separator().my_1()))
                    .child(
                        text(*group)
                            .px_2()
                            .pb_1()
                            .pt_2()
                            .text_xs()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().muted_foreground),
                    )
                    .children(items.iter().enumerate().map(
                        move |(j, (label, keys))| {
                            let first = i == 0 && j == 0;
                            view()
                                .h_8()
                                .flex_row()
                                .items_center()
                                .justify_between()
                                .rounded_sm()
                                .px_2()
                                .when(first, |row| {
                                    row.bg(move || theme().accent)
                                })
                                .child(text(*label).text_sm().text_color(
                                    move || {
                                        if first {
                                            theme().accent_foreground
                                        } else {
                                            theme().popover_foreground
                                        }
                                    },
                                ))
                                .child(shortcut(keys))
                        },
                    ))
            },
        )))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::kbd;

const KEYS: [&str; 8] = ["⌘", "⇧", "⌥", "⌃", "Esc", "Enter", "Tab", "←"];

#[component]
pub fn KbdKeys() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(KEYS.map(|key| kbd().child(key)))
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{kbd, kbd_group};

#[component]
pub fn KbdChord() -> impl IntoElement {
    kbd_group()
        .child(kbd().child("Ctrl"))
        .child(
            text("+")
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
        .child(kbd().child("B"))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{kbd, kbd_group};

fn key_caps(combo: &str) -> Vec<String> {
    key_label(combo)
        .split_inclusive(['⌘', '⇧', '⌥', '⌃'])
        .flat_map(|keys| keys.split('+'))
        .filter(|key| !key.is_empty())
        .map(str::to_owned)
        .collect()
}

fn shortcut(keys: &str) -> impl IntoElement {
    kbd_group().children(key_caps(keys).into_iter().map(|key| kbd().child(key)))
}

#[component]
pub fn KbdPlatform() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_6()
        .child(shortcut("mod+k"))
        .child(shortcut("mod+shift+p"))
        .child(shortcut("alt+enter"))
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{ButtonVariant, button, kbd};

#[component]
pub fn KbdInButton() -> impl IntoElement {
    button()
        .variant(ButtonVariant::Outline)
        .w_72()
        .justify_between()
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(
                    icon(Lucide::Search)
                        .size(px(14.0))
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text("Search documentation…")
                        .font_weight(FontWeight::NORMAL)
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(kbd().child(key_label("mod+k")))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{button, kbd, tooltip};

#[component]
pub fn KbdInTooltip() -> impl IntoElement {
    view()
        .tooltip(
            tooltip()
                .child("Save")
                .child(kbd().child(key_label("mod+s"))),
        )
        .child(button().child("Save"))
}`,
  },
};
