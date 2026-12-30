//! The Accordion page's examples.

samples! {
    overview: AccordionOverview,
    single: AccordionSingle,
    multiple: AccordionMultiple,
    disabledItem: AccordionDisabledItem,
    disabled: AccordionDisabled,
    richContent: AccordionRichContent,
    cards: AccordionCards,
    tokens: AccordionTokens,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

    struct Question {
        value: &'static str,
        title: &'static str,
        answer: &'static str,
    }

    const FAQ: [Question; 3] = [
        Question {
            value: "shipping",
            title: "What are your shipping options?",
            answer: "Standard delivery takes 5–7 business days, express 2–3. \
                     Orders over $50 ship free.",
        },
        Question {
            value: "returns",
            title: "What is your return policy?",
            answer: "Return any item within 30 days in its original packaging for \
                     a full refund.",
        },
        Question {
            value: "support",
            title: "How do I reach support?",
            answer: "Write to us from the Help menu; we answer within one business \
                     day.",
        },
    ];

    #[component]
    pub fn AccordionOverview() -> impl IntoElement {
        let open = signal(vec![SharedString::from("shipping")]);
        view().w_full().max_w(px(480.0)).child(
            accordion()
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .children(FAQ.map(|q| {
                    accordion_item()
                        .value(q.value)
                        .child(accordion_trigger().child(q.title))
                        .child(
                            accordion_panel().child(
                                text(q.answer)
                                    .text_color(move || theme().muted_foreground),
                            ),
                        )
                })),
        )
    }
}

mod single {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

    struct Question {
        value: &'static str,
        title: &'static str,
        answer: &'static str,
    }

    const FAQ: [Question; 3] = [
        Question {
            value: "shipping",
            title: "What are your shipping options?",
            answer: "Standard delivery takes 5–7 business days, express 2–3. \
                     Orders over $50 ship free.",
        },
        Question {
            value: "returns",
            title: "What is your return policy?",
            answer: "Return any item within 30 days in its original packaging for \
                     a full refund.",
        },
        Question {
            value: "support",
            title: "How do I reach support?",
            answer: "Write to us from the Help menu; we answer within one business \
                     day.",
        },
    ];

    #[component]
    pub fn AccordionSingle() -> impl IntoElement {
        let open = signal(vec![SharedString::from("returns")]);
        view().w(px(320.0)).child(
            accordion()
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .children(FAQ.map(|q| {
                    accordion_item()
                        .value(q.value)
                        .child(accordion_trigger().child(q.title))
                        .child(
                            accordion_panel().child(
                                text(q.answer)
                                    .text_color(move || theme().muted_foreground),
                            ),
                        )
                })),
        )
    }
}

mod multiple {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

    struct Filter {
        value: &'static str,
        title: &'static str,
        options: &'static [&'static str],
    }

    const FILTERS: [Filter; 3] = [
        Filter {
            value: "price",
            title: "Price",
            options: &["Under $25", "$25 to $50", "Over $50"],
        },
        Filter {
            value: "brand",
            title: "Brand",
            options: &["Acme", "Globex", "Initech"],
        },
        Filter {
            value: "rating",
            title: "Rating",
            options: &["4 stars and up", "3 stars and up"],
        },
    ];

    #[component]
    pub fn AccordionMultiple() -> impl IntoElement {
        let open = signal(vec![SharedString::from("price"), "brand".into()]);
        view().w(px(320.0)).child(
            accordion()
                .multiple(true)
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .children(FILTERS.map(|f| {
                    accordion_item()
                        .value(f.value)
                        .child(accordion_trigger().child(f.title))
                        .child(accordion_panel().style(|s| s.gap_2()).children(
                            f.options.iter().map(|option| {
                                text(*option)
                                    .text_color(move || theme().muted_foreground)
                            }),
                        ))
                })),
        )
    }
}

mod disabledItem {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

    struct Question {
        value: &'static str,
        title: &'static str,
        answer: &'static str,
    }

    const FAQ: [Question; 3] = [
        Question {
            value: "shipping",
            title: "What are your shipping options?",
            answer: "Standard delivery takes 5–7 business days, express 2–3. \
                     Orders over $50 ship free.",
        },
        Question {
            value: "returns",
            title: "What is your return policy?",
            answer: "Return any item within 30 days in its original packaging for \
                     a full refund.",
        },
        Question {
            value: "support",
            title: "How do I reach support?",
            answer: "Write to us from the Help menu; we answer within one business \
                     day.",
        },
    ];

    #[component]
    pub fn AccordionDisabledItem() -> impl IntoElement {
        let open = signal(Vec::<SharedString>::new());
        view().w(px(320.0)).child(
            accordion()
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .children(FAQ.map(|q| {
                    accordion_item()
                        .value(q.value)
                        .disabled(q.value == "support")
                        .child(accordion_trigger().child(q.title))
                        .child(
                            accordion_panel().child(
                                text(q.answer)
                                    .text_color(move || theme().muted_foreground),
                            ),
                        )
                })),
        )
    }
}

mod disabled {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

    struct Question {
        value: &'static str,
        title: &'static str,
        answer: &'static str,
    }

    const FAQ: [Question; 3] = [
        Question {
            value: "shipping",
            title: "What are your shipping options?",
            answer: "Standard delivery takes 5–7 business days, express 2–3. \
                     Orders over $50 ship free.",
        },
        Question {
            value: "returns",
            title: "What is your return policy?",
            answer: "Return any item within 30 days in its original packaging for \
                     a full refund.",
        },
        Question {
            value: "support",
            title: "How do I reach support?",
            answer: "Write to us from the Help menu; we answer within one business \
                     day.",
        },
    ];

