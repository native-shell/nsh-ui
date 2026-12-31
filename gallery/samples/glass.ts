// Generated from `../pages/glass.tsx` and `tests/samples/glass.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Button, Glass } from "nsh-ui";

const notes = [
  "The harbor closes at nine tonight.",
  "Bring the blue folder, not the green one.",
  "Two of the crates are still in customs.",
  "Ada has the keys to the north gate.",
  "The last ferry leaves from pier four.",
  "Someone left a bicycle by the office.",
];

export function GlassOverview() {
  return (
    <View class="w-full sm:max-w-[360px] rounded-xl bg-primary/10 p-4">
      <View class="gap-3 pb-4">
        {notes.map((note) => (
          <Text class="text-sm text-foreground">{note}</Text>
        ))}
      </View>
      <Glass class="absolute inset-x-3 bottom-3 rounded-full flex-row items-center justify-between py-1.5 pl-4 pr-1.5">
        <Text class="text-sm">Write a message</Text>
        <Button
          shape="round"
          size="sm"
          iconOnly
          icon="arrow-right"
          accessibilityLabel="Send"
        />
      </Glass>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonShape, IconName, Size, button, glass};

const NOTES: [&str; 6] = [
    "The harbor closes at nine tonight.",
    "Bring the blue folder, not the green one.",
    "Two of the crates are still in customs.",
    "Ada has the keys to the north gate.",
    "The last ferry leaves from pier four.",
    "Someone left a bicycle by the office.",
];

#[component]
pub fn GlassOverview() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(360.0))
        .rounded_xl()
        .bg(move || theme().primary.opacity(0.1))
        .p_4()
        .child(view().gap_3().pb_4().children(NOTES.map(|note| {
            text(note)
                .text_sm()
                .text_color(move || theme().foreground)
        })))
        .child(
            glass()
                .absolute()
                .left_3()
                .right_3()
                .bottom_3()
                .rounded_full()
                .flex_row()
                .items_center()
                .justify_between()
                .py(px(6.0))
                .pl_4()
                .pr(px(6.0))
                .child(text("Write a message").text_sm())
                .child(
                    button()
                        .shape(ButtonShape::Round)
                        .size(Size::Sm)
                        .icon_only(true)
                        .icon(IconName::ArrowRight)
                        .accessibility_label("Send"),
                ),
        )
}`,
  },

  theme: {
    tsx: `import { Text } from "nsh";
import { Button, Popover, ThemeScope } from "nsh-ui";

export function GlassTheme() {
  return (
    <ThemeScope
      tokens={{ glass: 1, "button-radius": "9999px" }}
      class="flex-row flex-wrap items-center gap-3"
    >
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Popover trigger={<Button variant="outline">Details</Button>}>
        <Text class="text-sm">On glass.</Text>
      </Popover>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, ScopeTokens, button, popover, theme_scope};

#[component]
pub fn GlassTheme() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("glass", 1)
                .set("button-radius", "9999px"),
        )
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(button().child("Save"))
        .child(button().variant(ButtonVariant::Secondary).child("Cancel"))
        .child(button().variant(ButtonVariant::Destructive).child("Delete"))
        .child(
            popover()
                .trigger(
                    button().variant(ButtonVariant::Outline).child("Details"),
                )
                .child(text("On glass.").text_sm()),
        )
}`,
  },
};
