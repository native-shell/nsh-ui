//! The Glass page's examples.

samples! {
    overview: GlassOverview,
    theme: GlassTheme,
}

mod overview {
    use nsh_core::prelude::*;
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
    }
}

mod theme {
    use nsh_core::prelude::*;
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
    }
}
