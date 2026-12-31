//! The Glass page's examples.

samples! {
    overview: GlassOverview,
    theme: GlassTheme,
}

mod overview {
    use nsh_core::prelude::*;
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
