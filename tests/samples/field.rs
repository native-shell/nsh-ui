//! The Field page's examples.

samples! {
    overview: FieldOverview,
    horizontal: FieldHorizontal,
    invalid: FieldInvalid,
    errors: FieldErrors,
    choices: FieldChoices,
    choicesSeveral: FieldChoicesSeveral,
    disabled: FieldDisabled,
    responsive: FieldResponsive,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, FieldErrors, FieldOrientation, SelectItem, button, checkbox,
        field, field_description, field_error, field_group, field_label,
        field_legend, field_separator, field_set, input, select, textarea,
    };

    fn months() -> Vec<SelectItem> {
        (1..=12)
            .map(|m| format!("{m:02}"))
            .map(|m| SelectItem::new(m.clone(), m))
            .collect()
    }

    fn years() -> Vec<SelectItem> {
        (2026..2034)
            .map(|y| y.to_string())
            .map(|y| SelectItem::new(y.clone(), y))
            .collect()
    }

    #[component]
    pub fn FieldOverview() -> impl IntoElement {
        let name = signal(SharedString::default());
        let number = signal(SharedString::default());
        let same = signal(true);
        let tried = signal(false);
        let name_error = move || {
            let missing = name.with(|n| n.trim().is_empty());
            (tried.get() && missing).then_some("Enter the name on the card.")
        };
        let number_error = move || {
            let digits =
                number.with(|n| n.chars().filter(|c| !c.is_whitespace()).count());
            (tried.get() && digits != 16)
                .then_some("Enter the 16 digits of the card number.")
        };
        let payment = field_set()
            .accessibility_label("Payment method")
            .child(field_legend().child("Payment method"))
            .child(
                field_description()
                    .child("All transactions are secure and encrypted."),
            )
            .child(
                field_group()
                    .child(
                        field()
                            .invalid(move || name_error().is_some())
                            .child(field_label().child("Name on card"))
                            .child(
                                input()
                                    .value(move || name.get())
                                    .on_change(move |value: &String| {
                                        name.set(value.clone().into())
                                    })
                                    .placeholder("Ada Lovelace")
                                    .accessibility_label("Name on card"),
                            )
                            .child(field_error().errors(move || {
                                FieldErrors::from_iter(name_error())
                            })),
                    )
                    .child(
                        field()
                            .invalid(move || number_error().is_some())
                            .child(field_label().child("Card number"))
                            .child(
                                input()
                                    .value(move || number.get())
                                    .on_change(move |value: &String| {
                                        number.set(value.clone().into())
                                    })
                                    .placeholder("1234 5678 9012 3456")
                                    .accessibility_label("Card number"),
                            )
                            .child(
                                field_description()
                                    .child("Enter your 16-digit card number."),
                            )
                            .child(field_error().errors(move || {
                                FieldErrors::from_iter(number_error())
                            })),
                    )
                    .child(
                        view()
                            .flex_row()
                            .flex_wrap()
                            .gap_4()
                            .child(
                                field()
                                    .min_w_24()
                                    .flex_1()
                                    .child(field_label().child("Month"))
                                    .child(
                                        select()
                                            .w_full()
                                            .items(months())
                                            .placeholder("MM")
                                            .accessibility_label("Expiry month"),
                                    ),
                            )
                            .child(
                                field()
                                    .min_w_24()
                                    .flex_1()
                                    .child(field_label().child("Year"))
                                    .child(
                                        select()
                                            .w_full()
                                            .items(years())
                                            .placeholder("YYYY")
                                            .accessibility_label("Expiry year"),
                                    ),
                            )
                            .child(
                                field()
                                    .min_w_24()
                                    .flex_1()
                                    .child(field_label().child("CVV"))
                                    .child(
                                        input()
                                            .placeholder("123")
                                            .accessibility_label("CVV"),
                                    ),
                            ),
                    ),
            );
        let billing =
            field_set()
                .accessibility_label("Billing address")
                .child(field_legend().child("Billing address"))
                .child(field_description().child(
                    "The billing address associated with your payment method.",
                ))
                .child(
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .child(
                            checkbox()
                                .checked(same)
                                .on_change(move |checked: &bool| same.set(*checked))
                                .accessibility_label("Same as shipping address"),
                        )
                        .child(field_label().child("Same as shipping address")),
                );
        view()
            .w_full()
            .max_w(px(420.0))
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().card)
            .p_6()
            .child(
                field_group()
                    .child(payment)
                    .child(field_separator())
                    .child(billing)
                    .child(
                        field().child(field_label().child("Comments")).child(
                            textarea()
                                .placeholder("Add any additional comments")
                                .accessibility_label("Comments"),
                        ),
                    )
                    .child(
                        field()
                            .orientation(FieldOrientation::Horizontal)
                            .child(
                                button()
                                    .on_press(move |_: &_| tried.set(true))
                                    .child("Submit"),
                            )
                            .child(
                                button()
                                    .variant(ButtonVariant::Outline)
                                    .on_press(move |_: &_| {
                                        tried.set(false);
                                        name.set(SharedString::default());
                                        number.set(SharedString::default());
                                    })
                                    .child("Cancel"),
                            ),
                    ),
            )
    }
}

