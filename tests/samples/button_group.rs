//! The Button Group page's examples.

samples! {
    overview: ButtonGroupOverview,
    outline: ButtonGroupOutline,
    counts: ButtonGroupCounts,
    split: ButtonGroupSplit,
    search: ButtonGroupSearch,
    amount: ButtonGroupAmount,
    label: ButtonGroupLabel,
    sizes: ButtonGroupSizes,
    vertical: ButtonGroupVertical,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, Size, button, button_group,
        button_group_separator, dropdown_menu, dropdown_menu_item,
    };

    #[component]
    pub fn ButtonGroupOverview() -> impl IntoElement {
        let saved = signal("Draft");
        view()
            .w_full()
            .max_w(px(560.0))
            .flex_row()
            .items_center()
            .gap_3()
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().card)
            .p_3()
            .child(
                text(move || format!("Quarterly report · {}", saved.get()))
                    .flex_1()
                    .text_sm()
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(move || theme().foreground),
            )
            .child(
                button_group()
                    .accessibility_label("Navigate")
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .size(Size::Sm)
                            .icon_only(true)
                            .icon(IconName::ChevronLeft)
                            .accessibility_label("Previous"),
                    )
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .size(Size::Sm)
                            .icon_only(true)
                            .icon(IconName::ChevronRight)
                            .accessibility_label("Next"),
                    ),
            )
            .child(
                button_group()
                    .accessibility_label("Save")
                    .child(
                        button()
                            .size(Size::Sm)
                            .on_press(move |_: &_| saved.set("Saved"))
                            .child("Save"),
                    )
                    .child(button_group_separator())
                    .child(
                        dropdown_menu()
                            .align(Align::End)
                            .trigger(
                                button()
                                    .size(Size::Sm)
                                    .icon_only(true)
                                    .icon(IconName::ChevronDown)
                                    .accessibility_label("More save options"),
                            )
                            .child(
                                dropdown_menu_item()
                                    .on_select(move || saved.set("Saved as a copy"))
                                    .child("Save a copy"),
                            )
                            .child(
                                dropdown_menu_item()
                                    .on_select(move || {
                                        saved.set("Saved as a template")
                                    })
                                    .child("Save as template"),
                            ),
                    ),
            )
    }
}

mod outline {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, button_group};

    #[component]
    pub fn ButtonGroupOutline() -> impl IntoElement {
        button_group().accessibility_label("History").children(
            ["Undo", "Redo", "History"]
                .map(|name| button().variant(ButtonVariant::Outline).child(name)),
        )
    }
}

mod counts {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, button, button_group, button_group_text,
    };

    #[component]
    pub fn ButtonGroupCounts() -> impl IntoElement {
        let page = signal(3);
        button_group()
            .accessibility_label("Pages")
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .icon_only(true)
                    .icon(IconName::ChevronLeft)
                    .accessibility_label("Previous page")
                    .disabled(move || page.get() <= 1)
                    .on_press(move |_: &_| page.set(page.get() - 1)),
            )
            .child(
                button_group_text()
                    .child(text(move || format!("{} of 12", page.get()))),
            )
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .icon_only(true)
                    .icon(IconName::ChevronRight)
                    .accessibility_label("Next page")
                    .disabled(move || page.get() >= 12)
                    .on_press(move |_: &_| page.set(page.get() + 1)),
            )
    }
}

mod split {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, button, button_group, button_group_separator,
        dropdown_menu, dropdown_menu_item,
    };

    fn split_demo(variant: ButtonVariant, name: &str) -> impl IntoElement {
        let filled = variant != ButtonVariant::Outline;
        button_group()
            .accessibility_label(format!("Merge, {name}"))
            .child(button().variant(variant).child("Merge"))
            .child(filled.then(button_group_separator))
            .child(
                dropdown_menu()
                    .align(Align::End)
                    .trigger(
                        button()
                            .variant(variant)
                            .icon_only(true)
                            .icon(IconName::ChevronDown)
                            .accessibility_label("Merge options"),
                    )
                    .child(dropdown_menu_item().child("Squash and merge"))
                    .child(dropdown_menu_item().child("Rebase and merge")),
            )
    }

    #[component]
    pub fn ButtonGroupSplit() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(split_demo(ButtonVariant::Default, "default"))
            .child(split_demo(ButtonVariant::Secondary, "secondary"))
            .child(split_demo(ButtonVariant::Outline, "outline"))
    }
}

