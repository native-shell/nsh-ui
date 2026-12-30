//! The Dialog page's examples.

samples! {
    overview: DialogOverview,
    open: DialogOpen,
    placement: DialogPlacement,
    longContent: DialogLongContent,
    bottomSheet: DialogBottomSheet,
    controlled: DialogControlled,
    events: DialogEvents,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        Input, button, dialog_close, dialog_content, dialog_description,
        dialog_footer, dialog_header, dialog_title, input, label,
    };

    fn profile_fields() -> impl IntoElement {
        let name = component_ref::<Input>();
        let username = component_ref::<Input>();
        view()
            .gap_4()
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(name).child("Name"))
                    .child(
                        input().component_ref(&name).default_value("Pedro Duarte"),
                    ),
            )
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(username).child("Username"))
                    .child(
                        input().component_ref(&username).default_value("@peduarte"),
                    ),
            )
    }

    #[component]
    pub fn DialogOverview() -> impl IntoElement {
        dialog_content()
            .style(|s| s.max_w(px(448.0)))
            .child(
                dialog_header()
                    .child(dialog_title().child("Edit profile"))
                    .child(dialog_description().child(
                        "Make changes to your profile here. Click save when you're \
                         done.",
                    )),
            )
            .child(profile_fields())
            .child(
                dialog_footer()
                    .child(dialog_close().child("Cancel"))
                    .child(button().child("Save changes")),
            )
    }
}

mod open {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Input, ToastKind, button, checkbox, dialog, dialog_close,
        dialog_content, dialog_description, dialog_footer, dialog_header,
        dialog_title, input, label, textarea, toast,
    };

    const TERMS: [&str; 6] = [
        "These terms apply to your use of the service and every workspace you \
         join.",
        "You keep the rights to what you upload. You give us the rights we need to \
         store it, show it to the people you share it with, and keep backups.",
        "Payments renew each month until you cancel. Cancelling stops the next \
         renewal; the current month stays paid.",
        "We may change these terms. We tell you by email 30 days before a change \
         that affects you, and you may leave before it applies.",
        "We keep logs for 90 days to find faults and abuse, then delete them. \
         Exports and deletion are in your settings.",
        "Either of us may end this agreement at any time. When it ends, you can \
         export your data for 30 days.",
    ];

    fn profile_fields() -> impl IntoElement {
        let name = component_ref::<Input>();
        let username = component_ref::<Input>();
        view()
            .gap_4()
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(name).child("Name"))
                    .child(
                        input().component_ref(&name).default_value("Pedro Duarte"),
                    ),
            )
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(username).child("Username"))
                    .child(
                        input().component_ref(&username).default_value("@peduarte"),
                    ),
            )
    }

    fn edit_profile_dialog() -> impl IntoElement {
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Edit profile"),
            )
            .child(
                dialog_content()
                    .style(|s| s.max_w(px(448.0)))
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Edit profile"))
                            .child(dialog_description().child(
                                "Make changes to your profile here. Click save \
                                 when you're done.",
                            )),
                    )
                    .child(profile_fields())
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .on_press(|_: &_| {
                                        toast("Profile saved")
                                            .kind(ToastKind::Success)
                                            .show();
                                    })
                                    .child("Save changes"),
                            ),
                    ),
            )
    }

    fn terms_dialog() -> impl IntoElement {
        let agreed = signal(false);
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Terms of service"),
            )
            .child(
                dialog_content()
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Terms of service"))
                            .child(
                                dialog_description()
                                    .child("Last updated March 2025."),
                            ),
                    )
                    .child(scroll().max_h(px(240.0)).child(
                        view().gap_3().pr_3().children(
                            [TERMS, TERMS].concat().into_iter().enumerate().map(
                                |(i, term)| {
                                    text(format!("{}. {term}", i + 1))
                                        .text_sm()
                                        .line_height(px(24.0))
                                },
                            ),
                        ),
                    ))
                    .child(
                        checkbox()
                            .checked(agreed)
                            .on_change(move |checked: &bool| agreed.set(*checked))
                            .child("I have read and accept the terms"),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Decline"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .disabled(move || !agreed.get())
                                    .child("Accept"),
                            ),
                    ),
            )
    }

    fn share_dialog() -> impl IntoElement {
        dialog()
            .trigger(button().variant(ButtonVariant::Outline).child("Share link"))
            .child(
                dialog_content()
                    .close_button(false)
                    .style(|s| s.max_w(px(448.0)))
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Share link"))
                            .child(dialog_description().child(
                                "Anyone who has this link will be able to view \
                                 this.",
                            )),
                    )
                    .child(
                        input()
                            .default_value("https://example.com/docs/installation")
                            .accessibility_label("Link")
                            .readonly(true),
                    )
                    .child(
                        dialog_footer().justify_start().child(
                            dialog_close()
                                .variant(ButtonVariant::Secondary)
                                .child("Close"),
                        ),
                    ),
            )
    }

    fn feedback_dialog() -> impl IntoElement {
        let feedback = signal(SharedString::default());
        let send = move |_: &_| {
            let count = feedback.with(|f| f.chars().count());
            toast("Thanks for the feedback")
                .description(format!("{count} characters sent."))
                .show();
            feedback.set(SharedString::default());
        };
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Ghost)
                    .child("Send feedback"),
            )
            .close_on_backdrop_press(false)
            .child(
                dialog_content()
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Send feedback"))
                            .child(dialog_description().child(
                                "A press outside does not close this one: what you \
                                 typed stays.",
                            )),
                    )
                    .child(
                        textarea()
                            .placeholder("Tell us what you think…")
                            .accessibility_label("Feedback")
                            .value(move || feedback.get())
                            .on_change(move |value: &String| {
                                feedback.set(value.clone().into())
                            }),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .disabled(move || {
                                        feedback.with(|f| f.trim().is_empty())
                                    })
                                    .on_press(send)
                                    .child("Send"),
                            ),
                    ),
            )
    }

    #[component]
    pub fn DialogOpen() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(edit_profile_dialog())
            .child(terms_dialog())
            .child(share_dialog())
            .child(feedback_dialog())
    }
}

