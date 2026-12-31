//! The Select page's examples.

samples! {
    overview: SelectOverview,
    sizes: SelectSizes,
    states: SelectStates,
    groups: SelectGroups,
    long: SelectLong,
    search: SelectSearch,
    thousands: SelectThousands,
    cover: SelectCover,
    dialog: SelectDialog,
    sheet: SelectSheet,
    filters: SelectFilters,
    status: SelectStatus,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, SelectItem, button, label, select};

    fn zones() -> Vec<SelectItem> {
        [
            ("est", "Eastern Time (ET)", "North America"),
            ("cst", "Central Time (CT)", "North America"),
            ("pst", "Pacific Time (PT)", "North America"),
            ("gmt", "Greenwich Mean Time (GMT)", "Europe"),
            ("cet", "Central European Time (CET)", "Europe"),
            ("eet", "Eastern European Time (EET)", "Europe"),
            ("ist", "India Standard Time (IST)", "Asia"),
            ("sgt", "Singapore Time (SGT)", "Asia"),
            ("jst", "Japan Standard Time (JST)", "Asia"),
        ]
        .map(|(value, title, group)| SelectItem::new(value, title).group(group))
        .into()
    }

    fn frequencies() -> Vec<SelectItem> {
        vec![
            SelectItem::new("daily", "Every day"),
            SelectItem::new("weekly", "Every week"),
            SelectItem::new("monthly", "Every month"),
            SelectItem::new("hourly", "Every hour (Enterprise)").disabled(true),
        ]
    }

    fn formats() -> Vec<SelectItem> {
        vec![
            SelectItem::new("pdf", "PDF"),
            SelectItem::new("csv", "CSV"),
            SelectItem::new("xlsx", "Excel"),
        ]
    }

    #[component]
    pub fn SelectOverview() -> impl IntoElement {
        let zone = signal(Some(SharedString::from("cet")));
        let frequency = signal(Some(SharedString::from("weekly")));
        let format = signal(None::<SharedString>);
        let ready = move || {
            [zone, frequency, format]
                .iter()
                .all(|choice| choice.with(Option::is_some))
        };
        view()
            .w_full()
            .max_w(px(400.0))
            .gap_5()
            .child(
                view()
                    .gap_1()
                    .child(
                        text("Schedule the revenue report")
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text("Sent by email to the finance team.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                view().gap_2().child(label().child("Time zone")).child(
                    select()
                        .w_full()
                        .items(zones())
                        .value(move || zone.get())
                        .on_change(move |value: &Option<SharedString>| {
                            zone.set(value.clone());
                        })
                        .accessibility_label("Time zone"),
                ),
            )
            .child(
                view()
                    .flex_row()
                    .gap_3()
                    .child(
                        view()
                            .flex_1()
                            .gap_2()
                            .child(label().child("Frequency"))
                            .child(
                                select()
                                    .w_full()
                                    .items(frequencies())
                                    .value(move || frequency.get())
                                    .on_change(
                                        move |value: &Option<SharedString>| {
                                            frequency.set(value.clone());
                                        },
                                    )
                                    .accessibility_label("Frequency"),
                            ),
                    )
                    .child(
                        view()
                            .flex_1()
                            .gap_2()
                            .child(label().child("Format"))
                            .child(
                                select()
                                    .w_full()
                                    .items(formats())
                                    .value(move || format.get())
                                    .on_change(
                                        move |value: &Option<SharedString>| {
                                            format.set(value.clone());
                                        },
                                    )
                                    .placeholder("Choose…")
                                    .accessibility_label("Format"),
                            ),
                    ),
            )
            .child(
                view()
                    .flex_row()
                    .justify_end()
                    .gap_2()
                    .pt_1()
                    .child(button().variant(ButtonVariant::Ghost).child("Cancel"))
                    .child(button().disabled(move || !ready()).child("Schedule")),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, Size, button, input, select};

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    fn formats() -> Vec<SelectItem> {
        vec![
            SelectItem::new("pdf", "PDF"),
            SelectItem::new("csv", "CSV"),
            SelectItem::new("xlsx", "Excel"),
        ]
    }

    #[component]
    pub fn SelectSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|size| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    view().w_44().child(
                        select()
                            .w_full()
                            .size(size)
                            .items(formats())
                            .default_value("pdf")
                            .accessibility_label(format!(
                                "Format, {}",
                                size.as_str()
                            )),
                    ),
                )
                .child(
                    view().flex_1().min_w_32().max_w_56().child(
                        input()
                            .size(size)
                            .placeholder("File name")
                            .accessibility_label(format!(
                                "File name, {}",
                                size.as_str()
                            )),
                    ),
                )
                .child(button().size(size).child("Export"))
        }))
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, label, select};

    fn fruits() -> Vec<SelectItem> {
        vec![
            SelectItem::new("apple", "Apple"),
            SelectItem::new("banana", "Banana"),
            SelectItem::new("blueberry", "Blueberry"),
            SelectItem::new("grapes", "Grapes").disabled(true),
            SelectItem::new("pineapple", "Pineapple"),
        ]
    }

    #[derive(Clone, Copy)]
    struct State {
        label: &'static str,
        note: &'static str,
        value: Option<&'static str>,
        invalid: bool,
        disabled: bool,
        cleanable: bool,
    }

    const STATES: [State; 4] = [
        State {
            label: "Fruit",
            note: "Placeholder",
            value: None,
            invalid: false,
            disabled: false,
            cleanable: false,
        },
        State {
            label: "Favorite",
            note: "With a value, cleanable",
            value: Some("banana"),
            invalid: false,
            disabled: false,
            cleanable: true,
        },
        State {
            label: "Snack",
            note: "Invalid",
            value: None,
            invalid: true,
            disabled: false,
            cleanable: false,
        },
        State {
            label: "Dessert",
            note: "Disabled, cleanable",
            value: Some("apple"),
            invalid: false,
            disabled: true,
            cleanable: true,
        },
    ];

    #[component]
    pub fn SelectStates() -> impl IntoElement {
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_x_6()
            .gap_y_6()
            .children(STATES.map(|s| {
                view()
                    .flex_1()
                    .min_w_36()
                    .gap_2()
                    .child(label().disabled(s.disabled).child(s.label))
                    .child(
                        select()
                            .w_full()
                            .items(fruits())
                            .default_value(s.value.map(SharedString::from))
                            .placeholder("Select a fruit")
                            .invalid(s.invalid)
                            .disabled(s.disabled)
                            .cleanable(s.cleanable)
                            .accessibility_label(s.label),
                    )
                    .child(if s.invalid {
                        text("Choose a fruit to go on.")
                            .text_xs()
                            .text_color(move || theme().destructive)
                    } else {
                        text(s.note)
                            .text_xs()
                            .text_color(move || theme().muted_foreground)
                    })
            }))
    }
}

