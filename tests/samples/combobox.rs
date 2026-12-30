//! The Combobox page's examples.

samples! {
    overview: ComboboxOverview,
    multiple: ComboboxMultiple,
    tags: ComboboxTags,
    folder: ComboboxFolder,
    recent: ComboboxRecent,
    sizes: ComboboxSizes,
    grouped: ComboboxGrouped,
    long: ComboboxLong,
    inDialog: ComboboxInDialog,
    states: ComboboxStates,
    matching: ComboboxMatching,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, button, combobox, label};

    fn frameworks() -> [SelectItem; 6] {
        [
            ("next", "Next.js"),
            ("sveltekit", "SvelteKit"),
            ("nuxt", "Nuxt.js"),
            ("remix", "Remix"),
            ("astro", "Astro"),
            ("solid", "SolidStart"),
        ]
        .map(|(value, title)| SelectItem::new(value, title))
    }

    fn regions() -> [SelectItem; 9] {
        [
            ("iad", "Washington, D.C. (iad1)", "Americas"),
            ("sfo", "San Francisco (sfo1)", "Americas"),
            ("gru", "São Paulo (gru1)", "Americas"),
            ("fra", "Frankfurt (fra1)", "Europe"),
            ("lhr", "London (lhr1)", "Europe"),
            ("cdg", "Paris (cdg1)", "Europe"),
            ("hnd", "Tokyo (hnd1)", "Asia Pacific"),
            ("sin", "Singapore (sin1)", "Asia Pacific"),
            ("syd", "Sydney (syd1)", "Asia Pacific"),
        ]
        .map(|(value, title, group)| SelectItem::new(value, title).group(group))
    }

    #[component]
    pub fn ComboboxOverview() -> impl IntoElement {
        let framework = signal(vec![SharedString::from("astro")]);
        let region = signal(Vec::<SharedString>::new());
        view()
            .w_full()
            .max_w(px(380.0))
            .gap_5()
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().card)
            .p_6()
            .child(
                view()
                    .gap_1()
                    .child(
                        text("New project")
                            .text_base()
                            .font_weight(FontWeight::SEMIBOLD)
                            .text_color(move || theme().card_foreground),
                    )
                    .child(
                        text("Pick a framework and where it runs. Type to filter.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                view().gap_2().child(label().child("Framework")).child(
                    combobox()
                        .items(frameworks())
                        .value(move || Some(framework.get()))
                        .on_change(move |value: &Vec<SharedString>| {
                            framework.set(value.clone());
                        })
                        .placeholder("Select a framework")
                        .cleanable(true)
                        .accessibility_label("Framework"),
                ),
            )
            .child(
                view().gap_2().child(label().child("Region")).child(
                    combobox()
                        .items(regions())
                        .value(move || Some(region.get()))
                        .on_change(move |value: &Vec<SharedString>| {
                            region.set(value.clone());
                        })
                        .placeholder("Select a region")
                        .accessibility_label("Region"),
                ),
            )
            .child(
                button()
                    .disabled(move || {
                        framework.with(Vec::is_empty) || region.with(Vec::is_empty)
                    })
                    .child("Deploy"),
            )
    }
}