mod placement {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, button, dialog, dialog_close, dialog_content,
        dialog_description, dialog_footer, dialog_header, dialog_title, input,
    };

    const TERMS: [&str; 6] = [
        "These terms apply to your use of the service and every workspace you \
         join.",
        "You keep the rights to what you upload. You give us the rights we need to \
         store it, show it to the people you share it with, and keep backups.",
        "Payments renew each month until you cancel. Cancelling stops the next \
         renewal; the current month stays paid.",
        "We may change these terms. We tell you by email 30 days before a change \
         that affects you, and you may leave before it applies.",
        "We keep logs for 90 days to find faults and abuse, then delete them. \
         Exports and deletion are in your settings.",
        "Either of us may end this agreement at any time. When it ends, you can \
         export your data for 30 days.",
    ];

    const PAGES: [&str; 8] = [
        "Installation",
        "Theming",
        "Dark mode",
        "Tokens",
        "Typography",
        "Dialog",
        "Dropdown menu",
        "Toast",
    ];

    fn search_dialog() -> impl IntoElement {
        let query = signal(SharedString::default());
        let found = computed(move || {
            let query = query.get().to_lowercase();
            PAGES
                .into_iter()
                .filter(|page| page.to_lowercase().contains(&query))
                .collect::<Vec<_>>()
        });
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Search the docs"),
            )
            .child(
                dialog_content()
                    .placement(nsh_ui::DialogPlacement::Top)
                    .close_button(false)
                    .style(|s| s.gap_3())
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Search the docs")),
                    )
                    .child(
                        input()
                            .value(move || query.get())
                            .on_change(move |value: &String| {
                                query.set(value.clone().into())
                            })
                            .placeholder("Type a page's name")
                            .accessibility_label("Search"),
                    )
                    .child(
                        view()
                            .gap_1()
                            .child(when(
                                move || found.with(Vec::is_empty),
                                || {
                                    text("No page by that name.").text_color(
                                        move || theme().muted_foreground,
                                    )
                                },
                            ))
                            .child(each(
                                found,
                                |page: &&str| *page,
                                |page, _| text(page.get_untracked()).py_1(),
                            )),
                    ),
            )
    }

    fn preview_dialog() -> impl IntoElement {
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Full screen"),
            )
            .child(
                dialog_content()
                    .placement(nsh_ui::DialogPlacement::FullScreen)
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Terms of service"))
                            .child(dialog_description().child(
                                "The whole window, for a text worth the room.",
                            )),
                    )
                    .child(scroll().flex_1().child(view().gap_3().children(
                        TERMS.map(|line| {
                            text(line).text_color(move || theme().muted_foreground)
                        }),
                    )))
                    .child(dialog_footer().child(dialog_close().child("Done"))),
            )
    }

    #[component]
    pub fn DialogPlacement() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(search_dialog())
            .child(preview_dialog())
    }
}

mod longContent {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, button, checkbox, dialog, dialog_close, dialog_content,
        dialog_description, dialog_footer, dialog_header, dialog_title, input,
    };

    const SHIPPING_FIELDS: [&str; 11] = [
        "Full name",
        "Company",
        "Street address",
        "Apartment, suite",
        "City",
        "State or province",
        "Postal code",
        "Country",
        "Phone",
        "Email",
        "Delivery notes",
    ];

    #[component]
    pub fn DialogLongContent() -> impl IntoElement {
        let billing = signal(true);
        let fields = SHIPPING_FIELDS.map(|field| {
            view()
                .gap_2()
                .child(text(field).text_sm().font_weight(FontWeight::MEDIUM))
                .child(input().accessibility_label(field).placeholder(field))
        });
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Shipping address"),
            )
            .child(
                dialog_content()
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Shipping address"))
                            .child(dialog_description().child(
                                "Where the order goes. Tab moves through the \
                                 fields and scrolls to each.",
                            )),
                    )
                    .child(
                        scroll().flex_auto().child(
                            view().gap_4().children(fields).child(
                                checkbox()
                                    .checked(billing)
                                    .on_change(move |checked: &bool| {
                                        billing.set(*checked)
                                    })
                                    .child("Use as the billing address"),
                            ),
                        ),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .child("Save address"),
                            ),
                    ),
            )
    }
}

