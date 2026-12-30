// Generated from `../pages/radio-group.tsx` and `tests/samples/radio_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
} from "nsh-ui";

const shipping = [
  { value: "standard", label: "Standard", note: "4 to 6 business days · Free" },
  { value: "express", label: "Express", note: "2 to 3 business days · $9" },
  { value: "overnight", label: "Overnight", note: "Next business day · $24" },
  {
    value: "pickup",
    label: "Pick up in store",
    note: "No store near this address",
    disabled: true,
  },
];

export function RadioGroupOverview() {
  const choice = signal<string | undefined>("express");
  return (
    <View class="w-full sm:max-w-[380px] gap-4">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">Delivery</Text>
        <Text class="text-sm text-muted-foreground">
          Arrives at 221B Baker Street.
        </Text>
      </View>
      <RadioGroup
        accessibilityLabel="Delivery"
        value={choice()}
        onChange={(e) => choice.set(e.value)}
        class="gap-4"
      >
        {shipping.map((s) => (
          <Field orientation="horizontal" disabled={s.disabled}>
            <RadioGroupItem value={s.value} accessibilityLabel={s.label} />
            <FieldContent>
              <FieldLabel>
                <Text>{s.label}</Text>
              </FieldLabel>
              <FieldDescription>
                <Text>{s.note}</Text>
              </FieldDescription>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    FieldOrientation, field, field_content, field_description, field_label,
    radio_group, radio_group_item,
};

struct Shipping {
    value: &'static str,
    label: &'static str,
    note: &'static str,
    disabled: bool,
}

const SHIPPING: [Shipping; 4] = [
    Shipping {
        value: "standard",
        label: "Standard",
        note: "4 to 6 business days · Free",
        disabled: false,
    },
    Shipping {
        value: "express",
        label: "Express",
        note: "2 to 3 business days · $9",
        disabled: false,
    },
    Shipping {
        value: "overnight",
        label: "Overnight",
        note: "Next business day · $24",
        disabled: false,
    },
    Shipping {
        value: "pickup",
        label: "Pick up in store",
        note: "No store near this address",
        disabled: true,
    },
];

#[component]
pub fn RadioGroupOverview() -> impl IntoElement {
    let choice = signal(SharedString::from("express"));
    view()
        .w_full()
        .max_w(px(380.0))
        .gap_4()
        .child(
            view()
                .gap_1()
                .child(
                    text("Delivery")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text("Arrives at 221B Baker Street.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            radio_group()
                .accessibility_label("Delivery")
                .value(move || choice.get())
                .on_change(move |value: &SharedString| {
                    choice.set(value.clone())
                })
                .gap_4()
                .children(SHIPPING.map(|s| {
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .disabled(s.disabled)
                        .child(
                            radio_group_item()
                                .value(s.value)
                                .accessibility_label(s.label),
                        )
                        .child(
                            field_content()
                                .child(field_label().child(s.label))
                                .child(field_description().child(s.note)),
                        )
                })),
        )
}`,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

const plans = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "lifetime", label: "Lifetime", disabled: true },
];

const states: {
  label: string;
  value?: string;
  invalid?: boolean;
  disabled?: boolean;
}[] = [
  { label: "At rest", value: "monthly" },
  { label: "Nothing checked" },
  { label: "Invalid", invalid: true },
  { label: "Disabled", disabled: true, value: "yearly" },
];

export function RadioGroupStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-10 gap-y-6">
      {states.map((s) => (
        <View class="flex-1 min-w-36 gap-3">
          <Text class="text-xs font-medium text-muted-foreground">
            {s.label}
          </Text>
          <RadioGroup
            accessibilityLabel={s.label}
            value={s.value}
            invalid={s.invalid}
            disabled={s.disabled}
          >
            {plans.map((p) => (
              <RadioGroupItem value={p.value} disabled={p.disabled}>
                <Text>{p.label}</Text>
              </RadioGroupItem>
            ))}
          </RadioGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{RadioGroupElement, radio_group, radio_group_item};

fn plans(
    label: &'static str,
    value: Option<&'static str>,
) -> RadioGroupElement {
    radio_group()
        .accessibility_label(label)
        .value(value.map(SharedString::from))
        .child(radio_group_item().value("monthly").child("Monthly"))
        .child(radio_group_item().value("yearly").child("Yearly"))
        .child(
            radio_group_item()
                .value("lifetime")
                .disabled(true)
                .child("Lifetime"),
        )
}

#[component]
pub fn RadioGroupStates() -> impl IntoElement {
    let states = [
        ("At rest", plans("At rest", Some("monthly"))),
        ("Nothing checked", plans("Nothing checked", None)),
        ("Invalid", plans("Invalid", None).invalid(true)),
        ("Disabled", plans("Disabled", Some("yearly")).disabled(true)),
    ];
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_x_10()
        .gap_y_6()
        .children(states.map(|(label, group)| {
            view()
                .flex_1()
                .min_w_36()
                .gap_3()
                .child(
                    text(label)
                        .text_xs()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().muted_foreground),
                )
                .child(group)
        }))
}`,
  },

  destructive: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

export function RadioGroupDestructive() {
  return (
    <RadioGroup accessibilityLabel="Parts" value="a" class="flex-row gap-6">
      <RadioGroupItem
        value="a"
        indicatorClass="border-destructive"
        dotClass="bg-destructive"
      >
        <Text>Delete</Text>
      </RadioGroupItem>
      <RadioGroupItem value="b">
        <Text>Keep</Text>
      </RadioGroupItem>
    </RadioGroup>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{radio_group, radio_group_item};

#[component]
pub fn RadioGroupDestructive() -> impl IntoElement {
    radio_group()
        .accessibility_label("Parts")
        .value("a")
        .flex_row()
        .gap_6()
        .child(
            radio_group_item()
                .value("a")
                .indicator_style(|s| {
                    s.border_color(move || theme().destructive)
                })
                .dot_style(|s| s.bg(move || theme().destructive))
                .child("Delete"),
        )
        .child(radio_group_item().value("b").child("Keep"))
}`,
  },

  muted: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

export function RadioGroupMuted() {
  return (
    <RadioGroup accessibilityLabel="Muted" value="a" class="flex-row gap-6">
      <RadioGroupItem value="a" labelClass="font-normal text-muted-foreground">
        <Text>Quiet</Text>
      </RadioGroupItem>
      <RadioGroupItem value="b" labelClass="font-normal text-muted-foreground">
        <Text>Calm</Text>
      </RadioGroupItem>
    </RadioGroup>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{radio_group, radio_group_item};

#[component]
pub fn RadioGroupMuted() -> impl IntoElement {
    radio_group()
        .accessibility_label("Muted")
        .value("a")
        .flex_row()
        .gap_6()
        .children([("a", "Quiet"), ("b", "Calm")].map(|(value, label)| {
            radio_group_item()
                .value(value)
                .label_style(|s| {
                    s.font_weight(FontWeight::NORMAL)
                        .text_color(move || theme().muted_foreground)
                })
                .child(label)
        }))
}`,
  },

  circle: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
];

function LanguageList(props: { atEnd?: boolean }) {
  return (
    <RadioGroup
      accessibilityLabel="Language"
      value="en"
      class="w-full gap-0 sm:w-56"
    >
      {languages.map((l) => (
        <RadioGroupItem
          value={l.value}
          class={
            props.atEnd
              ? "w-full flex-row-reverse justify-between py-3"
              : "w-full py-3"
          }
          labelClass="flex-1 font-normal"
        >
          <Text>{l.label}</Text>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}

export function RadioGroupCircle() {
  return <LanguageList />;
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{radio_group, radio_group_item};

const LANGUAGES: [(&str, &str); 3] =
    [("en", "English"), ("fr", "French"), ("de", "German")];

#[component]
pub fn RadioGroupCircle() -> impl IntoElement {
    radio_group()
        .accessibility_label("Language")
        .value("en")
        .w_56()
        .gap_0()
        .children(LANGUAGES.map(|(value, label)| {
            radio_group_item()
                .value(value)
                .w_full()
                .py_3()
                .label_style(|s| s.flex_1().font_weight(FontWeight::NORMAL))
                .child(label)
        }))
}`,
  },

  check: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem, ThemeScope } from "nsh-ui";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
];

function LanguageList(props: { atEnd?: boolean }) {
  return (
    <RadioGroup
      accessibilityLabel="Language"
      value="en"
      class="w-full gap-0 sm:w-56"
    >
      {languages.map((l) => (
        <RadioGroupItem
          value={l.value}
          class={
            props.atEnd
              ? "w-full flex-row-reverse justify-between py-3"
              : "w-full py-3"
          }
          labelClass="flex-1 font-normal"
        >
          <Text>{l.label}</Text>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}

export function RadioGroupCheck() {
  return (
    <ThemeScope tokens={{ "radio-group-item-indicator": 1 }}>
      <LanguageList atEnd />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ScopeTokens, radio_group, radio_group_item, theme_scope};

const LANGUAGES: [(&str, &str); 3] =
    [("en", "English"), ("fr", "French"), ("de", "German")];

#[component]
pub fn RadioGroupCheck() -> impl IntoElement {
    theme_scope()
        .tokens(ScopeTokens::new().set("radio-group-item-indicator", 1))
        .child(
            radio_group()
                .accessibility_label("Language")
                .value("en")
                .w_56()
                .gap_0()
                .children(LANGUAGES.map(|(value, label)| {
                    radio_group_item()
                        .value(value)
                        .w_full()
                        .flex_row_reverse()
                        .justify_between()
                        .py_3()
                        .label_style(|s| {
                            s.flex_1().font_weight(FontWeight::NORMAL)
                        })
                        .child(label)
                })),
        )
}`,
  },

  sort: {
    tsx: `import { signal, Text, View } from "nsh";
import { RadioGroup, RadioGroupItem, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const sorts = [
  { value: "name", label: "Name" },
  { value: "date", label: "Date" },
  { value: "size", label: "Size" },
];

export function RadioGroupSort() {
  const sort = signal("date");
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <RadioGroup
            size={size}
            class="flex-row gap-6"
            accessibilityLabel={\`Sort by, \${size}\`}
            value={sort()}
            onChange={(e) => sort.set(e.value)}
          >
            {sorts.map((s) => (
              <RadioGroupItem value={s.value}>
                <Text>{s.label}</Text>
              </RadioGroupItem>
            ))}
          </RadioGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, radio_group, radio_group_item};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

const SORTS: [(&str, &str); 3] =
    [("name", "Name"), ("date", "Date"), ("size", "Size")];

#[component]
pub fn RadioGroupSort() -> impl IntoElement {
    let sort = signal(SharedString::from("date"));
    view().gap_4().children(SIZES.map(|(size, name)| {
        view().flex_row().flex_wrap().items_center().gap_3().child(
            radio_group()
                .size(size)
                .flex_row()
                .gap_6()
                .accessibility_label(format!("Sort by, {name}"))
                .value(move || sort.get())
                .on_change(move |value: &SharedString| sort.set(value.clone()))
                .children(SORTS.map(|(value, label)| {
                    radio_group_item().value(value).child(label)
                })),
        )
    }))
}`,
  },

  tier: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, RadioGroup, RadioGroupItem } from "nsh-ui";

const tiers = [
  {
    value: "starter",
    label: "Starter",
    price: "$0",
    note: "1 project, community support",
  },
  {
    value: "pro",
    label: "Pro",
    price: "$20",
    note: "Unlimited projects, email support",
    badge: "Popular",
  },
  {
    value: "scale",
    label: "Scale",
    price: "$90",
    note: "SSO, audit logs, an uptime promise",
  },
];

export function RadioGroupTier() {
  const tier = signal("pro");
  return (
    <RadioGroup
      accessibilityLabel="Plan"
      value={tier()}
      onChange={(e) => tier.set(e.value)}
      class="w-full flex-row flex-wrap gap-3"
    >
      {tiers.map((t) => (
        <RadioGroupItem
          value={t.value}
          class={\`flex-1 min-w-44 items-start rounded-lg border p-4 \${
            tier() === t.value ? "border-primary bg-accent/40" : "border-border"
          }\`}
        >
          <View class="flex-1 gap-1.5">
            <View class="h-5 flex-row items-center gap-2">
              <Text>{t.label}</Text>
              <If when={t.badge}>
                <Badge>
                  <Text>{t.badge!}</Text>
                </Badge>
              </If>
            </View>
            <Text class="text-2xl font-semibold tabular-nums">{t.price}</Text>
            <Text class="text-xs font-normal text-muted-foreground">
              {t.note}
            </Text>
          </View>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{badge, radio_group, radio_group_item};

struct Tier {
    value: &'static str,
    label: &'static str,
    price: &'static str,
    note: &'static str,
    badge: Option<&'static str>,
}

const TIERS: [Tier; 3] = [
    Tier {
        value: "starter",
        label: "Starter",
        price: "$0",
        note: "1 project, community support",
        badge: None,
    },
    Tier {
        value: "pro",
        label: "Pro",
        price: "$20",
        note: "Unlimited projects, email support",
        badge: Some("Popular"),
    },
    Tier {
        value: "scale",
        label: "Scale",
        price: "$90",
        note: "SSO, audit logs, an uptime promise",
        badge: None,
    },
];

#[component]
pub fn RadioGroupTier() -> impl IntoElement {
    let tier = signal(SharedString::from("pro"));
    radio_group()
        .accessibility_label("Plan")
        .value(move || tier.get())
        .on_change(move |value: &SharedString| tier.set(value.clone()))
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_3()
        .children(TIERS.map(|t| {
            radio_group_item()
                .value(t.value)
                .flex_1()
                .min_w_44()
                .items_start()
                .rounded_lg()
                .border_1()
                .p_4()
                .border_color(move || theme().border)
                .style_when(
                    move || tier.get() == t.value,
                    |s| {
                        s.border_color(move || theme().primary)
                            .bg(move || theme().accent.opacity(0.4))
                    },
                )
                .child(
                    view()
                        .flex_1()
                        .gap_1p5()
                        .child(
                            view()
                                .h_5()
                                .flex_row()
                                .items_center()
                                .gap_2()
                                .child(text(t.label))
                                .child(
                                    t.badge.map(|label| badge().child(label)),
                                ),
                        )
                        .child(
                            text(t.price)
                                .text_2xl()
                                .font_weight(FontWeight::SEMIBOLD)
                                .tabular_nums(),
                        )
                        .child(
                            text(t.note)
                                .text_xs()
                                .font_weight(FontWeight::NORMAL)
                                .text_color(move || theme().muted_foreground),
                        ),
                )
        }))
}`,
  },
};
