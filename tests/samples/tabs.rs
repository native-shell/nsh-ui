//! The Tabs page's examples.

samples! {
    overview: TabsOverview,
    variants: TabsVariants,
    fillingRow: TabsFillingRow,
    sizes: TabsSizes,
    metric: TabsMetric,
    countSegmentedList: TabsCountSegmentedList,
    projectTabs: TabsProjectTabs,
    files: TabsFiles,
    filter: TabsFilter,
    scrolling: TabsScrolling,
    overflow: TabsOverflow,
    settings: TabsSettings,
    wizard: TabsWizard,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        button, card, card_content, card_description, card_footer, card_header,
        card_title, input, label, tabs, tabs_content, tabs_list, tabs_trigger,
    };

    #[component]
    pub fn TabsOverview() -> impl IntoElement {
        tabs()
            .default_value("account")
            .w_full()
            .max_w(px(400.0))
            .gap_3()
            .child(
                tabs_list()
                    .accessibility_label("Settings")
                    .child(tabs_trigger().value("account").child("Account"))
                    .child(tabs_trigger().value("password").child("Password")),
            )
            .child(
                tabs_content().value("account").child(
                    card()
                        .child(
                            card_header()
                                .child(card_title().child("Account"))
                                .child(card_description().child(
                                    "Make changes to your account here. \
                                     Click save when you're done.",
                                )),
                        )
                        .child(
                            card_content()
                                .gap_4()
                                .child(
                                    view()
                                        .gap_2()
                                        .child(label().child("Name"))
                                        .child(
                                            input()
                                                .default_value("Pedro Duarte")
                                                .accessibility_label("Name"),
                                        ),
                                )
                                .child(
                                    view()
                                        .gap_2()
                                        .child(label().child("Username"))
                                        .child(
                                            input()
                                                .default_value("@peduarte")
                                                .accessibility_label("Username"),
                                        ),
                                ),
                        )
                        .child(card_footer().child(button().child("Save changes"))),
                ),
            )
            .child(
                tabs_content().value("password").child(
                    card()
                        .child(
                            card_header()
                                .child(card_title().child("Password"))
                                .child(card_description().child(
                                    "Change your password here. \
                                     After saving, you'll be logged out.",
                                )),
                        )
                        .child(
                            card_content()
                                .gap_4()
                                .child(
                                    view()
                                        .gap_2()
                                        .child(label().child("Current password"))
                                        .child(
                                            input()
                                                .masked(true)
                                                .accessibility_label(
                                                    "Current password",
                                                ),
                                        ),
                                )
                                .child(
                                    view()
                                        .gap_2()
                                        .child(label().child("New password"))
                                        .child(
                                            input()
                                                .masked(true)
                                                .accessibility_label(
                                                    "New password",
                                                ),
                                        ),
                                ),
                        )
                        .child(
                            card_footer().child(button().child("Save password")),
                        ),
                ),
            )
    }
}

mod variants {
    use nsh_core::prelude::*;
    use nsh_ui::{TabsVariant, tabs, tabs_list, tabs_trigger};

    const VARIANTS: [(TabsVariant, &str); 3] = [
        (TabsVariant::Default, "default"),
        (TabsVariant::Line, "line"),
        (TabsVariant::Outline, "outline"),
    ];

    const RANGES: [&str; 4] = ["Day", "Week", "Month", "Year"];

    #[component]
    pub fn TabsVariants() -> impl IntoElement {
        view()
            .items_center()
            .gap_6()
            .children(VARIANTS.map(|(variant, name)| {
                tabs().default_value("week").child(
                    tabs_list()
                        .variant(variant)
                        .accessibility_label(format!("Range, {name}"))
                        .children(RANGES.map(|range| {
                            tabs_trigger().value(range.to_lowercase()).child(range)
                        })),
                )
            }))
    }
}

mod fillingRow {
    use nsh_core::prelude::*;
    use nsh_ui::{ScopeTokens, tabs, tabs_list, tabs_trigger, theme_scope};

    #[component]
    pub fn TabsFillingRow() -> impl IntoElement {
        theme_scope()
            .tokens(ScopeTokens::new().set("tabs-list-fill", 1))
            .child(
                tabs().default_value("following").child(
                    tabs_list()
                        .accessibility_label("Feed, filled")
                        .child(tabs_trigger().value("following").child("Following"))
                        .child(tabs_trigger().value("mine").child("Mine")),
                ),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, Size, button, tabs, tabs_list, tabs_trigger};

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    const RANGES: [&str; 4] = ["Day", "Week", "Month", "Year"];

    #[component]
    pub fn TabsSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, name)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    tabs().default_value("week").child(
                        tabs_list()
                            .size(size)
                            .accessibility_label(format!("Range, {name}"))
                            .children(RANGES.map(|range| {
                                tabs_trigger()
                                    .value(range.to_lowercase())
                                    .child(range)
                            })),
                    ),
                )
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Outline)
                        .child("Export"),
                )
        }))
    }
}