mod multiple {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox, label};

    const LABELS: [(&str, &str); 6] = [
        ("bug", "Bug"),
        ("feature", "Feature"),
        ("docs", "Documentation"),
        ("perf", "Performance"),
        ("design", "Design"),
        ("security", "Security"),
    ];

    #[component]
    pub fn ComboboxMultiple() -> impl IntoElement {
        let picked = signal(vec![SharedString::from("bug"), "perf".into()]);
        view()
            .w_full()
            .max_w(px(400.0))
            .gap_2()
            .child(label().child("Labels"))
            .child(
                combobox()
                    .multiple(true)
                    .items(
                        LABELS.map(|(value, title)| SelectItem::new(value, title)),
                    )
                    .value(move || Some(picked.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        picked.set(value.clone());
                    })
                    .accessibility_label("Labels"),
            )
            .child(
                text(move || {
                    format!("{} of {} labels", picked.with(Vec::len), LABELS.len())
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod tags {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox, label};

    #[component]
    pub fn ComboboxTags() -> impl IntoElement {
        let items = signal(vec![
            SelectItem::new("design", "Design"),
            SelectItem::new("engineering", "Engineering"),
            SelectItem::new("research", "Research"),
            SelectItem::new("marketing", "Marketing"),
            SelectItem::new("sales", "Sales"),
        ]);
        let tags = signal(vec![SharedString::from("design")]);
        let made = stored(0);
        view()
            .w_full()
            .max_w(px(320.0))
            .gap_2()
            .child(label().child("Topics"))
            .child(
                combobox()
                    .multiple(true)
                    .creatable(true)
                    .items(items)
                    .value(move || Some(tags.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        tags.set(value.clone())
                    })
                    .on_create(move |query: &SharedString| {
                        made.with(|n| *n += 1);
                        let value =
                            SharedString::from(format!("topic-{}", made.get()));
                        items.update(|items| {
                            items.push(SelectItem::new(
                                value.clone(),
                                query.clone(),
                            ));
                        });
                        tags.update(|tags| tags.push(value));
                    })
                    .accessibility_label("Topics"),
            )
            .child(
                text("Type a topic that is not listed, then Enter.")
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod folder {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox, label};

    #[component]
    pub fn ComboboxFolder() -> impl IntoElement {
        let folders = signal(vec![
            SelectItem::new("inbox", "Inbox"),
            SelectItem::new("receipts", "Receipts"),
            SelectItem::new("travel", "Travel"),
        ]);
        let folder = signal(vec![SharedString::from("inbox")]);
        let made = stored(0);
        view()
            .w_full()
            .max_w(px(280.0))
            .gap_2()
            .child(label().child("Move to"))
            .child(
                combobox()
                    .creatable(true)
                    .items(folders)
                    .value(move || Some(folder.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        folder.set(value.clone());
                    })
                    .on_create(move |query: &SharedString| {
                        made.with(|n| *n += 1);
                        let value =
                            SharedString::from(format!("folder-{}", made.get()));
                        folders.update(|folders| {
                            folders.push(SelectItem::new(
                                value.clone(),
                                query.clone(),
                            ));
                        });
                        folder.set(vec![value]);
                    })
                    .placeholder("Choose or name a folder")
                    .accessibility_label("Folder"),
            )
            .child(
                text("A new name makes a folder and moves it there.")
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod recent {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox, label};

    fn airports() -> Vec<SelectItem> {
        [
            ("sfo", "San Francisco (SFO)"),
            ("sjc", "San José (SJC)"),
            ("san", "San Diego (SAN)"),
            ("scl", "Santiago (SCL)"),
            ("gru", "São Paulo (GRU)"),
            ("sin", "Singapore (SIN)"),
            ("icn", "Seoul (ICN)"),
            ("syd", "Sydney (SYD)"),
            ("pvg", "Shanghai (PVG)"),
            ("hnd", "Tokyo (HND)"),
            ("ist", "İstanbul (IST)"),
            ("zrh", "Zürich (ZRH)"),
            ("lhr", "London (LHR)"),
            ("cdg", "Paris (CDG)"),
            ("fra", "Frankfurt (FRA)"),
            ("muc", "München (MUC)"),
            ("dxb", "Dubai (DXB)"),
            ("hkg", "Hong Kong (HKG)"),
            ("lax", "Los Angeles (LAX)"),
            ("jfk", "New York (JFK)"),
            ("kef", "Reykjavík (KEF)"),
            ("ams", "Amsterdam (AMS)"),
        ]
        .map(|(value, title)| SelectItem::new(value, title))
        .into()
    }

    fn with_recent(recent: &[SharedString]) -> Vec<SelectItem> {
        let place = |a: &SelectItem| recent.iter().position(|v| *v == a.value);
        let (mut first, rest): (Vec<_>, Vec<_>) =
            airports().into_iter().partition(|a| place(a).is_some());
        first.sort_by_key(place);
        first
            .into_iter()
            .map(|a| a.group("Recent"))
            .chain(rest.into_iter().map(|a| a.group("All airports")))
            .collect()
    }

    #[component]
    pub fn ComboboxRecent() -> impl IntoElement {
        let typed = signal(SharedString::default());
        let recent = signal(["sin", "hnd", "lhr"].map(SharedString::from).to_vec());
        let airport = signal(Vec::<SharedString>::new());
        view()
            .w_full()
            .max_w(px(320.0))
            .gap_2()
            .child(label().child("Flying from"))
            .child(
                combobox()
                    .items(move || {
                        if typed.with(|t| t.trim().is_empty()) {
                            recent.with(|r| with_recent(r))
                        } else {
                            airports()
                        }
                    })
                    .on_query_change(move |query: &SharedString| {
                        typed.set(query.clone());
                    })
                    .value(move || Some(airport.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        airport.set(value.clone());
                        recent.update(|recent| {
                            recent.retain(|v| !value.contains(v));
                            recent.splice(0..0, value.iter().cloned());
                            recent.truncate(3);
                        });
                    })
                    .placeholder("Search airports")
                    .cleanable(true)
                    .accessibility_label("Flying from"),
            )
            .child(
                text("Open it with nothing typed: the last three come first.")
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, Size, button, combobox, input};

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    fn frameworks() -> [SelectItem; 6] {
        [
            ("next", "Next.js"),
            ("sveltekit", "SvelteKit"),
            ("nuxt", "Nuxt.js"),
            ("remix", "Remix"),
            ("astro", "Astro"),
            ("solid", "SolidStart"),
        ]
        .map(|(value, title)| SelectItem::new(value, title))
    }

    #[component]
    pub fn ComboboxSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, name)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    view().w_52().child(
                        combobox()
                            .size(size)
                            .items(frameworks())
                            .placeholder("Framework")
                            .accessibility_label(format!("Framework, {name}")),
                    ),
                )
                .child(
                    view().flex_1().min_w_32().max_w_48().child(
                        input()
                            .size(size)
                            .placeholder("Project name")
                            .accessibility_label(format!("Project name, {name}")),
                    ),
                )
                .child(button().size(size).child("Create"))
        }))
    }
}

mod grouped {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox};

    fn regions() -> [SelectItem; 9] {
        [
            ("iad", "Washington, D.C. (iad1)", "Americas"),
            ("sfo", "San Francisco (sfo1)", "Americas"),
            ("gru", "São Paulo (gru1)", "Americas"),
            ("fra", "Frankfurt (fra1)", "Europe"),
            ("lhr", "London (lhr1)", "Europe"),
            ("cdg", "Paris (cdg1)", "Europe"),
            ("hnd", "Tokyo (hnd1)", "Asia Pacific"),
            ("sin", "Singapore (sin1)", "Asia Pacific"),
            ("syd", "Sydney (syd1)", "Asia Pacific"),
        ]
        .map(|(value, title, group)| SelectItem::new(value, title).group(group))
    }

    #[component]
    pub fn ComboboxGrouped() -> impl IntoElement {
        view().w_full().max_w(px(280.0)).child(
            combobox()
                .items(regions())
                .placeholder("Select a region")
                .accessibility_label("Region"),
        )
    }
}

mod long {
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox};

    const COUNTRIES: [&str; 46] = [
        "Argentina",
        "Australia",
        "Austria",
        "Belgium",
        "Brazil",
        "Canada",
        "Chile",
        "China",
        "Colombia",
        "Czechia",
        "Denmark",
        "Egypt",
        "Finland",
        "France",
        "Germany",
        "Greece",
        "Hungary",
        "India",
        "Indonesia",
        "Ireland",
        "Israel",
        "Italy",
        "Japan",
        "Kenya",
        "Malaysia",
        "Mexico",
        "Netherlands",
        "New Zealand",
        "Nigeria",
        "Norway",
        "Peru",
        "Philippines",
        "Poland",
        "Portugal",
        "Singapore",
        "South Africa",
        "South Korea",
        "Spain",
        "Sweden",
        "Switzerland",
        "Thailand",
        "Turkey",
        "Ukraine",
        "United Kingdom",
        "United States",
        "Vietnam",
    ];

    #[component]
    pub fn ComboboxLong() -> impl IntoElement {
        view().w_full().max_w(px(280.0)).child(
            combobox()
                .items(COUNTRIES.map(|country| {
                    SelectItem::new(
                        country.to_lowercase().replace(' ', "-"),
                        country,
                    )
                }))
                .placeholder("Select a country")
                .cleanable(true)
                .accessibility_label("Country"),
        )
    }
}

