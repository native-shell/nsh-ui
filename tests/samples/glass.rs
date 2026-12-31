//! The Glass page's examples.

samples! {
    overview: GlassOverview,
    theme: GlassTheme,
}

mod overview {
    use nsh_base::theme;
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
                text(note).text_sm().text_color(move || theme().foreground)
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