mod metric {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{TabsVariant, tabs, tabs_list, tabs_trigger};

    const QUEUES: [(&str, &str, &str); 3] = [
        ("pending", "Pending", "128"),
        ("today", "Resolved today", "56"),
        ("overdue", "Overdue", "3"),
    ];

    #[component]
    pub fn TabsMetric() -> impl IntoElement {
        let queue = signal(SharedString::from("pending"));
        let shown = move || {
            let queue = queue.get();
            QUEUES.iter().find(|q| queue == q.0).map_or("", |q| q.1)
        };
        view()
            .w_full()
            .max_w(px(560.0))
            .gap_3()
            .self_center()
            .child(
                tabs()
                    .value(move || Some(queue.get()))
                    .on_change(move |value: &SharedString| queue.set(value.clone()))
                    .child(
                        tabs_list()
                            .variant(TabsVariant::Metric)
                            .accessibility_label("Queues")
                            .children(QUEUES.map(|(value, label, count)| {
                                tabs_trigger()
                                    .value(value)
                                    .count(count)
                                    .child(label)
                            })),
                    ),
            )
            .child(
                text(move || format!("Showing: {}", shown()))
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod countSegmentedList {
    use nsh_core::prelude::*;
    use nsh_ui::{tabs, tabs_list, tabs_trigger};

    #[component]
    pub fn TabsCountSegmentedList() -> impl IntoElement {
        tabs().default_value("all").child(
            tabs_list()
                .accessibility_label("Tickets")
                .child(tabs_trigger().value("all").count("128").child("All"))
                .child(
                    tabs_trigger()
                        .value("review")
                        .count("12")
                        .child("In review"),
                )
                .child(
                    tabs_trigger()
                        .value("approved")
                        .count("98")
                        .child("Approved"),
                ),
        )
    }
}

mod projectTabs {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, IconName, TabsListOverflow, TabsVariant, badge, tabs,
        tabs_content, tabs_list, tabs_trigger,
    };

    #[component]
    pub fn TabsProjectTabs() -> impl IntoElement {
        tabs()
            .default_value("overview")
            .w_full()
            .gap_4()
            .child(
                tabs_list()
                    .variant(TabsVariant::Line)
                    .overflow(TabsListOverflow::Scroll)
                    .accessibility_label("Project")
                    .child(
                        tabs_trigger()
                            .value("overview")
                            .icon(IconName::LayoutDashboard)
                            .child("Overview"),
                    )
                    .child(
                        tabs_trigger()
                            .value("activity")
                            .icon(IconName::Activity)
                            .child("Activity"),
                    )
                    .child(
                        tabs_trigger()
                            .value("settings")
                            .icon(IconName::Settings)
                            .child("Settings"),
                    )
                    .child(
                        tabs_trigger()
                            .value("billing")
                            .disabled(true)
                            .child("Billing"),
                    ),
            )
            .child(
                tabs_content().value("overview").child(
                    view()
                        .gap_1()
                        .child(
                            text("99.98%")
                                .text_2xl()
                                .font_weight(FontWeight::SEMIBOLD)
                                .tabular_nums()
                                .text_color(move || theme().foreground),
                        )
                        .child(
                            text("Uptime over the last 30 days.")
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        ),
                ),
            )
            .child(
                tabs_content().value("activity").child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(
                            badge().variant(BadgeVariant::Secondary).child("Ready"),
                        )
                        .child(
                            text("Olivia deployed main 2 minutes ago.")
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        ),
                ),
            )
            .child(
                tabs_content().value("settings").child(
                    text("Domains, environment variables and build settings.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
            )
    }
}

mod files {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Size, TabsListOverflow, TabsVariant, button, tabs,
        tabs_close, tabs_content, tabs_list, tabs_trigger,
    };

    const FILES: [&str; 4] =
        ["Report.pdf", "Notes.md", "Budget.xlsx", "Roadmap.key"];

    #[component]
    pub fn TabsFiles() -> impl IntoElement {
        let open = signal(FILES.map(SharedString::from).to_vec());
        let tab = signal(Some(SharedString::from(FILES[0])));
        let close = move |name: &SharedString| {
            let mut rest = open.get();
            let Some(at) = rest.iter().position(|file| file == name) else {
                return;
            };
            rest.remove(at);
            if tab.get().as_ref() == Some(name) {
                tab.set(rest.get(at).or(rest.last()).cloned());
            }
            open.set(rest);
        };
        view()
            .gap_4()
            .child(
                tabs()
                    .value(tab)
                    .on_change(move |value: &SharedString| {
                        tab.set(Some(value.clone()))
                    })
                    .w_full()
                    .child(
                        tabs_list()
                            .variant(TabsVariant::Enclosed)
                            .overflow(TabsListOverflow::Scroll)
                            .accessibility_label("Open files")
                            .w_full()
                            .child(each(
                                open,
                                SharedString::clone,
                                move |name, _| {
                                    let name = name.get();
                                    tabs_trigger()
                                        .value(name.clone())
                                        .child(name.clone())
                                        .child(tabs_close().accessibility_label(
                                            format!("Close {name}"),
                                        ))
                                        .on_close(move || close(&name))
                                },
                            )),
                    )
                    .child(each(open, SharedString::clone, |name, _| {
                        let name = name.get();
                        tabs_content()
                            .value(name.clone())
                            .border_1()
                            .border_t(px(0.0))
                            .border_color(move || theme().border)
                            .p_4()
                            .child(
                                text(format!("The contents of {name}."))
                                    .text_sm()
                                    .text_color(move || theme().muted_foreground),
                            )
                    })),
            )
            .child(
                view().flex_row().justify_end().child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(Size::Sm)
                        .disabled(move || open.with(Vec::len) == FILES.len())
                        .on_press(move |_: &_| {
                            open.set(FILES.map(SharedString::from).to_vec());
                            tab.set(Some(FILES[0].into()));
                        })
                        .child("Reopen all"),
                ),
            )
    }
}

mod filter {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{tabs, tabs_list, tabs_trigger};