mod groups {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, select};

    fn zones() -> Vec<SelectItem> {
        [
            ("est", "Eastern Time (ET)", "North America"),
            ("cst", "Central Time (CT)", "North America"),
            ("pst", "Pacific Time (PT)", "North America"),
            ("gmt", "Greenwich Mean Time (GMT)", "Europe"),
            ("cet", "Central European Time (CET)", "Europe"),
            ("eet", "Eastern European Time (EET)", "Europe"),
            ("ist", "India Standard Time (IST)", "Asia"),
            ("sgt", "Singapore Time (SGT)", "Asia"),
            ("jst", "Japan Standard Time (JST)", "Asia"),
        ]
        .map(|(value, title, group)| SelectItem::new(value, title).group(group))
        .into()
    }

    #[component]
    pub fn SelectGroups() -> impl IntoElement {
        view().w_64().child(
            select()
                .w_full()
                .items(zones())
                .placeholder("Select a time zone")
                .accessibility_label("Time zone"),
        )
    }
}

mod long {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, select};

    fn years() -> Vec<SelectItem> {
        (1907..=2026)
            .rev()
            .map(|year| SelectItem::new(year.to_string(), year.to_string()))
            .collect()
    }

    #[component]
    pub fn SelectLong() -> impl IntoElement {
        view().w_40().child(
            select()
                .w_full()
                .items(years())
                .default_value("1990")
                .accessibility_label("Year of birth"),
        )
    }
}

