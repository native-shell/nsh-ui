// Generated from `../pages/button.tsx` and `tests/samples/button.rs` by `website/scripts/samples.ts`.

export default {
  selected: {
    tsx: `import { signal } from "nsh";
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, ScopeTokens, button, theme_scope};

#[component]
pub fn ButtonSelected() -> impl IntoElement {
    let chosen = signal("Day");
    theme_scope()
        .flex_row()
        .flex_wrap()
        .gap_2()
        .tokens(
            ScopeTokens::new()
                .set("button-secondary-selected", "var(--card)")
                .set("button-selected-border-width", "1px")
                .set("button-selected-font-weight", "600"),
        )
        .children(["Day", "Week", "Month"].map(|name| {
            button()
                .variant(ButtonVariant::Secondary)
                .selected(move || chosen.get() == name)
                .on_press(move |_: &_| chosen.set(name))
                .child(name)
        }))
}`,
  },

  variants: {
    tsx: `import { View } from "nsh";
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button};

const VARIANTS: [(ButtonVariant, &str); 6] = [
    (ButtonVariant::Default, "Default"),
    (ButtonVariant::Secondary, "Secondary"),
    (ButtonVariant::Outline, "Outline"),
    (ButtonVariant::Ghost, "Ghost"),
    (ButtonVariant::Destructive, "Destructive"),
    (ButtonVariant::Link, "Link"),
];

#[component]
pub fn ButtonVariants() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(
            VARIANTS
                .map(|(variant, label)| button().variant(variant).child(label)),
        )
}`,
  },

  sizes: {
    tsx: `import { View } from "nsh";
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, IconName, Size, button};

#[component]
pub fn ButtonSizes() -> impl IntoElement {
    view()
        .gap_4()
        .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(button().size(size).child("Continue"))
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Outline)
                        .icon(IconName::Plus)
                        .child("New file"),
                )
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Secondary)
                        .icon_end(IconName::ChevronDown)
                        .child("Options"),
                )
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Outline)
                        .icon_only(true)
                        .icon(IconName::Plus)
                        .accessibility_label("Add"),
                )
        }))
}`,
  },

  toolbar: {
    tsx: `import { Text, View } from "nsh";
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
    rust: `use nsh_base::theme;
use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{ButtonVariant, IconName, Size, button, separator, tooltip};

const TOOLS: [(IconName, &str); 2] =
    [(IconName::Plus, "Add"), (IconName::Trash2, "Delete")];

#[component]
pub fn ButtonToolbar() -> impl IntoElement {
    view()
        .flex_row()
        .items_center()
        .gap_1()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .p_0p5()
        .children(TOOLS.map(|(icon, label)| {
            button()
                .variant(ButtonVariant::Ghost)
                .size(Size::Sm)
                .icon_only(true)
                .icon(icon)
                .accessibility_label(label)
                .tooltip(tooltip().child(label))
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
                .child("Sort"),
        )
}`,
  },

  customIcons: {
    tsx: `import { View } from "nsh";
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
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{ButtonVariant, Size, button};

#[component]
pub fn ButtonCustomIcons() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(
            [
                (Lucide::Bold, "Bold"),
                (Lucide::Italic, "Italic"),
                (Lucide::Underline, "Underline"),
                (Lucide::Strikethrough, "Strikethrough"),
            ]
            .map(|(glyph, label)| {
                button()
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .icon_only(true)
                    .accessibility_label(label)
                    .child(icon(glyph).size(px(14.0)))
            }),
        )
}`,
  },

  icons: {
    tsx: `import { View } from "nsh";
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, IconName, button};

#[component]
pub fn ButtonIcons() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .icon(IconName::Plus)
                .child("New file"),
        )
        .child(button().icon_end(IconName::ArrowRight).child("Continue"))
}`,
  },

  disabled: {
    tsx: `import { View } from "nsh";
import { Button } from "nsh-ui";

export function ButtonDisabled() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline">Discard</Button>
      <Button disabled>Save changes</Button>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button};

#[component]
pub fn ButtonDisabled() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(button().variant(ButtonVariant::Outline).child("Discard"))
        .child(button().disabled(true).child("Save changes"))
}`,
  },

  disabledColors: {
    tsx: `import { Button, type ButtonVariant, ThemeScope } from "nsh-ui";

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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, ScopeTokens, button, theme_scope};