    const STATUSES: [&str; 3] = ["All", "Open", "Closed"];

    const ISSUES: [(&str, bool); 3] = [
        ("Crash on launch", true),
        ("Typo in settings", false),
        ("Slow search", true),
    ];

    #[component]
    pub fn TabsFilter() -> impl IntoElement {
        let status = signal(SharedString::from("all"));
        let shown = move || {
            let status = status.get();
            ISSUES
                .into_iter()
                .filter(|(_, open)| status == "all" || *open == (status == "open"))
                .map(|(title, _)| title)
                .collect::<Vec<_>>()
        };
        view()
            .gap_4()
            .child(
                tabs()
                    .value(move || Some(status.get()))
                    .on_change(move |value: &SharedString| {
                        status.set(value.clone())
                    })
                    .gap_3()
                    .child(
                        tabs_list()
                            .role(AccessibilityRole::Radiogroup)
                            .accessibility_label("Status")
                            .children(STATUSES.map(|status| {
                                tabs_trigger()
                                    .value(status.to_lowercase())
                                    .child(status)
                            })),
                    ),
            )
            .child(view().gap_1().child(each(
                shown,
                |title| *title,
                |title, _| {
                    text(title.get())
                        .text_sm()
                        .text_color(move || theme().foreground)
                },
            )))
    }
}

mod scrolling {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{TabsListOverflow, TabsVariant, tabs, tabs_list, tabs_trigger};

    const SECTIONS: [&str; 8] = [
        "Overview",
        "Analytics",
        "Reports",
        "Notifications",
        "Settings",
        "Billing",
        "Members",
        "Integrations",
    ];