mod search {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, select};

    const REGIONS: [(&str, &[&str]); 5] = [
        (
            "Africa",
            &[
                "Algeria",
                "Egypt",
                "Ethiopia",
                "Ghana",
                "Kenya",
                "Morocco",
                "Nigeria",
                "Rwanda",
                "Senegal",
                "South Africa",
                "Tanzania",
                "Tunisia",
                "Uganda",
            ],
        ),
        (
            "Americas",
            &[
                "Argentina",
                "Brazil",
                "Canada",
                "Chile",
                "Colombia",
                "Costa Rica",
                "Ecuador",
                "Mexico",
                "Panama",
                "Peru",
                "United States",
                "Uruguay",
            ],
        ),
        (
            "Asia",
            &[
                "China",
                "India",
                "Indonesia",
                "Israel",
                "Japan",
                "Malaysia",
                "Nepal",
                "Philippines",
                "Saudi Arabia",
                "Singapore",
                "South Korea",
                "Thailand",
                "Turkey",
                "United Arab Emirates",
                "Vietnam",
            ],
        ),
        (
            "Europe",
            &[
                "Austria",
                "Belgium",
                "Denmark",
                "Finland",
                "France",
                "Germany",
                "Greece",
                "Iceland",
                "Ireland",
                "Italy",
                "Netherlands",
                "Norway",
                "Poland",
                "Portugal",
                "Spain",
                "Sweden",
                "Switzerland",
                "United Kingdom",
            ],
        ),
        (
            "Oceania",
            &[
                "Australia",
                "Fiji",
                "New Zealand",
                "Papua New Guinea",
                "Samoa",
            ],
        ),
    ];

    fn countries() -> Vec<SelectItem> {
        REGIONS
            .iter()
            .flat_map(|(region, names)| {
                names.iter().map(|name| {
                    let value = name.to_lowercase().replace(' ', "-");
                    SelectItem::new(value, *name).group(*region)
                })
            })
            .collect()
    }

    #[component]
    pub fn SelectSearch() -> impl IntoElement {
        let country = signal(Some(SharedString::from("japan")));
        view()
            .w_64()
            .gap_2()
            .child(
                select()
                    .w_full()
                    .items(countries())
                    .value(move || country.get())
                    .on_change(move |value: &Option<SharedString>| {
                        country.set(value.clone());
                    })
                    .searchable(true)
                    .search_placeholder("Search countries")
                    .empty(text("No country matches."))
                    .placeholder("Select a country")
                    .accessibility_label("Country"),
            )
            .child(
                text(move || {
                    let country = country.get().unwrap_or("none".into());
                    format!("country: {country}")
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod thousands {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, select};

    #[component]
    pub fn SelectThousands() -> impl IntoElement {
        let many: Vec<_> = (1..=10_000)
            .map(|n| SelectItem::new(n.to_string(), format!("Item {n}")))
            .collect();
        view().w_56().child(
            select()
                .w_full()
                .items(many)
                .searchable(true)
                .search_placeholder("Search items")
                .placeholder("Select an item")
                .accessibility_label("Item"),
        )
    }
}

mod cover {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, select};

    fn fruits() -> Vec<SelectItem> {
        vec![
            SelectItem::new("apple", "Apple"),
            SelectItem::new("banana", "Banana"),
            SelectItem::new("blueberry", "Blueberry"),
            SelectItem::new("grapes", "Grapes").disabled(true),
            SelectItem::new("pineapple", "Pineapple"),
        ]
    }

    #[component]
    pub fn SelectCover() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                select()
                    .w_48()
                    .items(fruits())
                    .default_value("blueberry")
                    .cover(true)
                    .accessibility_label("Covering"),
            )
            .child(
                select()
                    .w_48()
                    .items(fruits())
                    .default_value("blueberry")
                    .cover(false)
                    .accessibility_label("Below"),
            )
    }
}

mod dialog {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, SelectItem, button, dialog, dialog_close, dialog_content,
        dialog_footer, dialog_header, dialog_title, label, select,
    };

    fn zones() -> Vec<SelectItem> {
        [
            ("est", "Eastern Time (ET)", "North America"),
            ("cst", "Central Time (CT)", "North America"),
            ("pst", "Pacific Time (PT)", "North America"),
            ("gmt", "Greenwich Mean Time (GMT)", "Europe"),
            ("cet", "Central European Time (CET)", "Europe"),
            ("eet", "Eastern European Time (EET)", "Europe"),
            ("ist", "India Standard Time (IST)", "Asia"),
            ("sgt", "Singapore Time (SGT)", "Asia"),
            ("jst", "Japan Standard Time (JST)", "Asia"),
        ]
        .map(|(value, title, group)| SelectItem::new(value, title).group(group))
        .into()
    }

    #[component]
    pub fn SelectDialog() -> impl IntoElement {
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Export the report"),
            )
            .child(
                dialog_content()
                    .style(|s| s.max_w_96())
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Export the report")),
                    )
                    .child(
                        view().gap_2().child(label().child("Time zone")).child(
                            select()
                                .w_full()
                                .items(zones())
                                .default_value("cet")
                                .accessibility_label("Time zone in a dialog"),
                        ),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .child("Export"),
                            ),
                    ),
            )
    }
}

mod sheet {
    use nsh_core::prelude::*;
    use nsh_ui::{ScopeTokens, SelectItem, select, theme_scope};

    fn fruits() -> Vec<SelectItem> {
        vec![
            SelectItem::new("apple", "Apple"),
            SelectItem::new("banana", "Banana"),
            SelectItem::new("blueberry", "Blueberry"),
            SelectItem::new("grapes", "Grapes").disabled(true),
            SelectItem::new("pineapple", "Pineapple"),
        ]
    }