const VARIANTS: [(ButtonVariant, &str); 6] = [
    (ButtonVariant::Default, "Default"),
    (ButtonVariant::Secondary, "Secondary"),
    (ButtonVariant::Outline, "Outline"),
    (ButtonVariant::Ghost, "Ghost"),
    (ButtonVariant::Destructive, "Destructive"),
    (ButtonVariant::Link, "Link"),
];

#[component]
pub fn ButtonDisabledColors() -> impl IntoElement {
    theme_scope()
        .w_full()
        .flex_row()
        .flex_wrap()
        .justify_center()
        .gap_2()
        .tokens(
            ScopeTokens::new()
                .set("button-presentation-disabled", "1")
                .set("button-opacity-disabled", "1"),
        )
        .children(VARIANTS.map(|(variant, label)| {
            button().variant(variant).disabled(true).child(label)
        }))
}`,
  },

  round: {
    tsx: `import { Button, ThemeScope } from "nsh-ui";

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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonShape, ButtonVariant, ScopeTokens, button, theme_scope};

#[component]
pub fn ButtonRound() -> impl IntoElement {
    theme_scope()
        .flex_row()
        .flex_wrap()
        .gap_2()
        .tokens(ScopeTokens::new().set("button-round-radius", "9999px"))
        .child(button().variant(ButtonVariant::Outline).child("Cancel"))
        .child(button().shape(ButtonShape::Round).child("Continue"))
}`,
  },

  linkPadding: {
    tsx: `import { Text } from "nsh";
import { Button, ThemeScope } from "nsh-ui";

export function ButtonLinkPadding() {
  return (
    <ThemeScope
      class="w-full items-start gap-1"
      tokens={{ "button-link-padding-visible": 0 }}
    >
      <Text class="text-sm text-foreground">Your trial ends in 3 days.</Text>
      <Button variant="link" iconEnd="arrow-right">
        Compare plans
      </Button>
    </ThemeScope>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, IconName, ScopeTokens, button, theme_scope};

#[component]
pub fn ButtonLinkPadding() -> impl IntoElement {
    theme_scope()
        .w_full()
        .items_start()
        .gap_1()
        .tokens(ScopeTokens::new().set("button-link-padding-visible", 0))
        .child(
            text("Your trial ends in 3 days.")
                .text_sm()
                .text_color(move || theme().foreground),
        )
        .child(
            button()
                .variant(ButtonVariant::Link)
                .icon_end(IconName::ArrowRight)
                .child("Compare plans"),
        )
}`,
  },

  invalid: {
    tsx: `import { Text, View } from "nsh";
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button};

#[component]
pub fn ButtonInvalid() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .invalid(true)
                .child("Choose a file"),
        )
        .child(
            text("A file is required.")
                .text_sm()
                .text_color(move || theme().destructive),
        )
}`,
  },

  card: {
    tsx: `import { Text, View } from "nsh";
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, button, card, card_content, card_description,
    card_footer, card_header, card_title,
};

#[component]
pub fn ButtonCard() -> impl IntoElement {
    card()
        .w_full()
        .max_w(px(420.0))
        .child(
            card_header()
                .child(card_title().child("Delete project"))
                .child(card_description().child(
                    "The project, its deployments and its domains are removed. \\
                     This cannot be undone.",
                )),
        )
        .child(
            card_content().child(
                view()
                    .rounded_md()
                    .bg(move || theme().muted)
                    .px_3()
                    .py_2()
                    .child(
                        text("acme-web · 14 deployments · 2 domains")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            ),
        )
        .child(
            card_footer()
                .justify_end()
                .gap_2()
                .child(button().variant(ButtonVariant::Outline).child("Cancel"))
                .child(
                    button()
                        .variant(ButtonVariant::Destructive)
                        .icon(IconName::Trash2)
                        .child("Delete"),
                ),
        )
}`,
  },

  loading: {
    tsx: `import { signal, View } from "nsh";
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
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, IconName, button};

#[component]
pub fn ButtonLoading() -> impl IntoElement {
    let saving = signal(false);
    let save = move |_: &_| {
        saving.set(true);
        set_timeout(Duration::from_secs(2), move || saving.set(false));
    };
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .loading(move || saving.get())
                .on_press(save)
                .child(text(
                    move || if saving.get() { "Saving…" } else { "Save" },
                )),
        )
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .icon_only(true)
                .icon(IconName::Plus)
                .loading(move || saving.get())
                .on_press(save)
                .accessibility_label("Save"),
        )
}`,
  },
};