    #[component]
    pub fn TabsScrolling() -> impl IntoElement {
        let tab = signal(SharedString::from("overview"));
        view()
            .gap_4()
            .child(
                view().w_full().max_w(px(448.0)).child(
                    tabs()
                        .value(move || Some(tab.get()))
                        .on_change(move |value: &SharedString| {
                            tab.set(value.clone())
                        })
                        .child(
                            tabs_list()
                                .overflow(TabsListOverflow::Scroll)
                                .variant(TabsVariant::Outline)
                                .accessibility_label("Sections, scrolling")
                                .children(SECTIONS.map(|section| {
                                    tabs_trigger()
                                        .value(section.to_lowercase())
                                        .child(section)
                                })),
                        ),
                ),
            )
            .child(
                text(move || format!("Selected: {}", tab.get()))
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod overflow {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{TabsListOverflow, TabsVariant, tabs, tabs_list, tabs_trigger};

    const VARIANTS: [(TabsVariant, &str); 2] = [
        (TabsVariant::Line, "line"),
        (TabsVariant::Outline, "outline"),
    ];

    const SECTIONS: [&str; 8] = [
        "Overview",
        "Analytics",
        "Reports",
        "Notifications",
        "Settings",
        "Billing",
        "Members",
        "Integrations",
    ];

    #[component]
    pub fn TabsOverflow() -> impl IntoElement {
        let tab = signal(SharedString::from("overview"));
        view()
            .gap_4()
            .child(
                view()
                    .w_full()
                    .max_w(px(448.0))
                    .gap_4()
                    .children(VARIANTS.map(|(variant, name)| {
                        tabs()
                            .value(move || Some(tab.get()))
                            .on_change(move |value: &SharedString| {
                                tab.set(value.clone())
                            })
                            .child(
                                tabs_list()
                                    .overflow(TabsListOverflow::Menu)
                                    .variant(variant)
                                    .accessibility_label(format!(
                                        "Sections, {name}"
                                    ))
                                    .children(SECTIONS.map(|section| {
                                        tabs_trigger()
                                            .value(section.to_lowercase())
                                            .text_value(section)
                                            .child(section)
                                    })),
                            )
                    })),
            )
            .child(
                text(move || format!("Selected: {}", tab.get()))
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod settings {
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{
        TabsVariant, switch, tabs, tabs_content, tabs_list, tabs_trigger,
    };

    fn setting(label: &'static str, on: bool) -> impl IntoElement {
        let on = signal(on);
        view().h_8().justify_center().child(
            switch()
                .checked(on)
                .on_change(move |checked: &bool| on.set(*checked))
                .child(label),
        )
    }

    #[component]
    pub fn TabsSettings() -> impl IntoElement {
        tabs()
            .default_value("general")
            .orientation(Axis::Vertical)
            .gap_6()
            .child(
                tabs_list()
                    .variant(TabsVariant::Line)
                    .accessibility_label("Settings sections")
                    .child(tabs_trigger().value("general").child("General"))
                    .child(
                        tabs_trigger()
                            .value("notifications")
                            .child("Notifications"),
                    )
                    .child(tabs_trigger().value("security").child("Security")),
            )
            .child(
                tabs_content()
                    .value("general")
                    .flex_1()
                    .child(setting("Compact sidebar", false)),
            )
            .child(
                tabs_content()
                    .value("notifications")
                    .flex_1()
                    .child(setting("Email me about mentions", true)),
            )
            .child(
                tabs_content()
                    .value("security")
                    .flex_1()
                    .child(setting("Two-factor authentication", true)),
            )
    }
}

mod wizard {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Size, TabsVariant, button, tabs, tabs_content, tabs_list,
        tabs_trigger,
    };

    struct Step {
        value: &'static str,
        title: &'static str,
        body: &'static str,
    }

    const STEPS: [Step; 3] = [
        Step {
            value: "details",
            title: "Details",
            body: "Name the project and pick its region.",
        },
        Step {
            value: "team",
            title: "Team",
            body: "Invite the people who deploy it.",
        },
        Step {
            value: "deploy",
            title: "Deploy",
            body: "Connect a repository and ship the first build.",
        },
    ];

    #[component]
    pub fn TabsWizard() -> impl IntoElement {
        let step = signal(0);
        view()
            .gap_4()
            .child(
                tabs()
                    .value(move || Some(STEPS[step.get()].value.into()))
                    .on_change(move |value: &SharedString| {
                        if let Some(at) =
                            STEPS.iter().position(|s| *value == s.value)
                        {
                            step.set(at);
                        }
                    })
                    .gap_4()
                    .child(
                        tabs_list()
                            .variant(TabsVariant::Line)
                            .accessibility_label("Steps")
                            .children(STEPS.iter().enumerate().map(|(i, s)| {
                                tabs_trigger().value(s.value).child(format!(
                                    "{}. {}",
                                    i + 1,
                                    s.title
                                ))
                            })),
                    )
                    .children(STEPS.iter().map(|s| {
                        tabs_content().value(s.value).child(
                            text(s.body)
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        )
                    })),
            )
            .child(
                view()
                    .flex_row()
                    .justify_end()
                    .gap_2()
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .size(Size::Sm)
                            .disabled(move || step.get() == 0)
                            .on_press(move |_: &_| step.set(step.get() - 1))
                            .child("Back"),
                    )
                    .child(
                        button()
                            .size(Size::Sm)
                            .disabled(move || step.get() == STEPS.len() - 1)
                            .on_press(move |_: &_| step.set(step.get() + 1))
                            .child("Next"),
                    ),
            )
    }
}
