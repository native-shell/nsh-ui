// Generated from `../pages/glass.tsx` and `tests/samples/glass.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Glass, Slider, Switch } from "nsh-ui";

export function GlassOverview() {
  const alerts = signal(true);
  const offline = signal(false);
  return (
    <View class="h-[320px] w-full justify-between sm:h-[300px] sm:flex-row sm:items-end">
      <View>
        <Text class="text-4xl font-bold text-white">Lagoon Bay</Text>
        <Text class="text-base font-medium text-white">
          Friday at nine, four hours by sea
        </Text>
      </View>
      <Glass class="w-full gap-5 rounded-3xl p-5 sm:w-[300px]">
        <View class="flex-row items-center justify-between">
          <Text class="text-sm font-medium">Weather alerts</Text>
          <Switch
            checked={alerts()}
            onChange={(e) => alerts.set(e.checked)}
            accessibilityLabel="Weather alerts"
          />
        </View>
        <View class="flex-row items-center justify-between">
          <Text class="text-sm font-medium">Offline map</Text>
          <Switch
            checked={offline()}
            onChange={(e) => offline.set(e.checked)}
            accessibilityLabel="Offline map"
          />
        </View>
        <Slider defaultValue={60} accessibilityLabel="Zoom" />
      </Glass>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{glass, slider, switch};

#[component]
pub fn GlassOverview() -> impl IntoElement {
    let alerts = signal(true);
    let offline = signal(false);
    view()
        .h(px(300.0))
        .w_full()
        .flex_row()
        .items_end()
        .justify_between()
        .child(
            view()
                .child(
                    text("Lagoon Bay")
                        .text_4xl()
                        .font_weight(FontWeight::BOLD)
                        .text_color(rgb(0xffffff)),
                )
                .child(
                    text("Friday at nine, four hours by sea")
                        .text_base()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(rgb(0xffffff)),
                ),
        )
        .child(
            glass()
                .w(px(300.0))
                .gap_5()
                .rounded_3xl()
                .p_5()
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .justify_between()
                        .child(
                            text("Weather alerts")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM),
                        )
                        .child(
                            switch()
                                .checked(alerts)
                                .on_change(move |on: &bool| alerts.set(*on))
                                .accessibility_label("Weather alerts"),
                        ),
                )
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .justify_between()
                        .child(
                            text("Offline map")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM),
                        )
                        .child(
                            switch()
                                .checked(offline)
                                .on_change(move |on: &bool| offline.set(*on))
                                .accessibility_label("Offline map"),
                        ),
                )
                .child(
                    slider().default_value(60.0).accessibility_label("Zoom"),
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
