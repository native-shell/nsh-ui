//! The Toggle page's examples.

samples! {
    overview: ToggleOverview,
    default: ToggleDefault,
    outline: ToggleOutline,
    sizes: ToggleSizes,
    states: ToggleStates,
    filters: ToggleFilters,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{Size, toggle};

    #[component]
    pub fn ToggleOverview() -> impl IntoElement {
        let bold = signal(true);
        let italic = signal(false);
        let underline = signal(false);
        let strike = signal(false);
        let tools = [
            (Lucide::Bold, "Bold", bold),
            (Lucide::Italic, "Italic", italic),
            (Lucide::Underline, "Underline", underline),
            (Lucide::Strikethrough, "Strikethrough", strike),
        ];
        view()
            .w_full()
            .max_w(px(460.0))
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().card)
            .child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_1()
                    .border_b_1()
                    .border_color(move || theme().border)
                    .p_2()
                    .children(tools.map(|(glyph, label, on)| {
                        toggle()
                            .size(Size::Sm)
                            .pressed(on)
                            .on_change(move |pressed: &bool| on.set(*pressed))
                            .accessibility_label(label)
                            .child(icon(glyph).size(px(14.0)))
                    })),
            )
            .child(
                view()
                    .gap_2()
                    .p_5()
                    .child(
                        text("Release notes")
                            .text_xs()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        text(
                            "Charts now load twice as fast, and every table \
                             remembers its sort order between visits.",
                        )
                        .text_base()
                        .line_height(px(28.0))
                        .text_color(move || theme().card_foreground)
                        .style_when(bold, |s| s.font_weight(FontWeight::SEMIBOLD))
                        .style_when(italic, |s| s.italic())
                        .style_when(
                            move || strike.get() && !underline.get(),
                            |s| s.line_through(),
                        )
                        .style_when(underline, |s| s.underline()),
                    ),
            )
    }
}

mod default {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{ToggleElement, toggle};

    fn live(on: bool) -> ToggleElement {
        let on = signal(on);
        toggle()
            .pressed(on)
            .on_change(move |pressed: &bool| on.set(*pressed))
    }

    #[component]
    pub fn ToggleDefault() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                live(true)
                    .accessibility_label("Bold")
                    .child(icon(Lucide::Bold)),
            )
            .child(
                live(false)
                    .accessibility_label("Italic")
                    .child(icon(Lucide::Italic)),
            )
    }
}

mod outline {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{ToggleElement, ToggleVariant, toggle};

    fn live(on: bool) -> ToggleElement {
        let on = signal(on);
        toggle()
            .pressed(on)
            .on_change(move |pressed: &bool| on.set(*pressed))
    }

    #[component]
    pub fn ToggleOutline() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                live(true)
                    .variant(ToggleVariant::Outline)
                    .accessibility_label("Bold")
                    .child(icon(Lucide::Bold)),
            )
            .child(
                live(false)
                    .variant(ToggleVariant::Outline)
                    .accessibility_label("Italic")
                    .child(icon(Lucide::Italic)),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{Size, ToggleElement, ToggleVariant, toggle};

    const SIZES: [(Size, f32); 4] = [
        (Size::Xs, 12.0),
        (Size::Sm, 14.0),
        (Size::Md, 16.0),
        (Size::Lg, 16.0),
    ];

    fn live(on: bool) -> ToggleElement {
        let on = signal(on);
        toggle()
            .pressed(on)
            .on_change(move |pressed: &bool| on.set(*pressed))
    }

    #[component]
    pub fn ToggleSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, icon_size)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    live(true)
                        .size(size)
                        .accessibility_label(format!("Bold, {}", size.as_str()))
                        .child(icon(Lucide::Bold).size(px(icon_size))),
                )
                .child(
                    live(false)
                        .size(size)
                        .variant(ToggleVariant::Outline)
                        .accessibility_label(format!("Italic, {}", size.as_str()))
                        .child(icon(Lucide::Italic).size(px(icon_size))),
                )
                .child(
                    live(false)
                        .size(size)
                        .variant(ToggleVariant::Outline)
                        .child(icon(Lucide::Star).size(px(icon_size)))
                        .child("Starred"),
                )
        }))
    }
}

mod states {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{ToggleElement, ToggleVariant, toggle};

    struct State {
        label: &'static str,
        pressed: bool,
        disabled: bool,
    }

    const STATES: [State; 4] = [
        State {
            label: "Off",
            pressed: false,
            disabled: false,
        },
        State {
            label: "On",
            pressed: true,
            disabled: false,
        },
        State {
            label: "Disabled",
            pressed: false,
            disabled: true,
        },
        State {
            label: "Disabled, on",
            pressed: true,
            disabled: true,
        },
    ];

    fn live(on: bool) -> ToggleElement {
        let on = signal(on);
        toggle()
            .pressed(on)
            .on_change(move |pressed: &bool| on.set(*pressed))
    }

    #[component]
    pub fn ToggleStates() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_x_6()
            .gap_y_4()
            .children(STATES.map(|s| {
                live(s.pressed)
                    .variant(ToggleVariant::Outline)
                    .disabled(s.disabled)
                    .child(icon(Lucide::Bookmark))
                    .child(s.label)
            }))
    }
}

mod filters {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{Size, ToggleElement, ToggleVariant, toggle};

    fn filter(on: Signal<bool>) -> ToggleElement {
        toggle()
            .variant(ToggleVariant::Outline)
            .size(Size::Sm)
            .pressed(on)
            .on_change(move |pressed: &bool| on.set(*pressed))
    }

    #[component]
    pub fn ToggleFilters() -> impl IntoElement {
        let starred = signal(true);
        let liked = signal(false);
        let unread = signal(false);
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                filter(starred)
                    .child(icon(Lucide::Star).size(px(14.0)))
                    .child("Starred"),
            )
            .child(
                filter(liked)
                    .child(icon(Lucide::Heart).size(px(14.0)))
                    .child("Liked"),
            )
            .child(filter(unread).child("Unread only"))
    }
}
