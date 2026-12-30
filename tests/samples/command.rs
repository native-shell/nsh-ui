//! The Command page's examples.

samples! {
    overview: CommandOverview,
    palette: CommandPalette,
    icons: CommandIcons,
    choice: CommandChoice,
    search: CommandSearch,
    sizes: CommandSizes,
    empty: CommandEmpty,
    ownEmpty: CommandOwnEmpty,
    phoneRows: CommandPhoneRows,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{CommandItem, command};

    fn commands() -> Vec<CommandItem> {
        vec![
            CommandItem::new("calendar", "Calendar")
                .group("Suggestions")
                .keywords(["date", "events"]),
            CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
            CommandItem::new("calculator", "Calculator")
                .group("Suggestions")
                .disabled(true),
            CommandItem::new("profile", "Profile")
                .group("Settings")
                .keywords(["account", "user"])
                .shortcut("mod+p"),
            CommandItem::new("billing", "Billing")
                .group("Settings")
                .keywords(["plan", "invoice"])
                .shortcut("mod+b"),
            CommandItem::new("settings", "Settings")
                .group("Settings")
                .keywords(["preferences"])
                .shortcut("mod+s"),
        ]
    }

    #[component]
    pub fn CommandOverview() -> impl IntoElement {
        view().w_full().max_w(px(450.0)).child(
            command()
                .items(commands())
                .placeholder("Type a command or search…")
                .accessibility_label("Commands"),
        )
    }
}

mod palette {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{
        ButtonVariant, CommandItem, DialogEvent, button, command, command_dialog,
        kbd,
    };

    fn commands() -> Vec<CommandItem> {
        vec![
            CommandItem::new("calendar", "Calendar")
                .group("Suggestions")
                .keywords(["date", "events"]),
            CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
            CommandItem::new("calculator", "Calculator")
                .group("Suggestions")
                .disabled(true),
            CommandItem::new("profile", "Profile")
                .group("Settings")
                .keywords(["account", "user"])
                .shortcut("mod+p"),
            CommandItem::new("billing", "Billing")
                .group("Settings")
                .keywords(["plan", "invoice"])
                .shortcut("mod+b"),
            CommandItem::new("settings", "Settings")
                .group("Settings")
                .keywords(["preferences"])
                .shortcut("mod+s"),
        ]
    }

    #[component]
    pub fn CommandPalette() -> impl IntoElement {
        let open = signal(false);
        let ran = signal(SharedString::default());
        on_key("mod+k", move |_| open.set(true));
        view()
            .items_center()
            .gap_3()
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .on_press(move |_: &_| open.set(true))
                    .child(icon(Lucide::Search))
                    .child("Search…")
                    .child(kbd().child(key_label("mod+k"))),
            )
            .child(
                text(move || {
                    ran.with(|ran| {
                        if ran.is_empty() {
                            format!("Press {} or the button.", key_label("mod+k"))
                        } else {
                            format!("Ran: {ran}")
                        }
                    })
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
            .child(
                command_dialog()
                    .open(move || Some(open.get()))
                    .on_open_change(move |e: &DialogEvent| {
                        if let DialogEvent::OpenChange(next, _) = e {
                            open.set(*next);
                        }
                    })
                    .child(
                        command()
                            .items(commands())
                            .placeholder("Type a command or search…")
                            .on_select(move |id: &SharedString| {
                                ran.set(id.clone())
                            }),
                    ),
            )
    }
}

mod icons {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::{Icon, Lucide};
    use nsh_ui::{CommandEntry, CommandItem, command};

    fn commands() -> Vec<CommandItem> {
        vec![
            CommandItem::new("calendar", "Calendar")
                .group("Suggestions")
                .keywords(["date", "events"]),
            CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
            CommandItem::new("calculator", "Calculator")
                .group("Suggestions")
                .disabled(true),
            CommandItem::new("profile", "Profile")
                .group("Settings")
                .keywords(["account", "user"])
                .shortcut("mod+p"),
            CommandItem::new("billing", "Billing")
                .group("Settings")
                .keywords(["plan", "invoice"])
                .shortcut("mod+b"),
            CommandItem::new("settings", "Settings")
                .group("Settings")
                .keywords(["preferences"])
                .shortcut("mod+s"),
        ]
    }

    fn glyph(id: &str) -> Icon {
        match id {
            "calendar" => Lucide::Calendar,
            "calculator" | "billing" => Lucide::FileText,
            "settings" => Lucide::Search,
            _ => Lucide::Star,
        }
    }

    #[component]
    pub fn CommandIcons() -> impl IntoElement {
        view().w_full().max_w(px(360.0)).child(
            command()
                .items(commands())
                .placeholder("Search commands")
                .accessibility_label("Commands with icons")
                .render_item(|entry: &CommandEntry| {
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(icon(glyph(&entry.id)))
                        .child(
                            text(entry.label.clone())
                                .min_w(px(0.0))
                                .flex_1()
                                .truncate(),
                        )
                }),
        )
    }
}

mod choice {
    use nsh_core::prelude::*;
    use nsh_ui::{CommandItem, command};

    #[component]
    pub fn CommandChoice() -> impl IntoElement {
        let theme = signal(SharedString::from("system"));
        let themes = move || {
            [("light", "Light"), ("dark", "Dark"), ("system", "System")]
                .map(|(id, label)| {
                    CommandItem::new(id, label)
                        .group("Theme")
                        .checked(theme.with(|t| t == id))
                })
                .to_vec()
        };
        view().w_full().max_w(px(300.0)).child(
            command()
                .items(themes)
                .searchable(false)
                .accessibility_label("Theme")
                .on_select(move |id: &SharedString| theme.set(id.clone())),
        )
    }
}

mod search {
    use std::time::Duration;

    use nsh_core::prelude::*;
    use nsh_ui::{CommandItem, command};

    const PAGES: [&str; 22] = [
        "Getting started",
        "Installation",
        "Theming",
        "Tokens",
        "Dark mode",
        "Button",
        "Card",
        "Combobox",
        "Command",
        "Data table",
        "Date picker",
        "Dialog",
        "Dropdown menu",
        "Field",
        "Input",
        "Popover",
        "Select",
        "Slider",
        "Table",
        "Tabs",
        "Toast",
        "Tooltip",
    ];

    #[component]
    pub fn CommandSearch() -> impl IntoElement {
        let query = signal(SharedString::default());
        let found = signal(Vec::<CommandItem>::new());
        let loading = signal(false);
        let pending = stored(None::<Spawned<()>>);
        let search = move |q: &SharedString| {
            query.set(q.clone());
            if let Some(last) = pending.replace(None) {
                last.cancel();
            }
            let words = q.trim().to_lowercase();
            if words.is_empty() {
                found.set(vec![]);
                loading.set(false);
                return;
            }
            loading.set(true);
            // A server's answer, a moment later.
            pending.replace(Some(set_timeout(
                Duration::from_millis(600),
                move || {
                    found.set(
                        PAGES
                            .into_iter()
                            .filter(|p| p.to_lowercase().contains(&words))
                            .map(|p| CommandItem::new(p, p).group("Pages"))
                            .collect(),
                    );
                    loading.set(false);
                },
            )));
        };
        view().w_full().max_w(px(420.0)).child(
            command()
                .items(found)
                .filterable(false)
                .loading(loading)
                .query(move || Some(query.get()))
                .on_query_change(search)
                .placeholder("Search the docs")
                .empty(text(move || {
                    if query.with(|q| q.trim().is_empty()) {
                        "Type to search the docs."
                    } else {
                        "No pages match."
                    }
                }))
                .accessibility_label("Docs"),
        )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{CommandItem, Size, command};

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "Settings, xs"),
        (Size::Sm, "Settings, sm"),
        (Size::Md, "Settings, md"),
        (Size::Lg, "Settings, lg"),
    ];

    fn settings() -> Vec<CommandItem> {
        vec![
            CommandItem::new("profile", "Profile")
                .group("Settings")
                .keywords(["account", "user"])
                .shortcut("mod+p"),
            CommandItem::new("billing", "Billing")
                .group("Settings")
                .keywords(["plan", "invoice"])
                .shortcut("mod+b"),
            CommandItem::new("settings", "Settings")
                .group("Settings")
                .keywords(["preferences"])
                .shortcut("mod+s"),
        ]
    }

    #[component]
    pub fn CommandSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, label)| {
            view().flex_row().flex_wrap().items_center().gap_3().child(
                view().w_full().max_w(px(360.0)).child(
                    command()
                        .size(size)
                        .items(settings())
                        .placeholder("Search settings")
                        .accessibility_label(label),
                ),
            )
        }))
    }
}

