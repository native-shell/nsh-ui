//! The Dropdown Menu page's examples.

samples! {
    overview: DropdownMenuOverview,
    overflowMenu: DropdownMenuOverflowMenu,
    sizes: DropdownMenuSizes,
    sides: DropdownMenuSides,
    phoneRows: DropdownMenuPhoneRows,
    titledSheet: DropdownMenuTitledSheet,
    viewMenu: DropdownMenuViewMenu,
    ownRows: DropdownMenuOwnRows,
    speedMenu: DropdownMenuSpeedMenu,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, DropdownMenuEvent, IconName, Size, button, dropdown_menu,
        dropdown_menu_group, dropdown_menu_item, dropdown_menu_label,
        dropdown_menu_separator, dropdown_menu_shortcut, dropdown_menu_sub,
        dropdown_menu_sub_trigger,
    };

    fn app_header() -> impl IntoElement {
        let last = signal("");
        let open = signal(is_desktop());
        view()
            .w_full()
            .justify_between()
            .gap_6()
            .when(is_desktop(), |header| header.min_h(px(400.0)))
            .child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_4()
                    .rounded_xl()
                    .border_1()
                    .border_color(move || theme().border)
                    .bg(move || theme().background)
                    .px_4()
                    .py_3()
                    .child(
                        view()
                            .flex_row()
                            .items_center()
                            .gap_2()
                            .child(
                                view()
                                    .size_7()
                                    .items_center()
                                    .justify_center()
                                    .rounded_md()
                                    .bg(move || theme().primary)
                                    .child(
                                        text("A")
                                            .text_xs()
                                            .font_weight(FontWeight::SEMIBOLD)
                                            .text_color(move || {
                                                theme().primary_foreground
                                            }),
                                    ),
                            )
                            .child(
                                text("Acme Inc")
                                    .text_sm()
                                    .font_weight(FontWeight::SEMIBOLD)
                                    .text_color(move || theme().foreground),
                            ),
                    )
                    .child(
                        view().flex_1().flex_row().items_center().gap_1().children(
                            ["Overview", "Deployments"].map(|page| {
                                button()
                                    .variant(ButtonVariant::Ghost)
                                    .size(Size::Sm)
                                    .child(page)
                            }),
                        ),
                    )
                    .child(account_menu(open, last)),
            )
            .child(
                text(move || match last.get() {
                    "" => "Choose an item: the menu reports it and closes.".into(),
                    last => format!("Chose: {last}"),
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }

    /// The account's menu: `open` is its state, `last` the item chosen.
    fn account_menu(
        open: Signal<bool>,
        last: Signal<&'static str>,
    ) -> impl IntoElement {
        let item = move |label: &'static str, chose: &'static str| {
            dropdown_menu_item()
                .on_select(move || last.set(chose))
                .child(label)
        };
        let shortcut = |keys: &str| dropdown_menu_shortcut().child(key_label(keys));
        dropdown_menu()
            .open(move || Some(open.get()))
            .on_open_change(move |e: &DropdownMenuEvent| {
                if let DropdownMenuEvent::OpenChange(next, _) = e {
                    open.set(*next);
                }
            })
            .align(Align::End)
            .content_style(|s| s.w_56())
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .size(Size::Sm)
                    .icon_end(IconName::ChevronDown)
                    .child("Sofia Davis"),
            )
            .child(dropdown_menu_label().child("My Account"))
            .child(
                dropdown_menu_group()
                    .child(
                        item("Profile", "Profile").child(shortcut("shift+mod+p")),
                    )
                    .child(item("Billing", "Billing").child(shortcut("mod+b")))
                    .child(item("Settings", "Settings").child(shortcut("mod+,"))),
            )
            .child(dropdown_menu_separator())
            .child(
                dropdown_menu_group()
                    .child(item("Team", "Team"))
                    .child(
                        dropdown_menu_sub()
                            .trigger(
                                dropdown_menu_sub_trigger().child("Invite users"),
                            )
                            .child(item("Email", "Invite by email"))
                            .child(item("Message", "Invite by message"))
                            .child(dropdown_menu_separator())
                            .child(item("Copy invite link", "Invite link")),
                    )
                    .child(item("New Team", "New team").child(shortcut("mod+t"))),
            )
            .child(dropdown_menu_separator())
            .child(item("Support", "Support"))
            .child(dropdown_menu_item().disabled(true).child("API"))
            .child(dropdown_menu_separator())
            .child(item("Log out", "Log out").child(shortcut("shift+mod+q")))
    }

    #[component]
    pub fn DropdownMenuOverview() -> impl IntoElement {
        app_header()
    }
}

