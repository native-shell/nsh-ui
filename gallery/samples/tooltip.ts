// Generated from `../pages/tooltip.tsx` and `tests/samples/tooltip.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { keymap, Text, View } from "nsh";
import { Button, Kbd, Separator, Tooltip } from "nsh-ui";

const tools = [
  { icon: "plus", label: "New page", keys: "mod+n" },
  { icon: "check", label: "Mark done", keys: "mod+enter" },
  { icon: "arrow-right", label: "Move to…", keys: "mod+shift+m" },
  { icon: "trash-2", label: "Delete", keys: "mod+backspace" },
] as const;

function Toolbar() {
  return (
    <View class="flex-row items-center gap-1 rounded-xl border border-border bg-background p-1 shadow-xs">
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
              <Kbd>
                <Text>{keymap.label(t.keys)}</Text>
              </Kbd>
            </Tooltip>
          }
        />
      ))}
      <Separator orientation="vertical" class="mx-1 h-5 self-center" />
      <Button variant="ghost" size="sm" iconEnd="chevron-down">
        <Text>More</Text>
      </Button>
    </View>
  );
}

export function TooltipOverview() {
  return <Toolbar />;
}`,
    rust: `use nsh_base::theme;
use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{ButtonVariant, IconName, Size, button, kbd, separator, tooltip};

const TOOLS: [(IconName, &str, &str); 4] = [
    (IconName::Plus, "New page", "mod+n"),
    (IconName::Check, "Mark done", "mod+enter"),
    (IconName::ArrowRight, "Move to…", "mod+shift+m"),
    (IconName::Trash2, "Delete", "mod+backspace"),
];

#[component]
pub fn TooltipOverview() -> impl IntoElement {
    view()
        .flex_row()
        .items_center()
        .gap_1()
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().background)
        .p_1()
        .shadow_xs()
        .children(TOOLS.map(|(icon, label, keys)| {
            button()
                .variant(ButtonVariant::Ghost)
                .size(Size::Sm)
                .icon_only(true)
                .icon(icon)
                .accessibility_label(label)
                .tooltip(
                    tooltip().child(label).child(kbd().child(key_label(keys))),
                )
        }))
        .child(
            separator()
                .orientation(Axis::Vertical)
                .mx_1()
                .h_5()
                .self_center(),
        )
        .child(
            button()
                .variant(ButtonVariant::Ghost)
                .size(Size::Sm)
                .icon_end(IconName::ChevronDown)
                .child("More"),
        )
}`,
  },

  sides: {
    tsx: `import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

const placements = ["top", "right", "bottom", "left"] as const;