mod bottomSheet {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, ScopeTokens, button, dialog, dialog_close, dialog_content,
        dialog_description, dialog_footer, dialog_header, dialog_title,
        theme_scope, toast,
    };

    fn bottom_sheet_dialog(
        label: &'static str,
        footer_layout: i32,
        presentation: i32,
    ) -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("dialog-presentation", presentation)
                    .set("sheet-radius", "16px")
                    .set("sheet-footer-layout", footer_layout)
                    .set("dialog-close-button-visible", 0),
            )
            .child(
                dialog()
                    .close_on_swipe(true)
                    .trigger(button().variant(ButtonVariant::Outline).child(label))
                    .child(
                        dialog_content()
                            .grabber(true)
                            .child(
                                dialog_header()
                                    .child(
                                        dialog_title().child("Discard this draft?"),
                                    )
                                    .child(dialog_description().child(
                                        "Your changes will be lost. Press Keep \
                                         editing to go back.",
                                    )),
                            )
                            .child(
                                dialog_footer()
                                    .child(dialog_close().child("Keep editing"))
                                    .child(
                                        dialog_close()
                                            .variant(ButtonVariant::Destructive)
                                            .on_press(|_: &_| {
                                                toast("Draft discarded").show();
                                            })
                                            .child("Discard"),
                                    ),
                            ),
                    ),
            )
    }

    #[component]
    pub fn DialogBottomSheet() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(bottom_sheet_dialog("Stacked buttons", 3, 1))
            .child(bottom_sheet_dialog("Buttons in a row", 2, 1))
            .child(bottom_sheet_dialog("On phones only", 2, 2))
    }
}

mod controlled {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, DialogEvent, Input, InputApi, button, dialog, dialog_close,
        dialog_content, dialog_description, dialog_footer, dialog_header,
        dialog_title, input, label,
    };

    fn profile_fields(name: ComponentRef<Input>) -> impl IntoElement {
        let username = component_ref::<Input>();
        view()
            .gap_4()
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(name).child("Name"))
                    .child(
                        input().component_ref(&name).default_value("Pedro Duarte"),
                    ),
            )
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(username).child("Username"))
                    .child(
                        input().component_ref(&username).default_value("@peduarte"),
                    ),
            )
    }

    #[component]
    pub fn DialogControlled() -> impl IntoElement {
        let open = signal(false);
        let log = signal(Vec::<String>::new());
        let first = component_ref::<Input>();
        let note = move |entry: String| {
            log.update(|log| {
                log.push(entry);
                log.drain(..log.len().saturating_sub(4));
            });
        };
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button()
                    .on_press(move |_: &_| open.set(true))
                    .child("Open from the app"),
            )
            .child(
                dialog()
                    .open(move || open.get())
                    .on_open_change(move |e: &DialogEvent| {
                        let DialogEvent::OpenChange(next, reason) = e else {
                            return;
                        };
                        open.set(*next);
                        note(format!("open_change: {next} ({reason:?})"));
                    })
                    .on_open(move || {
                        if let Some(name) = first.api::<InputApi>() {
                            name.focus();
                        }
                        note("open".into());
                    })
                    .on_close(move || note("close".into()))
                    .child(
                        dialog_content()
                            .style(|s| s.max_w(px(448.0)))
                            .child(
                                dialog_header()
                                    .child(dialog_title().child("Edit profile"))
                                    .child(dialog_description().child(
                                        "The name field has the focus as it opens.",
                                    )),
                            )
                            .child(profile_fields(first))
                            .child(
                                dialog_footer()
                                    .child(dialog_close().child("Cancel"))
                                    .child(
                                        dialog_close()
                                            .variant(ButtonVariant::Default)
                                            .child("Save changes"),
                                    ),
                            ),
                    ),
            )
    }
}

mod events {
    use nsh_base::theme;
    use nsh_core::prelude::*;

    #[component]
    pub fn DialogEvents() -> impl IntoElement {
        let log = signal(Vec::<SharedString>::new());
        view()
            .gap_4()
            .items_start()
            .child(when(
                move || log.with(Vec::is_empty),
                || {
                    text("Nothing yet")
                        .text_sm()
                        .text_color(move || theme().muted_foreground)
                },
            ))
            .child(dynamic(move || {
                let mono =
                    move || theme().font_mono.clone().unwrap_or("monospace".into());
                let line = |entry| {
                    text(entry)
                        .font_family(mono)
                        .text_xs()
                        .text_color(move || theme().foreground)
                };
                log.get().into_iter().map(line).collect::<Vec<_>>()
            }))
    }
}