mod empty {
    use nsh_core::prelude::*;
    use nsh_ui::{CommandItem, command};

    fn commands() -> Vec<CommandItem> {
        vec![
            CommandItem::new("calendar", "Calendar")
                .group("Suggestions")
                .keywords(["date", "events"]),
            CommandItem::new("emoji", "Search Emoji").group("Suggestions"),
            CommandItem::new("calculator", "Calculator")
                .group("Suggestions")
                .disabled(true),
            CommandItem::new("profile", "Profile")
                .group("Settings")
                .keywords(["account", "user"])
                .shortcut("mod+p"),
            CommandItem::new("billing", "Billing")
                .group("Settings")
                .keywords(["plan", "invoice"])
                .shortcut("mod+b"),
            CommandItem::new("settings", "Settings")
                .group("Settings")
                .keywords(["preferences"])
                .shortcut("mod+s"),
        ]
    }

    #[component]
    pub fn CommandEmpty() -> impl IntoElement {
        view().w_full().max_w(px(320.0)).child(
            command()
                .items(commands())
                .default_query("xyz")
                .accessibility_label("No match"),
        )
    }
}

mod ownEmpty {
    use nsh_core::prelude::*;
    use nsh_ui::command;

    #[component]
    pub fn CommandOwnEmpty() -> impl IntoElement {
        view().w_full().max_w(px(320.0)).child(
            command()
                .items(vec![])
                .empty(text("No recent files."))
                .placeholder("Open a recent file")
                .accessibility_label("Recent files"),
        )
    }
}

mod phoneRows {
    use nsh_core::prelude::*;
    use nsh_ui::{CommandItem, ScopeTokens, command, theme_scope};

    fn items() -> Vec<CommandItem> {
        vec![
            CommandItem::new("profile", "Profile")
                .group("Settings")
                .keywords(["account", "user"])
                .shortcut("mod+p"),
            CommandItem::new("billing", "Billing")
                .group("Settings")
                .keywords(["plan", "invoice"])
                .shortcut("mod+b"),
            CommandItem::new("settings", "Settings")
                .group("Settings")
                .keywords(["preferences"])
                .shortcut("mod+s"),
            CommandItem::new("dark", "Dark theme").checked(true),
        ]
    }

    #[component]
    pub fn CommandPhoneRows() -> impl IntoElement {
        view().w_full().max_w(px(360.0)).child(
            theme_scope()
                .tokens(
                    ScopeTokens::new()
                        .set("menu-item-separator", "var(--border)")
                        .set("menu-item-check-size-md", "20px"),
                )
                .child(
                    command()
                        .items(items())
                        .placeholder("Search settings")
                        .accessibility_label("Settings, a phone's rows"),
                ),
        )
    }
}
