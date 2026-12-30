//! The Context Menu page's examples.

samples! {
    overview: ContextMenuOverview,
    sizes: ContextMenuSizes,
    disabled: ContextMenuDisabled,
    canvas: ContextMenuCanvas,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, IconName, MenuItemVariant, badge, context_menu,
        dropdown_menu_item, dropdown_menu_separator, dropdown_menu_shortcut,
        dropdown_menu_sub, dropdown_menu_sub_trigger,
    };

    const FILES: [(&str, &str); 3] = [
        ("Q3 roadmap.pdf", "2.4 MB · Edited 2 hours ago"),
        ("Brand guidelines.fig", "18 MB · Edited yesterday"),
        ("Customer interviews.docx", "640 KB · Edited last week"),
    ];

    const FOLDERS: [&str; 3] = ["Design", "Planning", "Archive"];

    fn file_row(
        name: &'static str,
        note: &'static str,
        last: bool,
        on_select: impl Fn(String) + Copy + 'static,
    ) -> impl IntoElement {
        let moved = signal(None::<&str>);
        let chose = move |what: &str| on_select(format!("{what} · {name}"));
        context_menu()
            .content_style(|s| s.w_52())
            .trigger(
                view()
                    .flex_row()
                    .items_center()
                    .gap_3()
                    .px_2()
                    .py_3()
                    .when(!last, |row| {
                        row.border_b_1().border_color(move || theme().border)
                    })
                    .child(
                        view()
                            .flex_1()
                            .gap_0p5()
                            .child(
                                text(name)
                                    .truncate()
                                    .text_sm()
                                    .font_weight(FontWeight::MEDIUM)
                                    .text_color(move || theme().foreground),
                            )
                            .child(
                                text(note)
                                    .text_xs()
                                    .text_color(move || theme().muted_foreground),
                            ),
                    )
                    .child(when(
                        move || moved.get().is_some(),
                        move || {
                            badge().variant(BadgeVariant::Secondary).child(text(
                                move || moved.get().unwrap_or_default(),
                            ))
                        },
                    )),
            )
            .child(
                dropdown_menu_item()
                    .icon(IconName::Tag)
                    .on_select(move || chose("Rename"))
                    .child("Rename"),
            )
            .child(
                dropdown_menu_item()
                    .icon(IconName::Copy)
                    .on_select(move || chose("Duplicate"))
                    .child("Duplicate")
                    .child(dropdown_menu_shortcut().child(key_label("mod+d"))),
            )
            .child(
                dropdown_menu_sub()
                    .trigger(
                        dropdown_menu_sub_trigger()
                            .icon(IconName::ArrowRight)
                            .child("Move to"),
                    )
                    .children(FOLDERS.map(|folder| {
                        dropdown_menu_item()
                            .on_select(move || {
                                moved.set(Some(folder));
                                chose(&format!("Move to {folder}"));
                            })
                            .child(folder)
                    })),
            )
            .child(
                dropdown_menu_item()
                    .icon(IconName::Download)
                    .on_select(move || chose("Download"))
                    .child("Download"),
            )
            .child(dropdown_menu_separator())
            .child(
                dropdown_menu_item()
                    .variant(MenuItemVariant::Destructive)
                    .icon(IconName::Trash2)
                    .on_select(move || chose("Delete"))
                    .child("Delete")
                    .child(
                        dropdown_menu_shortcut().child(key_label("mod+backspace")),
                    ),
            )
    }

    #[component]
    pub fn ContextMenuOverview() -> impl IntoElement {
        let last = signal(String::new());
        view().w_full().max_w(px(560.0)).self_center().children(
            FILES.into_iter().enumerate().map(|(i, (name, note))| {
                file_row(name, note, i == FILES.len() - 1, move |what| {
                    last.set(what)
                })
            }),
        )
    }
}

mod sizes {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, MenuItemVariant, Size, context_menu, dropdown_menu_item,
        dropdown_menu_separator,
    };

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    #[component]
    pub fn ContextMenuSizes() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(SIZES.map(|(size, name)| {
                context_menu()
                    .size(size)
                    .trigger(
                        view()
                            .h_16()
                            .w_28()
                            .items_center()
                            .justify_center()
                            .rounded_md()
                            .border_1()
                            .border_dashed()
                            .border_color(move || theme().border)
                            .child(
                                text(name)
                                    .text_sm()
                                    .text_color(move || theme().muted_foreground),
                            ),
                    )
                    .child(dropdown_menu_item().icon(IconName::Copy).child("Copy"))
                    .child(
                        dropdown_menu_item()
                            .icon(IconName::Download)
                            .child("Download"),
                    )
                    .child(dropdown_menu_separator())
                    .child(
                        dropdown_menu_item()
                            .variant(MenuItemVariant::Destructive)
                            .icon(IconName::Trash2)
                            .child("Delete"),
                    )
            }))
    }
}

mod disabled {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{context_menu, dropdown_menu_item};

    #[component]
    pub fn ContextMenuDisabled() -> impl IntoElement {
        context_menu()
            .disabled(true)
            .trigger(
                view()
                    .h_16()
                    .w_56()
                    .items_center()
                    .justify_center()
                    .rounded_md()
                    .border_1()
                    .border_dashed()
                    .border_color(move || theme().border)
                    .child(
                        text("No menu here")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(dropdown_menu_item().child("Copy"))
    }
}

mod canvas {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        context_menu, dropdown_menu_checkbox_item, dropdown_menu_label,
        dropdown_menu_radio_group, dropdown_menu_radio_item,
        dropdown_menu_separator,
    };

    #[component]
    pub fn ContextMenuCanvas() -> impl IntoElement {
        let grid = signal(true);
        let rulers = signal(false);
        let zoom = signal(SharedString::from("100"));
        context_menu()
            .content_style(|s| s.w_52())
            .trigger(
                view()
                    .h_40()
                    .w_full()
                    .max_w(px(480.0))
                    .items_center()
                    .justify_center()
                    .rounded_md()
                    .border_1()
                    .border_dashed()
                    .border_color(move || theme().border)
                    .child(
                        text(if is_desktop() {
                            "Right-click, or hold a finger, anywhere here"
                        } else {
                            "Hold a finger anywhere here"
                        })
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(dropdown_menu_label().child("Show"))
            .child(
                dropdown_menu_checkbox_item()
                    .close_on_select(false)
                    .checked(grid)
                    .on_change(move |on: &bool| grid.set(*on))
                    .child("Grid"),
            )
            .child(
                dropdown_menu_checkbox_item()
                    .close_on_select(false)
                    .checked(rulers)
                    .on_change(move |on: &bool| rulers.set(*on))
                    .child("Rulers"),
            )
            .child(dropdown_menu_separator())
            .child(dropdown_menu_label().child("Zoom"))
            .child(
                dropdown_menu_radio_group()
                    .value(move || zoom.get())
                    .on_change(move |value: &SharedString| zoom.set(value.clone()))
                    .children(["50", "100", "200"].map(|value| {
                        dropdown_menu_radio_item()
                            .close_on_select(false)
                            .value(value)
                            .child(format!("{value}%"))
                    })),
            )
    }
}