mod horizontal {
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldOrientation, SliderValue, checkbox, field, field_content,
        field_description, field_group, field_label, slider, switch,
    };

    #[component]
    pub fn FieldHorizontal() -> impl IntoElement {
        let share = signal(true);
        let updates = signal(false);
        let volume = signal(SliderValue::Single(60.0));
        view().w_full().max_w(px(480.0)).child(
            field_group()
                .child(
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .child(
                            field_content()
                                .child(field_label().child("Share across devices"))
                                .child(field_description().child(
                                    "Focus is shared across devices, and turns off \
                                     when you leave the app.",
                                )),
                        )
                        .child(
                            switch()
                                .checked(share)
                                .on_change(move |checked: &bool| {
                                    share.set(*checked)
                                })
                                .accessibility_label("Share across devices"),
                        ),
                )
                .child(
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .child(
                            checkbox()
                                .checked(updates)
                                .on_change(move |checked: &bool| {
                                    updates.set(*checked)
                                })
                                .accessibility_label("Email me about updates"),
                        )
                        .child(
                            field_content()
                                .child(
                                    field_label().child("Email me about updates"),
                                )
                                .child(field_description().child(
                                    "A short note when something you follow \
                                     changes. No more than one a day.",
                                )),
                        ),
                )
                .child(
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .child(
                            field_content()
                                .child(field_label().child("Alert volume"))
                                .child(
                                    field_description()
                                        .child("How loud a new message plays."),
                                ),
                        )
                        .child(
                            slider()
                                .value(move || volume.get())
                                .on_change(move |value: &SliderValue| {
                                    volume.set(*value)
                                })
                                .accessibility_label("Alert volume"),
                        ),
                ),
        )
    }
}

mod invalid {
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldErrors, field, field_description, field_error, field_label, input,
    };

    /// Whether `text` reads as `name@host.tld`.
    fn is_email(text: &str) -> bool {
        !text.contains(char::is_whitespace)
            && text.split_once('@').is_some_and(|(name, domain)| {
                !name.is_empty()
                    && !domain.contains('@')
                    && domain.split_once('.').is_some_and(|(host, tld)| {
                        !host.is_empty() && !tld.is_empty()
                    })
            })
    }

    #[component]
    pub fn FieldInvalid() -> impl IntoElement {
        let email = signal(SharedString::from("ada@"));
        let error = move || {
            let valid = email.with(|email| is_email(email));
            (!valid).then_some("Enter an email address like name@example.com.")
        };
        view().w_full().max_w(px(320.0)).child(
            field()
                .invalid(move || error().is_some())
                .child(field_label().child("Email"))
                .child(
                    input()
                        .value(move || email.get())
                        .on_change(move |value: &String| {
                            email.set(value.clone().into())
                        })
                        .accessibility_label("Email"),
                )
                .child(field_description().child("Where receipts are sent."))
                .child(
                    field_error().errors(move || FieldErrors::from_iter(error())),
                ),
        )
    }
}

