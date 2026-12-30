// Generated from `../pages/label.tsx` and `tests/samples/label.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Input,
  type InputRef,
  Label,
  Textarea,
  type TextareaRef,
} from "nsh-ui";

export function LabelOverview() {
  const name = signal<InputRef>();
  const slug = signal<InputRef>();
  const about = signal<TextareaRef>();
  return (
    <View class="w-full sm:max-w-[400px] gap-5">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Project name</Text>
        </Label>
        <Input
          ref={name}
          placeholder="Acme Web"
          accessibilityLabel="Project name"
        />
      </View>
      <View class="gap-2">
        <Label htmlFor={slug()}>
          <Text>Address</Text>
          <Text class="font-normal text-muted-foreground">acme.app/</Text>
        </Label>
        <Input
          ref={slug}
          placeholder="acme-web"
          autoCapitalize="none"
          accessibilityLabel="Address"
        />
      </View>
      <View class="gap-2">
        <Label htmlFor={about()}>
          <Text>Description</Text>
        </Label>
        <Textarea
          ref={about}
          placeholder="What the project is for"
          accessibilityLabel="Description"
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        Press a label: its field takes the focus.
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{Input, Textarea, input, label, textarea};

#[component]
pub fn LabelOverview() -> impl IntoElement {
    let name = component_ref::<Input>();
    let slug = component_ref::<Input>();
    let about = component_ref::<Textarea>();
    view()
        .w_full()
        .max_w(px(400.0))
        .gap_5()
        .child(
            view()
                .gap_2()
                .child(label().html_for(name).child("Project name"))
                .child(
                    input()
                        .component_ref(&name)
                        .placeholder("Acme Web")
                        .accessibility_label("Project name"),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(
                    label().html_for(slug).child("Address").child(
                        text("acme.app/")
                            .font_weight(FontWeight::NORMAL)
                            .text_color(move || theme().muted_foreground),
                    ),
                )
                .child(
                    input()
                        .component_ref(&slug)
                        .placeholder("acme-web")
                        .auto_capitalize(AutoCapitalize::None)
                        .accessibility_label("Address"),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(label().html_for(about).child("Description"))
                .child(
                    textarea()
                        .component_ref(&about)
                        .placeholder("What the project is for")
                        .accessibility_label("Description"),
                ),
        )
        .child(
            text("Press a label: its field takes the focus.")
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },

  withElements: {
    tsx: `import { Text, View } from "nsh";
import { Badge, Icon, Label } from "nsh-ui";

export function LabelWithElements() {
  return (
    <View class="flex-row flex-wrap items-center gap-10">
      <Label>
        <Icon name="plus" />
        <Text>New project</Text>
      </Label>
      <Label>
        <Text>API key</Text>
        <Text class="font-normal text-muted-foreground">(optional)</Text>
      </Label>
      <Label>
        <Text>Webhooks</Text>
        <Badge variant="secondary">
          <Text>Beta</Text>
        </Badge>
      </Label>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, IconName, badge, icon, label};

#[component]
pub fn LabelWithElements() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_10()
        .child(
            label()
                .child(icon().name(IconName::Plus))
                .child("New project"),
        )
        .child(
            label().child("API key").child(
                text("(optional)")
                    .font_weight(FontWeight::NORMAL)
                    .text_color(move || theme().muted_foreground),
            ),
        )
        .child(
            label()
                .child("Webhooks")
                .child(badge().variant(BadgeVariant::Secondary).child("Beta")),
        )
}`,
  },

  lineHeight: {
    tsx: `import { Text, View } from "nsh";
import { Label } from "nsh-ui";

const lineHeightSamples = [
  "Typography gjpqy",
  "显示名称",
  "表示名 · 표시 이름",
];

export function LabelLineHeight() {
  return (
    <View class="flex-row flex-wrap items-center gap-10">
      {lineHeightSamples.map((t) => (
        <View class="bg-muted">
          <Label>
            <Text>{t}</Text>
          </Label>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::label;

const LINE_HEIGHT_SAMPLES: [&str; 3] =
    ["Typography gjpqy", "显示名称", "表示名 · 표시 이름"];

#[component]
pub fn LabelLineHeight() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_10()
        .children(
            LINE_HEIGHT_SAMPLES.map(|t| {
                view().bg(move || theme().muted).child(label().child(t))
            }),
        )
}`,
  },

  locked: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input, type InputRef, Label, Switch } from "nsh-ui";

export function LabelLocked() {
  const locked = signal(true);
  const field = signal<InputRef>();
  return (
    <View class="items-center gap-4">
      <View class="w-full sm:max-w-72 gap-2">
        <Label htmlFor={field()} disabled={locked()}>
          <Text>Account ID</Text>
        </Label>
        <Input
          ref={field}
          disabled={locked()}
          defaultValue="ACC-20931"
          accessibilityLabel="Account ID"
        />
      </View>
      <Switch
        checked={!locked()}
        onChange={(e) => locked.set(!e.checked)}
        size="sm"
      >
        <Text>Allow editing</Text>
      </Switch>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Input, Size, input, label, switch};

#[component]
pub fn LabelLocked() -> impl IntoElement {
    let locked = signal(true);
    let field = component_ref::<Input>();
    view()
        .items_center()
        .gap_4()
        .child(
            view()
                .w_full()
                .max_w_72()
                .gap_2()
                .child(
                    label()
                        .html_for(field)
                        .disabled(locked)
                        .child("Account ID"),
                )
                .child(
                    input()
                        .component_ref(&field)
                        .disabled(locked)
                        .default_value("ACC-20931")
                        .accessibility_label("Account ID"),
                ),
        )
        .child(
            switch()
                .checked(move || !locked.get())
                .on_change(move |checked: &bool| locked.set(!checked))
                .size(Size::Sm)
                .child("Allow editing"),
        )
}`,
  },
};
