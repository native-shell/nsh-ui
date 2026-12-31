// Generated from `../pages/glass.tsx` and `tests/samples/glass.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Button, Glass } from "nsh-ui";

export function GlassOverview() {
  return (
    <View class="h-[220px] w-full items-center justify-end">
      <Glass class="w-full sm:max-w-[400px] flex-row items-center justify-between rounded-full py-1.5 pl-5 pr-1.5">
        <Text class="text-sm">Write a message</Text>
        <Button
          class="rounded-full"
          iconOnly
          icon="arrow-right"
          accessibilityLabel="Send"
        />
      </Glass>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{IconName, button, glass};

#[component]
pub fn GlassOverview() -> impl IntoElement {
    view()
        .h(px(220.0))
        .w_full()
        .items_center()
        .justify_end()
        .child(
            glass()
                .w_full()
                .max_w(px(400.0))
                .flex_row()
                .items_center()
                .justify_between()
                .rounded_full()
                .py(px(6.0))
                .pl(px(20.0))
                .pr(px(6.0))
                .child(text("Write a message").text_sm())
                .child(
                    button()
                        .rounded_full()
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
