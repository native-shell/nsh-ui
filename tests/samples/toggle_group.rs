//! The Toggle Group page's examples.

samples! {
    overview: ToggleGroupOverview,
    joined: ToggleGroupJoined,
    outlineJoined: ToggleGroupOutlineJoined,
    spaced: ToggleGroupSpaced,
    sizes: ToggleGroupSizes,
    multiple: ToggleGroupMultiple,
    disabled: ToggleGroupDisabled,
    words: ToggleGroupWords,
    filter: ToggleGroupFilter,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{Size, toggle_group, toggle_group_item};

    const ALIGNS: [(&str, &str, Icon); 3] = [
        ("left", "Align left", Lucide::TextAlignStart),
        ("center", "Align center", Lucide::TextAlignCenter),
        ("right", "Align right", Lucide::TextAlignEnd),
    ];

    const MARKS: [(&str, &str, Icon); 3] = [
        ("bold", "Bold", Lucide::Bold),
        ("italic", "Italic", Lucide::Italic),
        ("underline", "Underline", Lucide::Underline),
    ];

    #[component]
    pub fn ToggleGroupOverview() -> impl IntoElement {
        let align = signal(SharedString::from("left"));
        let style = signal(vec![SharedString::from("bold")]);
        let has = move |mark: &str| style.with(|s| s.iter().any(|m| m == mark));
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
                    .gap_2()
                    .border_b_1()
                    .border_color(move || theme().border)
                    .p_2()
                    .child(
                        toggle_group()
                            .multiple(true)
                            .size(Size::Sm)
                            .value(move || Some(style.get()))
                            .on_change(move |value: &Vec<SharedString>| {
                                style.set(value.clone());
                            })
                            .accessibility_label("Text style")
                            .children(MARKS.map(|(value, label, glyph)| {
                                toggle_group_item()
                                    .value(value)
                                    .accessibility_label(label)
                                    .child(icon(glyph).size(px(14.0)))
                            })),
                    )
                    .child(view().h_5().w(px(1.0)).bg(move || theme().border))
                    .child(
                        toggle_group()
                            .size(Size::Sm)
                            .value(move || Some(vec![align.get()]))
                            .on_change(move |value: &Vec<SharedString>| {
                                if let Some(value) = value.first() {
                                    align.set(value.clone());
                                }
                            })
                            .accessibility_label("Text alignment")
                            .children(ALIGNS.map(|(value, label, glyph)| {
                                toggle_group_item()
                                    .value(value)
                                    .accessibility_label(label)
                                    .child(icon(glyph).size(px(14.0)))
                            })),
                    ),
            )
            .child(
                view()
                    .gap_2()
                    .p_5()
                    .child(
                        text("Announcement")
                            .text_xs()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        text(
                            "The office is closed on Friday. Shared drives stay \
                             online, and support answers within the hour.",
                        )
                        .text_base()
                        .line_height(px(28.0))
                        .text_color(move || theme().card_foreground)
                        .style_when(
                            move || has("bold"),
                            |s| s.font_weight(FontWeight::SEMIBOLD),
                        )
                        .style_when(move || has("italic"), |s| s.italic())
                        .style_when(move || has("underline"), |s| s.underline())
                        .style_with(move |s| {
                            match align.get().as_str() {
                                "center" => s.text_center(),
                                "right" => s.text_right(),
                                _ => s.text_left(),
                            }
                        }),
                    ),
            )
    }
}

mod joined {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{toggle_group, toggle_group_item};

    const ALIGNS: [(&str, &str, Icon); 3] = [
        ("left", "Align left", Lucide::TextAlignStart),
        ("center", "Align center", Lucide::TextAlignCenter),
        ("right", "Align right", Lucide::TextAlignEnd),
    ];

    #[component]
    pub fn ToggleGroupJoined() -> impl IntoElement {
        let align = signal(SharedString::from("left"));
        toggle_group()
            .value(move || Some(vec![align.get()]))
            .on_change(move |value: &Vec<SharedString>| {
                if let Some(value) = value.first() {
                    align.set(value.clone());
                }
            })
            .accessibility_label("Text alignment")
            .children(ALIGNS.map(|(value, label, glyph)| {
                toggle_group_item()
                    .value(value)
                    .accessibility_label(label)
                    .child(icon(glyph).size(px(16.0)))
            }))
    }
}

mod outlineJoined {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{ToggleVariant, toggle_group, toggle_group_item};

    const ALIGNS: [(&str, &str, Icon); 3] = [
        ("left", "Align left", Lucide::TextAlignStart),
        ("center", "Align center", Lucide::TextAlignCenter),
        ("right", "Align right", Lucide::TextAlignEnd),
    ];

    #[component]
    pub fn ToggleGroupOutlineJoined() -> impl IntoElement {
        let align = signal(SharedString::from("left"));
        toggle_group()
            .variant(ToggleVariant::Outline)
            .value(move || Some(vec![align.get()]))
            .on_change(move |value: &Vec<SharedString>| {
                if let Some(value) = value.first() {
                    align.set(value.clone());
                }
            })
            .accessibility_label("Text alignment")
            .children(ALIGNS.map(|(value, label, glyph)| {
                toggle_group_item()
                    .value(value)
                    .accessibility_label(label)
                    .child(icon(glyph).size(px(16.0)))
            }))
    }
}

mod spaced {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{ToggleVariant, toggle_group, toggle_group_item};

    const ALIGNS: [(&str, &str, Icon); 3] = [
        ("left", "Align left", Lucide::TextAlignStart),
        ("center", "Align center", Lucide::TextAlignCenter),
        ("right", "Align right", Lucide::TextAlignEnd),
    ];