mod errors {
    use nsh_core::prelude::*;
    use nsh_ui::{field, field_description, field_error, field_label, input};

    /// What `password` still lacks.
    fn issues(password: &str) -> Vec<&'static str> {
        let rules = [
            (password.len() >= 8, "At least 8 characters."),
            (
                password.contains(|c: char| c.is_ascii_digit()),
                "At least one digit.",
            ),
            (
                password.contains(|c: char| c.is_ascii_uppercase()),
                "At least one capital letter.",
            ),
        ];
        rules
            .into_iter()
            .filter(|(met, _)| !met)
            .map(|(_, message)| message)
            .collect()
    }

    #[component]
    pub fn FieldErrors() -> impl IntoElement {
        let password = signal(SharedString::from("secret"));
        let issues = computed(move || password.with(|p| issues(p)));
        let strong = move || issues.with(Vec::is_empty);
        view().w_full().max_w(px(320.0)).child(
            field()
                .invalid(move || !strong())
                .child(field_label().child("Password"))
                .child(
                    input()
                        .value(move || password.get())
                        .on_change(move |value: &String| {
                            password.set(value.clone().into())
                        })
                        .accessibility_label("Password"),
                )
                .child(
                    field_error().errors(move || {
                        nsh_ui::FieldErrors::from_iter(issues.get())
                    }),
                )
                .child(when(strong, || {
                    field_description().child("Strong enough.")
                })),
        )
    }
}

mod choices {
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldLegendVariant, FieldOrientation, field, field_content,
        field_description, field_label, field_legend, field_set, field_title,
        radio_group, radio_group_item,
    };

    const PLANS: [(&str, &str, &str); 2] = [
        (
            "kubernetes",
            "Kubernetes",
            "Run GPU workloads on a K8s cluster.",
        ),
        (
            "vm",
            "Virtual machine",
            "Access a VM configured cluster to run workloads.",
        ),
    ];

    #[component]
    pub fn FieldChoices() -> impl IntoElement {
        let plan = signal(SharedString::from("kubernetes"));
        view().w_full().max_w(px(380.0)).child(
            field_set()
                .accessibility_label("Compute environment")
                .child(
                    field_legend()
                        .variant(FieldLegendVariant::Label)
                        .child("Compute environment"),
                )
                .child(
                    field_description()
                        .child("Select the compute environment for your cluster."),
                )
                .child(
                    radio_group()
                        .value(move || plan.get())
                        .on_change(move |value: &SharedString| {
                            plan.set(value.clone())
                        })
                        .accessibility_label("Compute environment")
                        .gap_3()
                        .children(PLANS.map(|(value, title, description)| {
                            field_label().child(
                                field()
                                    .orientation(FieldOrientation::Horizontal)
                                    .child(
                                        field_content()
                                            .child(field_title().child(title))
                                            .child(
                                                field_description()
                                                    .child(description),
                                            ),
                                    )
                                    .child(
                                        radio_group_item()
                                            .value(value)
                                            .accessibility_label(title),
                                    ),
                            )
                        })),
                ),
        )
    }
}

