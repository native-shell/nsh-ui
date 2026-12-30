// Generated from `../pages/badge.tsx` and `tests/samples/badge.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Badge, type BadgeVariant, Icon } from "nsh-ui";

const variants: { variant: BadgeVariant; label: string }[] = [
  { variant: "default", label: "Default" },
  { variant: "secondary", label: "Secondary" },
  { variant: "destructive", label: "Destructive" },
  { variant: "outline", label: "Outline" },
  { variant: "success", label: "Success" },
  { variant: "warning", label: "Warning" },
  { variant: "info", label: "Info" },
];

export function BadgeOverview() {
  return (
    <View class="w-full sm:max-w-[480px] gap-6 sm:gap-8">
      <View class="gap-3 rounded-xl border border-border p-5">
        <View class="flex-row items-center gap-2">
          <Badge>
            <Icon name="check" />
            <Text>Open</Text>
          </Badge>
          <Text class="text-xs text-muted-foreground">
            #1284 · opened 2 days ago
          </Text>
        </View>
        <Text class="text-lg font-semibold tracking-tight text-foreground">
          The sidebar flickers while the window resizes
        </Text>
        <View class="flex-row flex-wrap items-center gap-1.5">
          <Badge variant="destructive">
            <Text>bug</Text>
          </Badge>
          <Badge variant="secondary">
            <Text>desktop</Text>
          </Badge>
          <Badge variant="outline">
            <Text>v2.4.0</Text>
          </Badge>
          <Badge variant="outline">
            <Text>needs review</Text>
          </Badge>
        </View>
      </View>
      <View class="flex-row flex-wrap items-center justify-center gap-2">
        {variants.map((v) => (
          <Badge variant={v.variant}>
            <Text>{v.label}</Text>
          </Badge>
        ))}
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, IconName, badge, icon};

const VARIANTS: [(BadgeVariant, &str); 7] = [
    (BadgeVariant::Default, "Default"),
    (BadgeVariant::Secondary, "Secondary"),
    (BadgeVariant::Destructive, "Destructive"),
    (BadgeVariant::Outline, "Outline"),
    (BadgeVariant::Success, "Success"),
    (BadgeVariant::Warning, "Warning"),
    (BadgeVariant::Info, "Info"),
];

#[component]
pub fn BadgeOverview() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(480.0))
        .gap_8()
        .child(
            view()
                .gap_3()
                .rounded_xl()
                .border_1()
                .border_color(move || theme().border)
                .p_5()
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(
                            badge()
                                .child(icon().name(IconName::Check))
                                .child("Open"),
                        )
                        .child(
                            text("#1284 · opened 2 days ago")
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        ),
                )
                .child(
                    text("The sidebar flickers while the window resizes")
                        .text_lg()
                        .font_weight(FontWeight::SEMIBOLD)
                        .letter_spacing(px(18.0 * -0.025))
                        .text_color(move || theme().foreground),
                )
                .child(
                    view()
                        .flex_row()
                        .flex_wrap()
                        .items_center()
                        .gap_1p5()
                        .child(
                            badge()
                                .variant(BadgeVariant::Destructive)
                                .child("bug"),
                        )
                        .child(
                            badge()
                                .variant(BadgeVariant::Secondary)
                                .child("desktop"),
                        )
                        .child(
                            badge()
                                .variant(BadgeVariant::Outline)
                                .child("v2.4.0"),
                        )
                        .child(
                            badge()
                                .variant(BadgeVariant::Outline)
                                .child("needs review"),
                        ),
                ),
        )
        .child(
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .justify_center()
                .gap_2()
                .children(VARIANTS.map(|(variant, label)| {
                    badge().variant(variant).child(label)
                })),
        )
}`,
  },

  statuses: {
    tsx: `import { Text, View } from "nsh";
import { Badge, type BadgeVariant } from "nsh-ui";

const releases: {
  name: string;
  date: string;
  status: string;
  variant: BadgeVariant;
}[] = [
  { name: "v2.4.0", date: "Today", status: "Published", variant: "default" },
  {
    name: "v2.4.0-rc.2",
    date: "Yesterday",
    status: "Draft",
    variant: "secondary",
  },
  { name: "v2.3.9", date: "Mar 12", status: "Failed", variant: "destructive" },
  { name: "v2.3.8", date: "Mar 4", status: "Archived", variant: "outline" },
];