mod inDialog {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, SelectItem, button, combobox, dialog, dialog_close,
        dialog_content, dialog_footer, dialog_header, dialog_title, label,
    };

    fn labels() -> [SelectItem; 6] {
        [
            ("bug", "Bug"),
            ("feature", "Feature"),
            ("docs", "Documentation"),
            ("perf", "Performance"),
            ("design", "Design"),
            ("security", "Security"),
        ]
        .map(|(value, title)| SelectItem::new(value, title))
    }

    #[component]
    pub fn ComboboxInDialog() -> impl IntoElement {
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Label the issue"),
            )
            .child(
                dialog_content()
                    .style(|s| s.max_w_96())
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Label the issue")),
                    )
                    .child(
                        view().gap_2().child(label().child("Labels")).child(
                            combobox()
                                .w_full()
                                .multiple(true)
                                .items(labels())
                                .default_value(["bug".into()])
                                .accessibility_label("Labels in a dialog"),
                        ),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .child("Save"),
                            ),
                    ),
            )
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{SelectItem, combobox, label};

    fn frameworks() -> [SelectItem; 6] {
        [
            ("next", "Next.js"),
            ("sveltekit", "SvelteKit"),
            ("nuxt", "Nuxt.js"),
            ("remix", "Remix"),
            ("astro", "Astro"),
            ("solid", "SolidStart"),
        ]
        .map(|(value, title)| SelectItem::new(value, title))
    }

    #[component]
    pub fn ComboboxStates() -> impl IntoElement {
        let owner = signal(Vec::<SharedString>::new());
        let missing = move || owner.with(Vec::is_empty);
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_6()
            .child(
                view()
                    .flex_1()
                    .min_w_44()
                    .gap_2()
                    .child(label().child("Owner"))
                    .child(
                        combobox()
                            .items(frameworks())
                            .value(move || Some(owner.get()))
                            .on_change(move |value: &Vec<SharedString>| {
                                owner.set(value.clone());
                            })
                            .invalid(missing)
                            .placeholder("Required")
                            .accessibility_label("Owner"),
                    )
                    .child(
                        text(move || {
                            if missing() {
                                "Choose one to go on."
                            } else {
                                "Invalid until chosen"
                            }
                        })
                        .text_xs()
                        .text_color(move || {
                            if missing() {
                                theme().destructive
                            } else {
                                theme().muted_foreground
                            }
                        }),
                    ),
            )
            .child(
                view()
                    .flex_1()
                    .min_w_44()
                    .gap_2()
                    .child(label().disabled(true).child("Locked"))
                    .child(
                        combobox()
                            .items(frameworks())
                            .default_value(["next".into()])
                            .disabled(true)
                            .accessibility_label("Locked"),
                    )
                    .child(
                        text("Disabled")
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                view()
                    .flex_1()
                    .min_w_44()
                    .gap_2()
                    .child(label().child("Search"))
                    .child(
                        combobox()
                            .items(frameworks())
                            .default_query("Ember")
                            .placeholder("Type a name")
                            .empty(text("No framework by that name."))
                            .accessibility_label("Search"),
                    )
                    .child(
                        text("The app's empty words")
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
    }
}

mod matching {
    use nsh_core::prelude::*;
    use nsh_ui::{ComboboxEvent, SelectItem, combobox, label};

    fn airports() -> [SelectItem; 22] {
        [
            ("sfo", "San Francisco (SFO)"),
            ("sjc", "San José (SJC)"),
            ("san", "San Diego (SAN)"),
            ("scl", "Santiago (SCL)"),
            ("gru", "São Paulo (GRU)"),
            ("sin", "Singapore (SIN)"),
            ("icn", "Seoul (ICN)"),
            ("syd", "Sydney (SYD)"),
            ("pvg", "Shanghai (PVG)"),
            ("hnd", "Tokyo (HND)"),
            ("ist", "İstanbul (IST)"),
            ("zrh", "Zürich (ZRH)"),
            ("lhr", "London (LHR)"),
            ("cdg", "Paris (CDG)"),
            ("fra", "Frankfurt (FRA)"),
            ("muc", "München (MUC)"),
            ("dxb", "Dubai (DXB)"),
            ("hkg", "Hong Kong (HKG)"),
            ("lax", "Los Angeles (LAX)"),
            ("jfk", "New York (JFK)"),
            ("kef", "Reykjavík (KEF)"),
            ("ams", "Amsterdam (AMS)"),
        ]
        .map(|(value, title)| SelectItem::new(value, title))
    }

    #[component]
    pub fn ComboboxMatching() -> impl IntoElement {
        let desktop = is_desktop();
        let open = signal(desktop);
        let query = signal(SharedString::from(if desktop { "san" } else { "" }));
        let picked = signal(vec![SharedString::from("sin")]);
        view()
            .w_full()
            .max_w(px(340.0))
            .gap_2()
            .when(desktop, |v| v.min_h(px(300.0)))
            .child(label().child("Destinations"))
            .child(
                combobox()
                    .multiple(true)
                    .items(airports())
                    .query(move || Some(query.get()))
                    .on_query_change(move |text: &SharedString| {
                        query.set(text.clone())
                    })
                    .open(move || Some(open.get()))
                    .on_open_change(move |e: &ComboboxEvent| {
                        if let ComboboxEvent::OpenChange(next, _) = e {
                            open.set(*next);
                            if !next {
                                query.set("".into());
                            }
                        }
                    })
                    .value(move || Some(picked.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        picked.set(value.clone());
                    })
                    .accessibility_label("Destinations"),
            )
    }
}