mod overflowMenu {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, ButtonVariant, IconName, MenuItemVariant, Size, badge,
        button, dropdown_menu, dropdown_menu_item, dropdown_menu_separator,
        dropdown_menu_shortcut, dropdown_menu_sub, dropdown_menu_sub_trigger,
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
    ) -> impl IntoElement {
        let moved = signal("");
        view()
            .flex_row()
            .items_center()
            .gap_3()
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
                move || !moved.get().is_empty(),
                move || {
                    badge()
                        .variant(BadgeVariant::Secondary)
                        .child(text(move || moved.get()))
                },
            ))
            .child(
                dropdown_menu()
                    .align(Align::End)
                    .trigger(
                        button()
                            .variant(ButtonVariant::Ghost)
                            .size(Size::Sm)
                            .icon_only(true)
                            .icon(IconName::Ellipsis)
                            .accessibility_label(format!("Actions for {name}")),
                    )
                    .child(dropdown_menu_item().inset(true).child("Rename"))
                    .child(
                        dropdown_menu_item().inset(true).child("Duplicate").child(
                            dropdown_menu_shortcut().child(key_label("mod+d")),
                        ),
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
                                    .on_select(move || moved.set(folder))
                                    .child(folder)
                            })),
                    )
                    .child(dropdown_menu_separator())
                    .child(
                        dropdown_menu_item()
                            .variant(MenuItemVariant::Destructive)
                            .icon(IconName::Trash2)
                            .child("Delete"),
                    ),
            )
    }

    #[component]
    pub fn DropdownMenuOverflowMenu() -> impl IntoElement {
        view().w_full().max_w(px(560.0)).self_center().children(
            FILES.into_iter().enumerate().map(|(i, (name, note))| {
                file_row(name, note, i == FILES.len() - 1)
            }),
        )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, Size, button, dropdown_menu, dropdown_menu_item,
        dropdown_menu_separator,
    };

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    #[component]
    pub fn DropdownMenuSizes() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(SIZES.map(|(size, name)| {
                dropdown_menu()
                    .size(size)
                    .trigger(
                        button()
                            .variant(ButtonVariant::Outline)
                            .size(size)
                            .icon_end(IconName::ChevronDown)
                            .child(name),
                    )
                    .child(
                        dropdown_menu_item()
                            .icon(IconName::Settings)
                            .child("Settings"),
                    )
                    .child(
                        dropdown_menu_item()
                            .icon(IconName::Activity)
                            .child("Activity"),
                    )
                    .child(dropdown_menu_separator())
                    .child(
                        dropdown_menu_item()
                            .icon(IconName::LogOut)
                            .child("Log out"),
                    )
            }))
    }
}

mod sides {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, dropdown_menu, dropdown_menu_item};

    const SIDES: [(Placement, &str); 4] = [
        (Placement::Bottom, "Bottom"),
        (Placement::Top, "Top"),
        (Placement::Right, "Right"),
        (Placement::Left, "Left"),
    ];

    #[component]
    pub fn DropdownMenuSides() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_6()
            .py_16()
            .children(SIDES.map(|(side, name)| {
                dropdown_menu()
                    .placement(side)
                    .align(Align::Start)
                    .trigger(button().variant(ButtonVariant::Outline).child(name))
                    .child(dropdown_menu_item().child("Copy link"))
                    .child(dropdown_menu_item().child("Share"))
            }))
    }
}

mod phoneRows {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, ScopeTokens, button, dropdown_menu,
        dropdown_menu_checkbox_item, dropdown_menu_item, theme_scope,
    };

    #[component]
    pub fn DropdownMenuPhoneRows() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("menu-item-separator", "var(--border)")
                    .set("menu-item-check-size-md", "20px")
                    .set("menu-item-font-weight", 500)
                    .set("menu-item-active-opacity", 0.7),
            )
            .child(
                dropdown_menu()
                    .trigger(
                        button().variant(ButtonVariant::Outline).child("Sort by"),
                    )
                    .child(
                        dropdown_menu_checkbox_item().checked(true).child("Name"),
                    )
                    .child(dropdown_menu_checkbox_item().child("Date modified"))
                    .child(
                        dropdown_menu_item()
                            .icon(IconName::User)
                            .child("Mine first"),
                    ),
            )
    }
}

mod titledSheet {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, MenuItemVariant, ScopeTokens, button, dropdown_menu,
        dropdown_menu_item, theme_scope,
    };

    #[component]
    pub fn DropdownMenuTitledSheet() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("menu-presentation", 2)
                    .set("menu-sheet-header-visible", 1)
                    .set("menu-sheet-close-button-visible", 1),
            )
            .child(
                dropdown_menu()
                    .sheet_title("Quarterly report")
                    .trigger(
                        button().variant(ButtonVariant::Outline).child("Options"),
                    )
                    .child(dropdown_menu_item().child("Rename"))
                    .child(dropdown_menu_item().child("Duplicate"))
                    .child(
                        dropdown_menu_item()
                            .variant(MenuItemVariant::Destructive)
                            .child("Delete"),
                    ),
            )
    }
}