export function TooltipSides() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {placements.map((p) => (
        <Button
          variant="outline"
          tooltip={
            <Tooltip placement={p}>
              <Text>{p[0].toUpperCase() + p.slice(1)}</Text>
            </Tooltip>
          }
        >
          <Text>{p[0].toUpperCase() + p.slice(1)}</Text>
        </Button>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, tooltip};

const PLACEMENTS: [(Placement, &str); 4] = [
    (Placement::Top, "Top"),
    (Placement::Right, "Right"),
    (Placement::Bottom, "Bottom"),
    (Placement::Left, "Left"),
];

#[component]
pub fn TooltipSides() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(PLACEMENTS.map(|(placement, name)| {
            button()
                .variant(ButtonVariant::Outline)
                .tooltip(tooltip().placement(placement).child(name))
                .child(name)
        }))
}`,
  },

  save: {
    tsx: `import { keymap, Text } from "nsh";
import { Button, Kbd, Tooltip } from "nsh-ui";

export function TooltipSave() {
  return (
    <Button
      tooltip={
        <Tooltip>
          <Text>Save</Text>
          <Kbd>
            <Text>{keymap.label("mod+s")}</Text>
          </Kbd>
        </Tooltip>
      }
    >
      <Text>Save</Text>
    </Button>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{button, kbd, tooltip};

#[component]
pub fn TooltipSave() -> impl IntoElement {
    button()
        .tooltip(
            tooltip()
                .child("Save")
                .child(kbd().child(key_label("mod+s"))),
        )
        .child("Save")
}`,
  },

  cutTitle: {
    tsx: `import { Text, View } from "nsh";
import { Tooltip } from "nsh-ui";

const long =
  "Quarterly planning notes, including the hiring plan, the roadmap for the second half and the open questions from the offsite";

export function TooltipCutTitle() {
  return (
    <View class="w-56 flex-row items-center gap-2 rounded-md border border-border px-3 py-2">
      <Text
        class="flex-1 truncate text-sm text-foreground"
        tooltip={
          <Tooltip placement="top">
            <Text>{long}</Text>
          </Tooltip>
        }
      >
        {long}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::tooltip;

const LONG: &str = "Quarterly planning notes, including the hiring plan, \\
                    the roadmap for the second half and the open questions \\
                    from the offsite";

#[component]
pub fn TooltipCutTitle() -> impl IntoElement {
    view()
        .w_56()
        .flex_row()
        .items_center()
        .gap_2()
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .px_3()
        .py_2()
        .child(
            text(LONG)
                .flex_1()
                .truncate()
                .text_sm()
                .text_color(move || theme().foreground)
                .tooltip(tooltip().placement(Placement::Top).child(LONG)),
        )
}`,
  },

  delay: {
    tsx: `import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

const delays = [0, 500, 1000];

export function TooltipDelay() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {delays.map((d) => (
        <Button
          variant="outline"
          tooltip={
            <Tooltip delay={d}>
              <Text>{\`Shown after \${d} ms\`}</Text>
            </Tooltip>
          }
        >
          <Text>{\`\${d} ms\`}</Text>
        </Button>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, tooltip};

#[component]
pub fn TooltipDelay() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children([0.0, 500.0, 1000.0].map(|delay| {
            button()
                .variant(ButtonVariant::Outline)
                .tooltip(
                    tooltip()
                        .delay(delay)
                        .child(format!("Shown after {delay} ms")),
                )
                .child(format!("{delay} ms"))
        }))
}`,
  },

  followsRest: {
    tsx: `import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

export function TooltipFollowsRest() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button
        disabled
        tooltip={
          <Tooltip>
            <Text>Nothing to save yet</Text>
          </Tooltip>
        }
      >
        <Text>Save</Text>
      </Button>
      <Button
        variant="outline"
        tooltip={
          <Tooltip disabled>
            <Text>Never shown</Text>
          </Tooltip>
        }
      >
        <Text>No tooltip</Text>
      </Button>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, tooltip};

#[component]
pub fn TooltipFollowsRest() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .disabled(true)
                .tooltip(tooltip().child("Nothing to save yet"))
                .child("Save"),
        )
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .tooltip(tooltip().disabled(true).child("Never shown"))
                .child("No tooltip"),
        )
}`,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

export function TooltipControlled() {
  const open = signal(false);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View
        tooltip={
          <Tooltip open={open()} onOpenChange={(e) => open.set(e.open)}>
            <Text>Synced 2 minutes ago</Text>
          </Tooltip>
        }
      >
        <Button variant="outline">
          <Text>Status</Text>
        </Button>
      </View>
      <Button variant="ghost" onPress={() => open.set(!open())}>
        <Text>{open() ? "Hide" : "Show"}</Text>
      </Button>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, TooltipEvent, button, tooltip};

#[component]
pub fn TooltipControlled() -> impl IntoElement {
    let open = signal(false);
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            view()
                .tooltip(
                    tooltip()
                        .open(move || Some(open.get()))
                        .on_open_change(move |e: &TooltipEvent| {
                            if let TooltipEvent::OpenChange(next, _) = e {
                                open.set(*next);
                            }
                        })
                        .child("Synced 2 minutes ago"),
                )
                .child(
                    button().variant(ButtonVariant::Outline).child("Status"),
                ),
        )
        .child(
            button()
                .variant(ButtonVariant::Ghost)
                .on_press(move |_: &_| open.set(!open.get()))
                .child(text(move || if open.get() { "Hide" } else { "Show" })),
        )
}`,
  },
};