    #[component]
    pub fn ToggleGroupSpaced() -> impl IntoElement {
        let align = signal(SharedString::from("left"));
        toggle_group()
            .variant(ToggleVariant::Outline)
            .spacing(2.0)
            .value(move || Some(vec![align.get()]))
            .on_change(move |value: &Vec<SharedString>| {
                if let Some(value) = value.first() {
                    align.set(value.clone());
                }
            })
            .accessibility_label("Text alignment")
            .children(ALIGNS.map(|(value, label, glyph)| {
                toggle_group_item()
                    .value(value)
                    .accessibility_label(label)
                    .child(icon(glyph).size(px(16.0)))
            }))
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{Size, ToggleVariant, toggle_group, toggle_group_item};

    /// Each size with its icons' side and its group's name.
    const SIZES: [(Size, f32, &str); 4] = [
        (Size::Xs, 12.0, "Text alignment, xs"),
        (Size::Sm, 14.0, "Text alignment, sm"),
        (Size::Md, 16.0, "Text alignment, md"),
        (Size::Lg, 16.0, "Text alignment, lg"),
    ];

    const ALIGNS: [(&str, &str, Icon); 3] = [
        ("left", "Align left", Lucide::TextAlignStart),
        ("center", "Align center", Lucide::TextAlignCenter),
        ("right", "Align right", Lucide::TextAlignEnd),
    ];

    fn align_group(size: Size, side: f32, label: &'static str) -> impl IntoElement {
        let align = signal(SharedString::from("left"));
        toggle_group()
            .variant(ToggleVariant::Outline)
            .size(size)
            .value(move || Some(vec![align.get()]))
            .on_change(move |value: &Vec<SharedString>| {
                if let Some(value) = value.first() {
                    align.set(value.clone());
                }
            })
            .accessibility_label(label)
            .children(ALIGNS.map(|(value, label, glyph)| {
                toggle_group_item()
                    .value(value)
                    .accessibility_label(label)
                    .child(icon(glyph).size(px(side)))
            }))
    }

    #[component]
    pub fn ToggleGroupSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, side, label)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(align_group(size, side, label))
        }))
    }
}

mod multiple {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{toggle_group, toggle_group_item};

    const MARKS: [(&str, &str, Icon); 3] = [
        ("bold", "Bold", Lucide::Bold),
        ("italic", "Italic", Lucide::Italic),
        ("underline", "Underline", Lucide::Underline),
    ];

    #[component]
    pub fn ToggleGroupMultiple() -> impl IntoElement {
        let on = signal(vec![
            SharedString::from("bold"),
            SharedString::from("underline"),
        ]);
        view()
            .items_center()
            .gap_3()
            .child(
                toggle_group()
                    .multiple(true)
                    .spacing(1.0)
                    .value(move || Some(on.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        on.set(value.clone())
                    })
                    .accessibility_label("Text style")
                    .children(MARKS.map(|(value, label, glyph)| {
                        toggle_group_item()
                            .value(value)
                            .accessibility_label(label)
                            .child(icon(glyph))
                    })),
            )
            .child(
                text(move || {
                    on.with(|on| {
                        if on.is_empty() {
                            "None".to_owned()
                        } else {
                            on.join(", ")
                        }
                    })
                })
                .text_sm()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod disabled {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{ToggleVariant, toggle_group, toggle_group_item};

    const MARKS: [(&str, &str, Icon); 3] = [
        ("bold", "Bold", Lucide::Bold),
        ("italic", "Italic", Lucide::Italic),
        ("underline", "Underline", Lucide::Underline),
    ];

    #[component]
    pub fn ToggleGroupDisabled() -> impl IntoElement {
        toggle_group()
            .variant(ToggleVariant::Outline)
            .disabled(true)
            .value(Some(vec!["bold".into()]))
            .accessibility_label("Text style, disabled")
            .children(MARKS.map(|(value, label, glyph)| {
                toggle_group_item()
                    .value(value)
                    .accessibility_label(label)
                    .child(icon(glyph))
            }))
    }
}

mod words {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{ToggleVariant, toggle_group, toggle_group_item};

    #[component]
    pub fn ToggleGroupWords() -> impl IntoElement {
        let shown = signal(SharedString::from("list"));
        view()
            .items_center()
            .gap_4()
            .child(
                toggle_group()
                    .variant(ToggleVariant::Outline)
                    .value(move || Some(vec![shown.get()]))
                    .on_change(move |value: &Vec<SharedString>| {
                        if let Some(value) = value.first() {
                            shown.set(value.clone());
                        }
                    })
                    .accessibility_label("View")
                    .child(
                        toggle_group_item()
                            .value("list")
                            .child(icon(Lucide::LayoutList))
                            .child("List"),
                    )
                    .child(
                        toggle_group_item()
                            .value("board")
                            .child(icon(Lucide::LayoutGrid))
                            .child("Board"),
                    )
                    .child(
                        toggle_group_item()
                            .value("calendar")
                            .child(icon(Lucide::Calendar))
                            .child("Calendar"),
                    ),
            )
            .child(
                text(move || format!("Showing the {} view.", shown.get()))
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod filter {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, ToggleVariant, toggle_group, toggle_group_item};

    #[component]
    pub fn ToggleGroupFilter() -> impl IntoElement {
        let density = signal(SharedString::from("default"));
        toggle_group()
            .size(Size::Sm)
            .variant(ToggleVariant::Outline)
            .value(move || Some(vec![density.get()]))
            .on_change(move |value: &Vec<SharedString>| {
                if let Some(value) = value.first() {
                    density.set(value.clone());
                }
            })
            .accessibility_label("Density")
            .child(toggle_group_item().value("compact").child("Compact"))
            .child(toggle_group_item().value("default").child("Default"))
            .child(
                toggle_group_item()
                    .value("comfortable")
                    .child("Comfortable"),
            )
    }
}