mod viewMenu {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, button, dropdown_menu,
        dropdown_menu_checkbox_item, dropdown_menu_label,
        dropdown_menu_radio_group, dropdown_menu_radio_item,
        dropdown_menu_separator,
    };

    #[component]
    pub fn DropdownMenuViewMenu() -> impl IntoElement {
        let status_bar = signal(true);
        let activity_bar = signal(false);
        let minimap = signal(true);
        let position = signal(SharedString::from("bottom"));
        dropdown_menu()
            .content_style(|s| s.w_56())
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .icon_end(IconName::ChevronDown)
                    .child("View"),
            )
            .child(dropdown_menu_label().child("Appearance"))
            .children(
                [
                    ("Status Bar", status_bar),
                    ("Activity Bar", activity_bar),
                    ("Minimap", minimap),
                ]
                .map(|(label, shown)| {
                    dropdown_menu_checkbox_item()
                        .checked(shown)
                        .on_change(move |checked: &bool| shown.set(*checked))
                        .child(label)
                }),
            )
            .child(dropdown_menu_separator())
            .child(dropdown_menu_label().child("Panel Position"))
            .child(
                dropdown_menu_radio_group()
                    .value(move || Some(position.get()))
                    .on_change(move |value: &SharedString| {
                        position.set(value.clone());
                    })
                    .child(dropdown_menu_radio_item().value("top").child("Top"))
                    .child(
                        dropdown_menu_radio_item().value("bottom").child("Bottom"),
                    )
                    .child(
                        dropdown_menu_radio_item().value("right").child("Right"),
                    ),
            )
    }
}

mod ownRows {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{
        BadgeVariant, ButtonVariant, IconName, badge, button, dropdown_menu,
        dropdown_menu_item, dropdown_menu_label, dropdown_menu_radio_group,
        dropdown_menu_radio_item, dropdown_menu_separator, dropdown_menu_shortcut,
    };

    #[component]
    pub fn DropdownMenuOwnRows() -> impl IntoElement {
        let plan = signal(SharedString::from("team"));
        dropdown_menu()
            .content_style(|s| s.w_64())
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .icon_end(IconName::ChevronDown)
                    .child("Document"),
            )
            .child(
                dropdown_menu_item()
                    .child(icon(Lucide::FileText))
                    .child("Open as text")
                    .child(dropdown_menu_shortcut().child(key_label("mod+o"))),
            )
            .child(
                dropdown_menu_item()
                    .child(icon(Lucide::Bookmark))
                    .child("Bookmark")
                    .child(badge().variant(BadgeVariant::Secondary).child("New")),
            )
            .child(
                dropdown_menu_item()
                    .description("Shown first on the home page")
                    .child(icon(Lucide::Star))
                    .child("Feature"),
            )
            .child(dropdown_menu_separator())
            .child(dropdown_menu_label().child("Plan"))
            .child(
                dropdown_menu_radio_group()
                    .value(move || Some(plan.get()))
                    .on_change(move |value: &SharedString| plan.set(value.clone()))
                    .child(
                        dropdown_menu_radio_item()
                            .value("personal")
                            .description("One person, every feature")
                            .child("Personal"),
                    )
                    .child(
                        dropdown_menu_radio_item()
                            .value("team")
                            .description("Shared spaces and roles")
                            .child("Team"),
                    ),
            )
    }
}

mod speedMenu {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, button, dropdown_menu,
        dropdown_menu_checkbox_item, dropdown_menu_item, dropdown_menu_radio_group,
        dropdown_menu_radio_item, dropdown_menu_separator, dropdown_menu_shortcut,
        dropdown_menu_sub, dropdown_menu_sub_trigger,
    };

    #[component]
    pub fn DropdownMenuSpeedMenu() -> impl IntoElement {
        let speed = signal(SharedString::from("balanced"));
        let stream = signal(true);
        dropdown_menu()
            .content_style(|s| s.w_56())
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .icon_end(IconName::ChevronDown)
                    .child("Speed"),
            )
            .child(
                dropdown_menu_radio_group()
                    .value(move || Some(speed.get()))
                    .on_change(move |value: &SharedString| speed.set(value.clone()))
                    .child(
                        dropdown_menu_radio_item()
                            .icon(IconName::Activity)
                            .value("fast")
                            .child("Fast"),
                    )
                    .child(
                        dropdown_menu_radio_item()
                            .icon(IconName::LayoutDashboard)
                            .value("balanced")
                            .child("Balanced"),
                    )
                    .child(
                        dropdown_menu_radio_item()
                            .icon(IconName::Search)
                            .value("thorough")
                            .child("Thorough"),
                    ),
            )
            .child(dropdown_menu_separator())
            .child(
                dropdown_menu_checkbox_item()
                    .icon(IconName::Download)
                    .checked(stream)
                    .on_change(move |checked: &bool| stream.set(*checked))
                    .child("Streaming")
                    .child(
                        dropdown_menu_shortcut().child(key_label("mod+shift+s")),
                    ),
            )
            .child(
                dropdown_menu_sub()
                    .content_style(|s| s.w_64())
                    .trigger(
                        dropdown_menu_sub_trigger()
                            .icon(IconName::Settings)
                            .child("More options"),
                    )
                    .child(dropdown_menu_item().child("Reset to the defaults"))
                    .child(dropdown_menu_item().child("Open the settings")),
            )
    }
}
