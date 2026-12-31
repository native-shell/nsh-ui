//! The Button page's examples.

samples! {
    selected: ButtonSelected,
    variants: ButtonVariants,
    sizes: ButtonSizes,
    toolbar: ButtonToolbar,
    customIcons: ButtonCustomIcons,
    icons: ButtonIcons,
    disabled: ButtonDisabled,
    disabledColors: ButtonDisabledColors,
    round: ButtonRound,
    linkPadding: ButtonLinkPadding,
    invalid: ButtonInvalid,
    card: ButtonCard,
    loading: ButtonLoading,
}

mod selected {
    use nsh_core::prelude::*;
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
    }
}

mod variants {
    use nsh_core::prelude::*;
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
    }
}

mod sizes {
    use nsh_core::prelude::*;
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
    }
}

mod toolbar {
    use nsh_base::theme;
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
    }
}

mod customIcons {
    use nsh_core::prelude::*;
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
    }
}

mod icons {
    use nsh_core::prelude::*;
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
    }
}

mod disabled {
    use nsh_core::prelude::*;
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
    }
}

mod disabledColors {
    use nsh_core::prelude::*;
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
    }
}

mod round {
    use nsh_core::prelude::*;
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
    }
}

mod linkPadding {
    use nsh_base::theme;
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
    }
}

mod invalid {
    use nsh_base::theme;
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
    }
}

mod card {
    use nsh_base::theme;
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
                        "The project, its deployments and its domains are removed. \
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
    }
}

mod loading {
    use std::time::Duration;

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
    }
}
