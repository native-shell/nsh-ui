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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, badge, separator, switch};

struct Setting {
    id: &'static str,
    title: &'static str,
    description: &'static str,
}

const SETTINGS: [Setting; 3] = [
    Setting {
        id: "sync",
        title: "Sync across devices",
        description: "Your settings follow you to every signed-in device.",
    },
    Setting {
        id: "updates",
        title: "Install updates automatically",
        description: "Restart when you are ready; nothing is lost.",
    },
    Setting {
        id: "beta",
        title: "Try features early",
        description: "Turn on what is still being built. It may change.",
    },
];

#[component]
pub fn SwitchOverview() -> impl IntoElement {
    let on = signal(vec!["sync", "updates"]);
    view()
        .w_full()
        .max_w(px(440.0))
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .children(SETTINGS.into_iter().enumerate().map(|(i, s)| {
            let id = s.id;
            let beta = (id == "beta")
                .then(|| badge().variant(BadgeVariant::Outline).child("Beta"));
            view().child((i > 0).then(separator)).child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_6()
                    .p_4()
                    .child(
                        view()
                            .flex_1()
                            .gap_1()
                            .child(
                                view()
                                    .h_5()
                                    .flex_row()
                                    .items_center()
                                    .gap_2()
                                    .child(
                                        text(s.title)
                                            .text_sm()
                                            .font_weight(FontWeight::MEDIUM)
                                            .text_color(move || {
                                                theme().card_foreground
                                            }),
                                    )
                                    .child(beta),
                            )
                            .child(
                                text(s.description).text_sm().text_color(
                                    move || theme().muted_foreground,
                                ),
                            ),
                    )
                    .child(
                        switch()
                            .checked(move || on.with(|on| on.contains(&id)))
                            .accessibility_label(s.title)
                            .on_change(move |checked: &bool| {
                                on.update(|on| {
                                    if *checked {
                                        on.push(id);
                                    } else {
                                        on.retain(|x| *x != id);
                                    }
                                });
                            }),
                    ),
            )
        }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::switch;

struct State {
    label: &'static str,
    checked: bool,
    disabled: bool,
}

const STATES: [State; 4] = [
    State {
        label: "Off",
        checked: false,
        disabled: false,
    },
    State {
        label: "On",
        checked: true,
        disabled: false,
    },
    State {
        label: "Disabled",
        checked: false,
        disabled: true,
    },
    State {
        label: "Disabled, on",
        checked: true,
        disabled: true,
    },
];

#[component]
pub fn SwitchStates() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_x_10()
        .gap_y_4()
        .children(STATES.map(|s| {
            let on = signal(s.checked);
            view().child(
                switch()
                    .checked(on)
                    .disabled(s.disabled)
                    .on_change(move |checked: &bool| on.set(*checked))
                    .child(s.label),
            )
        }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, switch};

const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

#[component]
pub fn SwitchSizes() -> impl IntoElement {
    let on = signal(true);
    let bluetooth = signal(false);
    view().gap_4().children(SIZES.map(|size| {
        view().flex_row().flex_wrap().items_center().gap_3().child(
            view()
                .flex_row()
                .items_center()
                .gap_8()
                .child(
                    switch()
                        .size(size)
                        .checked(on)
                        .on_change(move |checked: &bool| on.set(*checked))
                        .child("Airplane mode"),
                )
                .child(
                    switch()
                        .size(size)
                        .checked(bluetooth)
                        .on_change(move |checked: &bool| {
                            bluetooth.set(*checked)
                        })
                        .child("Bluetooth"),
                ),
        )
    }))
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::switch;

#[component]
pub fn SwitchMutedLabel() -> impl IntoElement {
    let quiet = signal(true);
    switch()
        .checked(quiet)
        .on_change(move |checked: &bool| quiet.set(*checked))
        .label_style(|s| {
            s.font_weight(FontWeight::NORMAL)
                .text_color(move || theme().muted_foreground)
        })
        .thumb_style(|s| s.shadow_md())
        .child("Quiet hours")
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::switch;

#[component]
pub fn SwitchLabelFirst() -> impl IntoElement {
    let wifi = signal(true);
    switch()
        .checked(wifi)
        .on_change(move |checked: &bool| wifi.set(*checked))
        .flex_row_reverse()
        .child("Wi-Fi")
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, Size, badge, switch, table, table_body, table_cell,
    table_head, table_header, table_row,
};

const FLAGS: [(&str, &str, bool); 3] = [
    ("new-checkout", "Production", true),
    ("dark-mode-v2", "Staging", false),
    ("ai-summaries", "Preview", true),
];

// The columns: a cell's own look is made of classes, which only classes
// change.
const NAME: &str = "pl-4";
const ENVIRONMENT: &str = "w-28 flex-none";
const SWITCH: &str = "w-16 flex-none items-end pr-4";

#[component]
pub fn SwitchFlags() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(520.0))
        .self_center()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .child(
            table()
                .size(Size::Lg)
                .accessibility_label("Feature flags")
                .child(
                    table_header().child(
                        table_row()
                            .child(
                                table_head()
                                    .app_class(Some(NAME.into()))
                                    .child("Flag"),
                            )
                            .child(
                                table_head()
                                    .app_class(Some(ENVIRONMENT.into()))
                                    .child("Environment"),
                            )
                            .child(
                                table_head()
                                    .app_class(Some(SWITCH.into()))
                                    .child("On"),
                            ),
                    ),
                )
                .child(table_body().children(FLAGS.map(|(name, env, on)| {
                    let on = signal(on);
                    table_row()
                        .child(table_cell().app_class(Some(NAME.into())).child(
                            text(name).font_family(move || {
                                theme()
                                    .font_mono
                                    .clone()
                                    .unwrap_or("monospace".into())
                            }),
                        ))
                        .child(
                            table_cell()
                                .app_class(Some(ENVIRONMENT.into()))
                                .child(
                                    badge()
                                        .variant(BadgeVariant::Secondary)
                                        .child(env),
                                ),
                        )
                        .child(
                            table_cell().app_class(Some(SWITCH.into())).child(
                                switch()
                                    .size(Size::Sm)
                                    .checked(on)
                                    .accessibility_label(name)
                                    .on_change(move |checked: &bool| {
                                        on.set(*checked);
                                    }),
                            ),
                        )
                }))),
        )
}`,
  },
};