    #[component]
    pub fn AccordionDisabled() -> impl IntoElement {
        let open = signal(vec![SharedString::from("shipping")]);
        view().w(px(320.0)).child(
            accordion()
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .disabled(true)
                .children(FAQ.map(|q| {
                    accordion_item()
                        .value(q.value)
                        .child(accordion_trigger().child(q.title))
                        .child(
                            accordion_panel().child(
                                text(q.answer)
                                    .text_color(move || theme().muted_foreground),
                            ),
                        )
                })),
        )
    }
}

mod richContent {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, ButtonVariant, Size, accordion, accordion_item,
        accordion_panel, accordion_trigger, badge, button, switch,
    };

    fn setting(
        title: &'static str,
        description: &'static str,
        on: Signal<bool>,
    ) -> impl IntoElement {
        view()
            .flex_row()
            .items_center()
            .justify_between()
            .gap_4()
            .child(
                view()
                    .flex_1()
                    .gap_0p5()
                    .child(text(title).font_weight(FontWeight::MEDIUM))
                    .child(
                        text(description)
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                switch()
                    .checked(on)
                    .on_change(move |checked: &bool| on.set(*checked))
                    .accessibility_label(title),
            )
    }

    #[component]
    pub fn AccordionRichContent() -> impl IntoElement {
        let open = signal(vec![SharedString::from("notifications")]);
        let email = signal(true);
        let push = signal(false);
        view().w_full().max_w(px(480.0)).child(
            accordion()
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .child(
                    accordion_item()
                        .value("notifications")
                        .child(accordion_trigger().child("Notifications"))
                        .child(
                            accordion_panel()
                                .style(|s| s.gap_4())
                                .child(setting(
                                    "Email",
                                    "A summary of the day's activity.",
                                    email,
                                ))
                                .child(setting(
                                    "Push",
                                    "Mentions and replies, as they come.",
                                    push,
                                )),
                        ),
                )
                .child(
                    accordion_item()
                        .value("billing")
                        .child(accordion_trigger().child("Billing").child(
                            badge().variant(BadgeVariant::Secondary).child("Pro"),
                        ))
                        .child(
                            accordion_panel()
                                .style(|s| s.items_start().gap_3())
                                .child(
                                    text(
                                        "Your plan renews on 1 January. Change it \
                                         or the card it is paid with at any time.",
                                    )
                                    .text_color(move || theme().muted_foreground),
                                )
                                .child(
                                    button()
                                        .size(Size::Sm)
                                        .variant(ButtonVariant::Outline)
                                        .child("Manage plan"),
                                ),
                        ),
                ),
        )
    }
}

mod cards {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

    struct Question {
        value: &'static str,
        title: &'static str,
        answer: &'static str,
    }

    const FAQ: [Question; 3] = [
        Question {
            value: "shipping",
            title: "What are your shipping options?",
            answer: "Standard delivery takes 5–7 business days, express 2–3. \
                     Orders over $50 ship free.",
        },
        Question {
            value: "returns",
            title: "What is your return policy?",
            answer: "Return any item within 30 days in its original packaging for \
                     a full refund.",
        },
        Question {
            value: "support",
            title: "How do I reach support?",
            answer: "Write to us from the Help menu; we answer within one business \
                     day.",
        },
    ];

    #[component]
    pub fn AccordionCards() -> impl IntoElement {
        let open = signal(vec![SharedString::from("shipping")]);
        view().w(px(320.0)).child(
            accordion()
                .value(open)
                .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
                .gap_2()
                .children(FAQ.map(|q| {
                    accordion_item()
                        .value(q.value)
                        .rounded_lg()
                        .border_1()
                        .border_color(move || theme().border)
                        .px_4()
                        // The last item has no edge below it but by class.
                        .app_class(Some("last:border-b".into()))
                        .child(accordion_trigger().child(q.title))
                        .child(
                            accordion_panel().child(
                                text(q.answer)
                                    .text_color(move || theme().muted_foreground),
                            ),
                        )
                })),
        )
    }
}

mod tokens {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ScopeTokens, accordion, accordion_item, accordion_panel, accordion_trigger,
        theme_scope,
    };

    struct Question {
        value: &'static str,
        title: &'static str,
        answer: &'static str,
    }

    const FAQ: [Question; 3] = [
        Question {
            value: "shipping",
            title: "What are your shipping options?",
            answer: "Standard delivery takes 5–7 business days, express 2–3. \
                     Orders over $50 ship free.",
        },
        Question {
            value: "returns",
            title: "What is your return policy?",
            answer: "Return any item within 30 days in its original packaging for \
                     a full refund.",
        },
        Question {
            value: "support",
            title: "How do I reach support?",
            answer: "Write to us from the Help menu; we answer within one business \
                     day.",
        },
    ];

    #[component]
    pub fn AccordionTokens() -> impl IntoElement {
        let open = signal(vec![SharedString::from("shipping")]);
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("accordion-trigger-padding-y", "10px")
                    .set("accordion-trigger-icon-foreground", "#2563eb"),
            )
            .child(
                view().w(px(320.0)).child(
                    accordion()
                        .value(open)
                        .on_change(move |value: &Vec<SharedString>| {
                            open.set(value.clone())
                        })
                        .children(FAQ.map(|q| {
                            accordion_item()
                                .value(q.value)
                                .child(accordion_trigger().child(q.title))
                                .child(accordion_panel().child(
                                    text(q.answer).text_color(move || {
                                        theme().muted_foreground
                                    }),
                                ))
                        })),
                ),
            )
    }
}