export function BadgeStatuses() {
  return (
    <View class="w-full sm:max-w-[460px] self-center rounded-lg border border-border">
      {releases.map((r, i) => (
        <View
          class={\`flex-row items-center gap-3 px-4 py-3 \${i > 0 ? "border-t border-border" : ""}\`}
        >
          <Text class="flex-1 font-mono text-sm text-foreground">{r.name}</Text>
          <Text class="text-sm text-muted-foreground">{r.date}</Text>
          <View class="w-24 items-end">
            <Badge variant={r.variant}>
              <Text>{r.status}</Text>
            </Badge>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, badge};

/// The theme's fixed-width font, or the system's.
fn mono() -> SharedString {
    theme().font_mono.clone().unwrap_or("monospace".into())
}

struct Release {
    name: &'static str,
    date: &'static str,
    status: &'static str,
    variant: BadgeVariant,
}

const RELEASES: [Release; 4] = [
    Release {
        name: "v2.4.0",
        date: "Today",
        status: "Published",
        variant: BadgeVariant::Default,
    },
    Release {
        name: "v2.4.0-rc.2",
        date: "Yesterday",
        status: "Draft",
        variant: BadgeVariant::Secondary,
    },
    Release {
        name: "v2.3.9",
        date: "Mar 12",
        status: "Failed",
        variant: BadgeVariant::Destructive,
    },
    Release {
        name: "v2.3.8",
        date: "Mar 4",
        status: "Archived",
        variant: BadgeVariant::Outline,
    },
];

#[component]
pub fn BadgeStatuses() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(460.0))
        .self_center()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .children(RELEASES.into_iter().enumerate().map(|(i, r)| {
            view()
                .flex_row()
                .items_center()
                .gap_3()
                .px_4()
                .py_3()
                .when(i > 0, |row| {
                    row.border_t_1().border_color(move || theme().border)
                })
                .child(
                    text(r.name)
                        .flex_1()
                        .font_family(mono)
                        .text_sm()
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(r.date)
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    view()
                        .w_24()
                        .items_end()
                        .child(badge().variant(r.variant).child(r.status)),
                )
        }))
}`,
  },

  tints: {
    tsx: `import { Text, View } from "nsh";
import { Badge, type BadgeVariant } from "nsh-ui";

const tickets: {
  id: string;
  title: string;
  status: string;
  variant: BadgeVariant;
}[] = [
  {
    id: "#1042",
    title: "Refund request",
    status: "Resolved",
    variant: "success",
  },
  {
    id: "#1041",
    title: "Address change",
    status: "Waiting",
    variant: "warning",
  },
  {
    id: "#1040",
    title: "Card not received",
    status: "In progress",
    variant: "info",
  },
  {
    id: "#1039",
    title: "Duplicate charge",
    status: "Escalated",
    variant: "destructive",
  },
  {
    id: "#1038",
    title: "Password reset",
    status: "Closed",
    variant: "secondary",
  },
];

export function BadgeTints() {
  return (
    <View class="w-full sm:max-w-[460px] self-center rounded-lg border border-border">
      {tickets.map((r, i) => (
        <View
          class={\`flex-row items-center gap-3 px-4 py-3 \${i > 0 ? "border-t border-border" : ""}\`}
        >
          <Text class="font-mono text-sm text-muted-foreground">{r.id}</Text>
          <Text class="flex-1 text-sm text-foreground">{r.title}</Text>
          <View class="w-24 items-end">
            <Badge variant={r.variant}>
              <Text>{r.status}</Text>
            </Badge>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, badge};

/// The theme's fixed-width font, or the system's.
fn mono() -> SharedString {
    theme().font_mono.clone().unwrap_or("monospace".into())
}

struct Ticket {
    id: &'static str,
    title: &'static str,
    status: &'static str,
    variant: BadgeVariant,
}

const TICKETS: [Ticket; 5] = [
    Ticket {
        id: "#1042",
        title: "Refund request",
        status: "Resolved",
        variant: BadgeVariant::Success,
    },
    Ticket {
        id: "#1041",
        title: "Address change",
        status: "Waiting",
        variant: BadgeVariant::Warning,
    },
    Ticket {
        id: "#1040",
        title: "Card not received",
        status: "In progress",
        variant: BadgeVariant::Info,
    },
    Ticket {
        id: "#1039",
        title: "Duplicate charge",
        status: "Escalated",
        variant: BadgeVariant::Destructive,
    },
    Ticket {
        id: "#1038",
        title: "Password reset",
        status: "Closed",
        variant: BadgeVariant::Secondary,
    },
];

#[component]
pub fn BadgeTints() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(460.0))
        .self_center()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .children(TICKETS.into_iter().enumerate().map(|(i, t)| {
            view()
                .flex_row()
                .items_center()
                .gap_3()
                .px_4()
                .py_3()
                .when(i > 0, |row| {
                    row.border_t_1().border_color(move || theme().border)
                })
                .child(
                    text(t.id)
                        .font_family(mono)
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text(t.title)
                        .flex_1()
                        .text_sm()
                        .text_color(move || theme().foreground),
                )
                .child(
                    view()
                        .w_24()
                        .items_end()
                        .child(badge().variant(t.variant).child(t.status)),
                )
        }))
}`,
  },

  dot: {
    tsx: `import { Text, View } from "nsh";
import { Badge, type BadgeVariant } from "nsh-ui";

const tickets: {
  id: string;
  title: string;
  status: string;
  variant: BadgeVariant;
}[] = [
  {
    id: "#1042",
    title: "Refund request",
    status: "Resolved",
    variant: "success",
  },
  {
    id: "#1041",
    title: "Address change",
    status: "Waiting",
    variant: "warning",
  },
  {
    id: "#1040",
    title: "Card not received",
    status: "In progress",
    variant: "info",
  },
  {
    id: "#1039",
    title: "Duplicate charge",
    status: "Escalated",
    variant: "destructive",
  },
  {
    id: "#1038",
    title: "Password reset",
    status: "Closed",
    variant: "secondary",
  },
];

export function BadgeDot() {
  return (
    <View class="w-full sm:max-w-[460px] self-center rounded-lg border border-border">
      {tickets.map((r, i) => (
        <View
          class={\`flex-row items-center gap-3 px-4 py-3 \${i > 0 ? "border-t border-border" : ""}\`}
        >
          <Text class="font-mono text-sm text-muted-foreground">{r.id}</Text>
          <Text class="flex-1 text-sm text-foreground">{r.title}</Text>
          <View class="w-28">
            <Badge variant={r.variant} presentation="dot">
              <Text>{r.status}</Text>
            </Badge>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgePresentation, BadgeVariant, badge};

/// The theme's fixed-width font, or the system's.
fn mono() -> SharedString {
    theme().font_mono.clone().unwrap_or("monospace".into())
}

struct Ticket {
    id: &'static str,
    title: &'static str,
    status: &'static str,
    variant: BadgeVariant,
}

const TICKETS: [Ticket; 5] = [
    Ticket {
        id: "#1042",
        title: "Refund request",
        status: "Resolved",
        variant: BadgeVariant::Success,
    },
    Ticket {
        id: "#1041",
        title: "Address change",
        status: "Waiting",
        variant: BadgeVariant::Warning,
    },
    Ticket {
        id: "#1040",
        title: "Card not received",
        status: "In progress",
        variant: BadgeVariant::Info,
    },
    Ticket {
        id: "#1039",
        title: "Duplicate charge",
        status: "Escalated",
        variant: BadgeVariant::Destructive,
    },
    Ticket {
        id: "#1038",
        title: "Password reset",
        status: "Closed",
        variant: BadgeVariant::Secondary,
    },
];

#[component]
pub fn BadgeDot() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(460.0))
        .self_center()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .children(TICKETS.into_iter().enumerate().map(|(i, t)| {
            view()
                .flex_row()
                .items_center()
                .gap_3()
                .px_4()
                .py_3()
                .when(i > 0, |row| {
                    row.border_t_1().border_color(move || theme().border)
                })
                .child(
                    text(t.id)
                        .font_family(mono)
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text(t.title)
                        .flex_1()
                        .text_sm()
                        .text_color(move || theme().foreground),
                )
                .child(
                    view().w_28().child(
                        badge()
                            .variant(t.variant)
                            .presentation(BadgePresentation::Dot)
                            .child(t.status),
                    ),
                )
        }))
}`,
  },

  icon: {
    tsx: `import { Text, View } from "nsh";
import { Badge, Icon } from "nsh-ui";

export function BadgeIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Badge variant="secondary">
        <Icon name="check" />
        <Text>Verified</Text>
      </Badge>
      <Badge variant="outline">
        <Text>Next</Text>
        <Icon name="arrow-right" />
      </Badge>
      <Badge variant="destructive">
        <Icon name="trash-2" />
        <Text>Deleted</Text>
      </Badge>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, IconName, badge, icon};

#[component]
pub fn BadgeIcon() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            badge()
                .variant(BadgeVariant::Secondary)
                .child(icon().name(IconName::Check))
                .child("Verified"),
        )
        .child(
            badge()
                .variant(BadgeVariant::Outline)
                .child("Next")
                .child(icon().name(IconName::ArrowRight)),
        )
        .child(
            badge()
                .variant(BadgeVariant::Destructive)
                .child(icon().name(IconName::Trash2))
                .child("Deleted"),
        )
}`,
  },

  counts: {
    tsx: `import { Text, View } from "nsh";
import { Badge } from "nsh-ui";

const inbox = [
  { label: "Inbox", count: "28" },
  { label: "Mentions", count: "3" },
  { label: "Archive", count: "" },
];

export function BadgeCounts() {
  return (
    <View class="w-full sm:w-48 gap-1">
      {inbox.map((item) => (
        <View class="h-8 flex-row items-center justify-between rounded-md px-2">
          <Text class="text-sm text-foreground">{item.label}</Text>
          <View class="justify-center">
            <If when={item.count}>
              <Badge
                variant={item.label === "Mentions" ? "default" : "secondary"}
                class="px-1 tabular-nums"
              >
                <Text>{item.count}</Text>
              </Badge>
            </If>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, badge};

const INBOX: [(&str, Option<&str>); 3] = [
    ("Inbox", Some("28")),
    ("Mentions", Some("3")),
    ("Archive", None),
];

#[component]
pub fn BadgeCounts() -> impl IntoElement {
    view().w_48().gap_1().children(INBOX.map(|(label, count)| {
        view()
            .h_8()
            .flex_row()
            .items_center()
            .justify_between()
            .rounded_md()
            .px_2()
            .child(text(label).text_sm().text_color(move || theme().foreground))
            .child(view().justify_center().child(count.map(|count| {
                badge()
                    .variant(if label == "Mentions" {
                        BadgeVariant::Default
                    } else {
                        BadgeVariant::Secondary
                    })
                    .px_1()
                    .tabular_nums()
                    .child(count)
            })))
    }))
}`,
  },

  long: {
    tsx: `import { Text, View } from "nsh";
import { Badge } from "nsh-ui";

export function BadgeLong() {
  return (
    <View class="w-40">
      <Badge variant="secondary">
        <Text>A label much too long for its place</Text>
      </Badge>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, badge};

#[component]
pub fn BadgeLong() -> impl IntoElement {
    view().w_40().child(
        badge()
            .variant(BadgeVariant::Secondary)
            .child("A label much too long for its place"),
    )
}`,
  },

  restyled: {
    tsx: `import { Text, View } from "nsh";
import { Badge } from "nsh-ui";

const counts = ["3", "28", "99+"];

export function BadgeRestyled() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Badge variant="outline" labelClass="uppercase tracking-wide">
        <Text>Beta</Text>
      </Badge>
      <Badge class="rounded-sm">
        <Text>Square</Text>
      </Badge>
      {counts.map((n) => (
        <Badge variant="destructive" class="px-1 tabular-nums">
          <Text>{n}</Text>
        </Badge>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, badge};

#[component]
pub fn BadgeRestyled() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            badge()
                .variant(BadgeVariant::Outline)
                .label_style(|s| s.uppercase().letter_spacing(px(0.3)))
                .child("Beta"),
        )
        .child(badge().rounded_sm().child("Square"))
        .children(["3", "28", "99+"].map(|n| {
            badge()
                .variant(BadgeVariant::Destructive)
                .px_1()
                .tabular_nums()
                .child(n)
        }))
}`,
  },
};
