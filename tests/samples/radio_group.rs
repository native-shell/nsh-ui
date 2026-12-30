//! The Radio Group page's examples.

samples! {
    overview: RadioGroupOverview,
    states: RadioGroupStates,
    destructive: RadioGroupDestructive,
    muted: RadioGroupMuted,
    circle: RadioGroupCircle,
    check: RadioGroupCheck,
    sort: RadioGroupSort,
    tier: RadioGroupTier,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldOrientation, field, field_content, field_description, field_label,
        radio_group, radio_group_item,
    };

    struct Shipping {
        value: &'static str,
        label: &'static str,
        note: &'static str,
        disabled: bool,
    }

    const SHIPPING: [Shipping; 4] = [
        Shipping {
            value: "standard",
            label: "Standard",
            note: "4 to 6 business days · Free",
            disabled: false,
        },
        Shipping {
            value: "express",
            label: "Express",
            note: "2 to 3 business days · $9",
            disabled: false,
        },
        Shipping {
            value: "overnight",
            label: "Overnight",
            note: "Next business day · $24",
            disabled: false,
        },
        Shipping {
            value: "pickup",
            label: "Pick up in store",
            note: "No store near this address",
            disabled: true,
        },
    ];

    #[component]
    pub fn RadioGroupOverview() -> impl IntoElement {
        let choice = signal(SharedString::from("express"));
        view()
            .w_full()
            .max_w(px(380.0))
            .gap_4()
            .child(
                view()
                    .gap_1()
                    .child(
                        text("Delivery")
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text("Arrives at 221B Baker Street.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                radio_group()
                    .accessibility_label("Delivery")
                    .value(move || choice.get())
                    .on_change(move |value: &SharedString| {
                        choice.set(value.clone())
                    })
                    .gap_4()
                    .children(SHIPPING.map(|s| {
                        field()
                            .orientation(FieldOrientation::Horizontal)
                            .disabled(s.disabled)
                            .child(
                                radio_group_item()
                                    .value(s.value)
                                    .accessibility_label(s.label),
                            )
                            .child(
                                field_content()
                                    .child(field_label().child(s.label))
                                    .child(field_description().child(s.note)),
                            )
                    })),
            )
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{RadioGroupElement, radio_group, radio_group_item};

    fn plans(
        label: &'static str,
        value: Option<&'static str>,
    ) -> RadioGroupElement {
        radio_group()
            .accessibility_label(label)
            .value(value.map(SharedString::from))
            .child(radio_group_item().value("monthly").child("Monthly"))
            .child(radio_group_item().value("yearly").child("Yearly"))
            .child(
                radio_group_item()
                    .value("lifetime")
                    .disabled(true)
                    .child("Lifetime"),
            )
    }

    #[component]
    pub fn RadioGroupStates() -> impl IntoElement {
        let states = [
            ("At rest", plans("At rest", Some("monthly"))),
            ("Nothing checked", plans("Nothing checked", None)),
            ("Invalid", plans("Invalid", None).invalid(true)),
            ("Disabled", plans("Disabled", Some("yearly")).disabled(true)),
        ];
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_x_10()
            .gap_y_6()
            .children(states.map(|(label, group)| {
                view()
                    .flex_1()
                    .min_w_36()
                    .gap_3()
                    .child(
                        text(label)
                            .text_xs()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(group)
            }))
    }
}

mod destructive {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{radio_group, radio_group_item};

    #[component]
    pub fn RadioGroupDestructive() -> impl IntoElement {
        radio_group()
            .accessibility_label("Parts")
            .value("a")
            .flex_row()
            .gap_6()
            .child(
                radio_group_item()
                    .value("a")
                    .indicator_style(|s| {
                        s.border_color(move || theme().destructive)
                    })
                    .dot_style(|s| s.bg(move || theme().destructive))
                    .child("Delete"),
            )
            .child(radio_group_item().value("b").child("Keep"))
    }
}

mod muted {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{radio_group, radio_group_item};

    #[component]
    pub fn RadioGroupMuted() -> impl IntoElement {
        radio_group()
            .accessibility_label("Muted")
            .value("a")
            .flex_row()
            .gap_6()
            .children([("a", "Quiet"), ("b", "Calm")].map(|(value, label)| {
                radio_group_item()
                    .value(value)
                    .label_style(|s| {
                        s.font_weight(FontWeight::NORMAL)
                            .text_color(move || theme().muted_foreground)
                    })
                    .child(label)
            }))
    }
}

mod circle {
    use nsh_core::prelude::*;
    use nsh_ui::{radio_group, radio_group_item};

    const LANGUAGES: [(&str, &str); 3] =
        [("en", "English"), ("fr", "French"), ("de", "German")];

    #[component]
    pub fn RadioGroupCircle() -> impl IntoElement {
        radio_group()
            .accessibility_label("Language")
            .value("en")
            .w_56()
            .gap_0()
            .children(LANGUAGES.map(|(value, label)| {
                radio_group_item()
                    .value(value)
                    .w_full()
                    .py_3()
                    .label_style(|s| s.flex_1().font_weight(FontWeight::NORMAL))
                    .child(label)
            }))
    }
}

mod check {
    use nsh_core::prelude::*;
    use nsh_ui::{ScopeTokens, radio_group, radio_group_item, theme_scope};

    const LANGUAGES: [(&str, &str); 3] =
        [("en", "English"), ("fr", "French"), ("de", "German")];

    #[component]
    pub fn RadioGroupCheck() -> impl IntoElement {
        theme_scope()
            .tokens(ScopeTokens::new().set("radio-group-item-indicator", 1))
            .child(
                radio_group()
                    .accessibility_label("Language")
                    .value("en")
                    .w_56()
                    .gap_0()
                    .children(LANGUAGES.map(|(value, label)| {
                        radio_group_item()
                            .value(value)
                            .w_full()
                            .flex_row_reverse()
                            .justify_between()
                            .py_3()
                            .label_style(|s| {
                                s.flex_1().font_weight(FontWeight::NORMAL)
                            })
                            .child(label)
                    })),
            )
    }
}

mod sort {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, radio_group, radio_group_item};

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    const SORTS: [(&str, &str); 3] =
        [("name", "Name"), ("date", "Date"), ("size", "Size")];

    #[component]
    pub fn RadioGroupSort() -> impl IntoElement {
        let sort = signal(SharedString::from("date"));
        view().gap_4().children(SIZES.map(|(size, name)| {
            view().flex_row().flex_wrap().items_center().gap_3().child(
                radio_group()
                    .size(size)
                    .flex_row()
                    .gap_6()
                    .accessibility_label(format!("Sort by, {name}"))
                    .value(move || sort.get())
                    .on_change(move |value: &SharedString| sort.set(value.clone()))
                    .children(SORTS.map(|(value, label)| {
                        radio_group_item().value(value).child(label)
                    })),
            )
        }))
    }
}

mod tier {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{badge, radio_group, radio_group_item};

    struct Tier {
        value: &'static str,
        label: &'static str,
        price: &'static str,
        note: &'static str,
        badge: Option<&'static str>,
    }

    const TIERS: [Tier; 3] = [
        Tier {
            value: "starter",
            label: "Starter",
            price: "$0",
            note: "1 project, community support",
            badge: None,
        },
        Tier {
            value: "pro",
            label: "Pro",
            price: "$20",
            note: "Unlimited projects, email support",
            badge: Some("Popular"),
        },
        Tier {
            value: "scale",
            label: "Scale",
            price: "$90",
            note: "SSO, audit logs, an uptime promise",
            badge: None,
        },
    ];

    #[component]
    pub fn RadioGroupTier() -> impl IntoElement {
        let tier = signal(SharedString::from("pro"));
        radio_group()
            .accessibility_label("Plan")
            .value(move || tier.get())
            .on_change(move |value: &SharedString| tier.set(value.clone()))
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_3()
            .children(TIERS.map(|t| {
                radio_group_item()
                    .value(t.value)
                    .flex_1()
                    .min_w_44()
                    .items_start()
                    .rounded_lg()
                    .border_1()
                    .p_4()
                    .border_color(move || theme().border)
                    .style_when(
                        move || tier.get() == t.value,
                        |s| {
                            s.border_color(move || theme().primary)
                                .bg(move || theme().accent.opacity(0.4))
                        },
                    )
                    .child(
                        view()
                            .flex_1()
                            .gap_1p5()
                            .child(
                                view()
                                    .h_5()
                                    .flex_row()
                                    .items_center()
                                    .gap_2()
                                    .child(text(t.label))
                                    .child(
                                        t.badge.map(|label| badge().child(label)),
                                    ),
                            )
                            .child(
                                text(t.price)
                                    .text_2xl()
                                    .font_weight(FontWeight::SEMIBOLD)
                                    .tabular_nums(),
                            )
                            .child(
                                text(t.note)
                                    .text_xs()
                                    .font_weight(FontWeight::NORMAL)
                                    .text_color(move || theme().muted_foreground),
                            ),
                    )
            }))
    }
}