mod choicesSeveral {
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldOrientation, checkbox, field, field_content, field_description,
        field_label, field_title, switch,
    };

    #[component]
    pub fn FieldChoicesSeveral() -> impl IntoElement {
        let backup = signal(true);
        let alerts = signal(false);
        view()
            .w_full()
            .max_w(px(380.0))
            .gap_3()
            .child(
                field_label().child(
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .child(
                            checkbox()
                                .checked(backup)
                                .on_change(move |checked: &bool| {
                                    backup.set(*checked)
                                })
                                .accessibility_label("Daily backups"),
                        )
                        .child(
                            field_content()
                                .child(field_title().child("Daily backups"))
                                .child(field_description().child(
                                    "Kept for 30 days, restored in one click.",
                                )),
                        ),
                ),
            )
            .child(
                field_label().child(
                    field()
                        .orientation(FieldOrientation::Horizontal)
                        .child(
                            field_content()
                                .child(field_title().child("Usage alerts"))
                                .child(field_description().child(
                                    "A notice when a cluster passes 80% of its \
                                     budget.",
                                )),
                        )
                        .child(
                            switch()
                                .checked(alerts)
                                .on_change(move |checked: &bool| {
                                    alerts.set(*checked)
                                })
                                .accessibility_label("Usage alerts"),
                        ),
                ),
            )
    }
}

mod disabled {
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldOrientation, field, field_content, field_description, field_group,
        field_label, field_legend, field_set, input, switch,
    };

    #[component]
    pub fn FieldDisabled() -> impl IntoElement {
        view().w_full().max_w(px(420.0)).child(
            field_set()
                .disabled(true)
                .accessibility_label("Organization")
                .child(field_legend().child("Organization"))
                .child(field_description().child("Only an owner can change these."))
                .child(
                    field_group()
                        .child(
                            field()
                                .child(field_label().child("Display name"))
                                .child(
                                    input()
                                        .value("Acme Inc.")
                                        .accessibility_label("Display name"),
                                ),
                        )
                        .child(
                            field()
                                .orientation(FieldOrientation::Horizontal)
                                .child(
                                    field_content()
                                        .child(
                                            field_label().child(
                                                "Require two-factor sign-in",
                                            ),
                                        )
                                        .child(field_description().child(
                                            "Every member signs in with a second \
                                             factor.",
                                        )),
                                )
                                .child(switch().checked(true).accessibility_label(
                                    "Require two-factor sign-in",
                                )),
                        ),
                ),
        )
    }
}

mod responsive {
    use nsh_core::prelude::*;
    use nsh_ui::{
        FieldOrientation, Size, ToggleVariant, field, field_content,
        field_description, field_group, field_label, input, textarea, toggle_group,
        toggle_group_item,
    };

    #[component]
    pub fn FieldResponsive() -> impl IntoElement {
        let width = signal(SharedString::from("wide"));
        let max_width =
            move || px(if width.get() == "wide" { 560.0 } else { 320.0 });
        view()
            .gap_6()
            .child(
                toggle_group()
                    .variant(ToggleVariant::Outline)
                    .size(Size::Sm)
                    .self_center()
                    .value(move || vec![width.get()])
                    .on_change(move |value: &Vec<SharedString>| {
                        if let Some(chosen) = value.first() {
                            width.set(chosen.clone());
                        }
                    })
                    .accessibility_label("Group width")
                    .child(toggle_group_item().value("narrow").child("320 wide"))
                    .child(toggle_group_item().value("wide").child("560 wide")),
            )
            .child(
                view().w_full().self_center().max_w(max_width).child(
                    field_group()
                        .child(
                            field()
                                .orientation(FieldOrientation::Responsive)
                                .child(
                                    field_content()
                                        .child(field_label().child("Name"))
                                        .child(field_description().child(
                                            "Provide your full name for \
                                             identification.",
                                        )),
                                )
                                .child(
                                    input()
                                        .placeholder("Ada Lovelace")
                                        .accessibility_label("Name"),
                                ),
                        )
                        .child(
                            field()
                                .orientation(FieldOrientation::Responsive)
                                .child(
                                    field_content()
                                        .child(field_label().child("Message"))
                                        .child(field_description().child(
                                            "You can write your message here. Keep \
                                             it short.",
                                        )),
                                )
                                .child(
                                    textarea()
                                        .placeholder("Hello, world!")
                                        .accessibility_label("Message"),
                                ),
                        ),
                ),
            )
    }
}