mod search {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, IconName, button, button_group, input};

    #[component]
    pub fn ButtonGroupSearch() -> impl IntoElement {
        button_group()
            .w_full()
            .max_w_80()
            .accessibility_label("Search")
            .child(
                input()
                    .placeholder("Search issues…")
                    .accessibility_label("Search issues"),
            )
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .icon_only(true)
                    .icon(IconName::Search)
                    .accessibility_label("Search"),
            )
    }
}

mod amount {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, button_group, input, select};

    #[component]
    pub fn ButtonGroupAmount() -> impl IntoElement {
        let currency = signal(SharedString::from("usd"));
        button_group()
            .w_full()
            .max_w_72()
            .accessibility_label("Amount")
            .child(
                input()
                    .placeholder("0.00")
                    .keyboard_type(KeyboardType::Decimal)
                    .accessibility_label("Amount"),
            )
            .child(
                select()
                    .items([
                        SelectItem::new("usd", "USD"),
                        SelectItem::new("eur", "EUR"),
                        SelectItem::new("hkd", "HKD"),
                    ])
                    .value(move || currency.get())
                    .on_change(move |value: &Option<SharedString>| {
                        if let Some(value) = value {
                            currency.set(value.clone());
                        }
                    })
                    .accessibility_label("Currency"),
            )
    }
}

mod label {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, SelectItem, button, button_group, button_group_text, select,
    };

    #[component]
    pub fn ButtonGroupLabel() -> impl IntoElement {
        let order = signal(SharedString::from("newest"));
        button_group()
            .accessibility_label("Sort")
            .child(button_group_text().child("Sort by"))
            .child(
                select()
                    .items([
                        SelectItem::new("newest", "Newest"),
                        SelectItem::new("oldest", "Oldest"),
                        SelectItem::new("name", "Name"),
                    ])
                    .value(move || order.get())
                    .on_change(move |value: &Option<SharedString>| {
                        if let Some(value) = value {
                            order.set(value.clone());
                        }
                    })
                    .accessibility_label("Sort by"),
            )
            .child(button().variant(ButtonVariant::Outline).child("Apply"))
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, Size, button, button_group, button_group_text,
        input,
    };

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    #[component]
    pub fn ButtonGroupSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, name)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    button_group()
                        .accessibility_label(format!("Zoom, {name}"))
                        .child(
                            button()
                                .size(size)
                                .variant(ButtonVariant::Outline)
                                .icon_only(true)
                                .icon(IconName::Minus)
                                .accessibility_label("Zoom out"),
                        )
                        .child(button_group_text().size(size).child("100%"))
                        .child(
                            button()
                                .size(size)
                                .variant(ButtonVariant::Outline)
                                .icon_only(true)
                                .icon(IconName::Plus)
                                .accessibility_label("Zoom in"),
                        ),
                )
                .child(
                    button_group()
                        .accessibility_label(format!("Copy link, {name}"))
                        .child(
                            input()
                                .size(size)
                                .w_44()
                                .default_value("https://example.com")
                                .accessibility_label("Link")
                                .readonly(true),
                        )
                        .child(
                            button()
                                .size(size)
                                .variant(ButtonVariant::Outline)
                                .icon(IconName::Copy)
                                .child("Copy"),
                        ),
                )
        }))
    }
}

mod vertical {
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{ButtonVariant, IconName, button, button_group};

    #[component]
    pub fn ButtonGroupVertical() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button_group()
                    .orientation(Axis::Vertical)
                    .accessibility_label("Zoom")
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .icon_only(true)
                            .icon(IconName::Plus)
                            .accessibility_label("Zoom in"),
                    )
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .icon_only(true)
                            .icon(IconName::Minus)
                            .accessibility_label("Zoom out"),
                    ),
            )
            .child(
                button_group()
                    .orientation(Axis::Vertical)
                    .accessibility_label("Arrange")
                    .children(["Bring forward", "Send backward", "Align"].map(
                        |name| button().variant(ButtonVariant::Outline).child(name),
                    )),
            )
    }
}