    #[component]
    pub fn SelectSheet() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("menu-list-presentation", 2)
                    .set("menu-sheet-header-visible", 1)
                    .set("menu-sheet-close-button-visible", 1),
            )
            .child(
                select()
                    .w_48()
                    .items(fruits())
                    .default_value("blueberry")
                    .sheet_title("Choose a fruit")
                    .accessibility_label("Fruit"),
            )
    }
}

mod filters {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectElement, SelectItem, Size, select};

    fn people() -> Vec<SelectItem> {
        vec![
            SelectItem::new("ada", "Ada Lovelace"),
            SelectItem::new("alan", "Alan Turing"),
            SelectItem::new("barbara", "Barbara Liskov"),
            SelectItem::new("edsger", "Edsger Dijkstra"),
            SelectItem::new("grace", "Grace Hopper"),
            SelectItem::new("ken", "Ken Thompson"),
            SelectItem::new("margaret", "Margaret Hamilton"),
            SelectItem::new("radia", "Radia Perlman"),
        ]
    }

    fn statuses() -> Vec<SelectItem> {
        vec![
            SelectItem::new("backlog", "Backlog"),
            SelectItem::new("todo", "Todo"),
            SelectItem::new("progress", "In progress"),
            SelectItem::new("done", "Done"),
            SelectItem::new("canceled", "Canceled"),
        ]
    }

    fn priorities() -> Vec<SelectItem> {
        vec![
            SelectItem::new("urgent", "Urgent"),
            SelectItem::new("high", "High"),
            SelectItem::new("medium", "Medium"),
            SelectItem::new("low", "Low"),
        ]
    }

    fn filter(
        name: &'static str,
        items: Vec<SelectItem>,
        chosen: Signal<Option<SharedString>>,
    ) -> SelectElement {
        select()
            .size(Size::Sm)
            .items(items)
            .value(move || chosen.get())
            .on_change(move |value: &Option<SharedString>| {
                chosen.set(value.clone())
            })
            .cleanable(true)
            .placeholder(name)
            .accessibility_label(name)
    }

    #[component]
    pub fn SelectFilters() -> impl IntoElement {
        let owner = signal(Some(SharedString::from("grace")));
        let status = signal(None);
        let priority = signal(Some(SharedString::from("high")));
        let shown = move || {
            let filters =
                [("owner", owner), ("status", status), ("priority", priority)];
            let set: Vec<_> = filters
                .into_iter()
                .filter(|(_, chosen)| chosen.with(Option::is_some))
                .map(|(name, _)| name)
                .collect();
            if set.is_empty() {
                "Showing all issues".to_owned()
            } else {
                format!("Filtered by {}", set.join(", "))
            }
        };
        view()
            .w_full()
            .gap_3()
            .child(
                view()
                    .flex_row()
                    .flex_wrap()
                    .items_center()
                    .gap_2()
                    .child(
                        filter("Owner", people(), owner)
                            .w_44()
                            .searchable(true)
                            .search_placeholder("Search people"),
                    )
                    .child(
                        filter("Status", statuses(), status)
                            .flex_none()
                            .min_w_32()
                            .w_36(),
                    )
                    .child(
                        filter("Priority", priorities(), priority)
                            .flex_none()
                            .min_w_32()
                            .w_36(),
                    ),
            )
            .child(
                text(shown)
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod status {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{BadgeVariant, SelectEntry, SelectItem, badge, select};

    struct Status {
        value: &'static str,
        title: &'static str,
        variant: BadgeVariant,
        note: &'static str,
    }

    const STATUSES: [Status; 4] = [
        Status {
            value: "backlog",
            title: "Backlog",
            variant: BadgeVariant::Outline,
            note: "Not planned yet",
        },
        Status {
            value: "todo",
            title: "Todo",
            variant: BadgeVariant::Secondary,
            note: "Planned for this cycle",
        },
        Status {
            value: "progress",
            title: "In progress",
            variant: BadgeVariant::Default,
            note: "Someone is on it",
        },
        Status {
            value: "canceled",
            title: "Canceled",
            variant: BadgeVariant::Destructive,
            note: "Will not be done",
        },
    ];

    #[component]
    pub fn SelectStatus() -> impl IntoElement {
        let status = signal(Some(SharedString::from("progress")));
        view().w_80().child(
            select()
                .w_full()
                .items(Vec::from(
                    STATUSES.map(|s| SelectItem::new(s.value, s.title)),
                ))
                .value(move || status.get())
                .on_change(move |value: &Option<SharedString>| {
                    status.set(value.clone());
                })
                .accessibility_label("Status")
                .render_item(|entry: &SelectEntry| {
                    let s = &STATUSES[entry.index as usize];
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(badge().variant(s.variant).child(s.title))
                        .child(
                            text(s.note)
                                .min_w_0()
                                .flex_1()
                                .truncate()
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        )
                }),
        )
    }
}
