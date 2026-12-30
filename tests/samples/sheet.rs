//! The Sheet page's examples.

samples! {
    overview: SheetOverview,
    edges: SheetEdges,
    longBody: SheetLongBody,
    bottomSheet: SheetBottomSheet,
    controlled: SheetControlled,
    events: SheetEvents,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Input, ToastKind, input, label, sheet_close, sheet_content,
        sheet_description, sheet_footer, sheet_header, sheet_title, toast,
    };

    fn profile_fields() -> impl IntoElement {
        let name = component_ref::<Input>();
        let username = component_ref::<Input>();
        view()
            .gap_4()
            .px_4()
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
    pub fn SheetOverview() -> impl IntoElement {
        sheet_content()
            .style(|s| s.h(px(420.0)))
            .child(
                sheet_header()
                    .child(sheet_title().child("Edit profile"))
                    .child(sheet_description().child(
                        "Make changes to your profile here. \
                         Click save when you're done.",
                    )),
            )
            .child(profile_fields())
            .child(
                sheet_footer()
                    .child(
                        sheet_close()
                            .variant(ButtonVariant::Default)
                            .on_press(|_: &_| {
                                toast("Profile saved")
                                    .kind(ToastKind::Success)
                                    .show();
                            })
                            .child("Save changes"),
                    )
                    .child(sheet_close().child("Close")),
            )
    }
}

mod edges {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Input, ToastKind, button, input, label, sheet, sheet_close,
        sheet_content, sheet_description, sheet_footer, sheet_header, sheet_title,
        toast,
    };

    fn profile_fields() -> impl IntoElement {
        let name = component_ref::<Input>();
        let username = component_ref::<Input>();
        view()
            .gap_4()
            .px_4()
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

    fn edit_profile_sheet() -> impl IntoElement {
        sheet()
            .trigger(button().variant(ButtonVariant::Outline).child("Right"))
            .child(
                sheet_content()
                    .child(
                        sheet_header()
                            .child(sheet_title().child("Edit profile"))
                            .child(sheet_description().child(
                                "Make changes to your profile here. \
                                 Click save when you're done.",
                            )),
                    )
                    .child(profile_fields())
                    .child(
                        sheet_footer()
                            .child(
                                sheet_close()
                                    .variant(ButtonVariant::Default)
                                    .on_press(|_: &_| {
                                        toast("Profile saved")
                                            .kind(ToastKind::Success)
                                            .show();
                                    })
                                    .child("Save changes"),
                            )
                            .child(sheet_close().child("Close")),
                    ),
            )
    }

    const PLACES: [&str; 5] = ["Inbox", "Drafts", "Sent", "Archive", "Trash"];

    fn navigation_sheet() -> impl IntoElement {
        let current = signal("Inbox");
        sheet()
            .trigger(button().variant(ButtonVariant::Outline).child("Left"))
            .child(
                sheet_content()
                    .side(Placement::Left)
                    .child(sheet_header().child(sheet_title().child("Mail")))
                    .child(view().gap_1().px_2().children(PLACES.map(|place| {
                        sheet_close()
                            .variant(move || {
                                if current.get() == place {
                                    ButtonVariant::Secondary
                                } else {
                                    ButtonVariant::Ghost
                                }
                            })
                            .justify_start()
                            .on_press(move |_: &_| current.set(place))
                            .child(place)
                    }))),
            )
    }

    fn search_sheet() -> impl IntoElement {
        sheet()
            .trigger(button().variant(ButtonVariant::Outline).child("Top"))
            .child(
                sheet_content()
                    .side(Placement::Top)
                    .child(
                        sheet_header().child(sheet_title().child("Search")).child(
                            sheet_description()
                                .child("Find a page, a person or a file."),
                        ),
                    )
                    .child(
                        view().px_4().pb_4().child(
                            input()
                                .placeholder("Type to search…")
                                .accessibility_label("Search"),
                        ),
                    ),
            )
    }

    fn actions_sheet() -> impl IntoElement {
        sheet()
            .trigger(button().variant(ButtonVariant::Outline).child("Bottom"))
            .child(
                sheet_content()
                    .side(Placement::Bottom)
                    .close_button(false)
                    .child(
                        sheet_header()
                            .child(sheet_title().child("Share this page"))
                            .child(sheet_description().child(
                                "Anyone who has the link will be able to view it.",
                            )),
                    )
                    .child(
                        sheet_footer()
                            .pt_0()
                            .child(
                                sheet_close()
                                    .variant(ButtonVariant::Default)
                                    .on_press(|_: &_| {
                                        toast("Link copied").show();
                                    })
                                    .child("Copy link"),
                            )
                            .child(sheet_close().child("Cancel")),
                    ),
            )
    }

    #[component]
    pub fn SheetEdges() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(edit_profile_sheet())
            .child(navigation_sheet())
            .child(search_sheet())
            .child(actions_sheet())
    }
}

mod longBody {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, button, sheet, sheet_close, sheet_content,
        sheet_description, sheet_footer, sheet_header, sheet_title, switch,
    };

    const SETTINGS: [(&str, &str); 8] = [
        ("Email notifications", "Get a message for every reply."),
        ("Push notifications", "On this device only."),
        ("Weekly digest", "A summary every Monday."),
        ("Mentions only", "Ignore the rest of a thread."),
        ("Sounds", "Play a sound for new messages."),
        ("Badges", "Count unread messages on the icon."),
        ("Previews", "Show the first line of a message."),
        ("Read receipts", "Let others know when you read."),
    ];

    #[component]
    pub fn SheetLongBody() -> impl IntoElement {
        let rows = SETTINGS.iter().enumerate().map(|(i, (title, detail))| {
            // A controlled switch: the row's value, kept here.
            let on = signal(i % 3 != 2);
            view()
                .flex_row()
                .items_center()
                .gap_3()
                .child(
                    view()
                        .flex_1()
                        .gap_1()
                        .child(
                            text(*title).text_sm().font_weight(FontWeight::MEDIUM),
                        )
                        .child(
                            text(*detail)
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        ),
                )
                .child(
                    switch()
                        .checked(on)
                        .on_change(move |checked: &bool| on.set(*checked))
                        .accessibility_label(*title),
                )
        });
        sheet()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Notification settings"),
            )
            .child(
                sheet_content()
                    .child(
                        sheet_header()
                            .child(sheet_title().child("Notifications"))
                            .child(
                                sheet_description()
                                    .child("Choose what reaches you, and how."),
                            ),
                    )
                    .child(
                        scroll()
                            .flex_auto()
                            .child(view().gap_5().px_4().children(rows)),
                    )
                    .child(sheet_footer().child(
                        sheet_close().variant(ButtonVariant::Default).child("Done"),
                    )),
            )
    }
}

mod bottomSheet {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, ScopeTokens, button, sheet, sheet_close, sheet_content,
        sheet_footer, sheet_header, sheet_title, theme_scope, toast,
    };

    const ACCOUNTS: [&str; 3] = ["Main account", "Savings", "Joint account"];

    fn pick_sheet(
        label: &'static str,
        radius: u32,
        overlap: bool,
    ) -> impl IntoElement {
        let picked = signal(ACCOUNTS[0]);
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("sheet-radius", format!("{radius}px"))
                    .set("sheet-footer-layout", 2)
                    .set("sheet-footer-gap", "12px")
                    .set("sheet-close-icon-size", "20px")
                    .set("sheet-close-foreground", "var(--muted-foreground)")
                    .set("sheet-close-opacity", 1)
                    .set("sheet-float-max-width", "560px")
                    .set("sheet-safe-area-overlap", u8::from(overlap)),
            )
            .child(
                sheet()
                    .close_on_swipe(true)
                    .trigger(button().variant(ButtonVariant::Outline).child(label))
                    .child(
                        sheet_content()
                            .side(Placement::Bottom)
                            .grabber(true)
                            .child(
                                sheet_header().child(
                                    sheet_title().child("Choose an account"),
                                ),
                            )
                            .child(view().px_4().children(ACCOUNTS.map(|name| {
                                button()
                                    .variant(move || {
                                        if picked.get() == name {
                                            ButtonVariant::Secondary
                                        } else {
                                            ButtonVariant::Ghost
                                        }
                                    })
                                    .justify_start()
                                    .on_press(move |_: &_| picked.set(name))
                                    .child(name)
                            })))
                            .child(
                                sheet_footer()
                                    .child(sheet_close().child("Cancel"))
                                    .child(
                                        sheet_close()
                                            .variant(ButtonVariant::Default)
                                            .on_press(move |_: &_| {
                                                toast(format!(
                                                    "{} chosen",
                                                    picked.get()
                                                ))
                                                .show();
                                            })
                                            .child("Confirm"),
                                    ),
                            ),
                    ),
            )
    }

    #[component]
    pub fn SheetBottomSheet() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(pick_sheet("Square", 0, false))
            .child(pick_sheet("Rounded", 20, false))
            .child(pick_sheet("On the safe area", 20, true))
    }
}

mod controlled {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Input, InputApi, SheetEvent, button, input, label, sheet,
        sheet_close, sheet_content, sheet_description, sheet_footer, sheet_header,
        sheet_title,
    };

    fn profile_fields(name: ComponentRef<Input>) -> impl IntoElement {
        let username = component_ref::<Input>();
        view()
            .gap_4()
            .px_4()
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
    pub fn SheetControlled() -> impl IntoElement {
        let open = signal(false);
        let log = signal(Vec::<String>::new());
        let first = component_ref::<Input>();
        let note = move |entry: String| {
            log.update(|log| {
                log.drain(..log.len().saturating_sub(3));
                log.push(entry);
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
                sheet()
                    .open(move || Some(open.get()))
                    .on_open_change(move |e: &SheetEvent| {
                        if let SheetEvent::OpenChange(next, reason) = e {
                            open.set(*next);
                            note(format!(
                                "openChange: {next} ({})",
                                reason.js_name()
                            ));
                        }
                    })
                    .on_open(move || {
                        if let Some(field) = first.api::<InputApi>() {
                            field.focus();
                        }
                        note("open".into());
                    })
                    .on_close(move || note("close".into()))
                    .child(
                        sheet_content()
                            .child(
                                sheet_header()
                                    .child(sheet_title().child("Edit profile"))
                                    .child(sheet_description().child(
                                        "The name field has the focus as it opens.",
                                    )),
                            )
                            .child(profile_fields(first))
                            .child(
                                sheet_footer()
                                    .child(
                                        sheet_close()
                                            .variant(ButtonVariant::Default)
                                            .child("Save changes"),
                                    )
                                    .child(sheet_close().child("Cancel")),
                            ),
                    ),
            )
    }
}

mod events {
    use nsh_base::theme;
    use nsh_core::prelude::*;

    #[component]
    pub fn SheetEvents() -> impl IntoElement {
        let log = signal(Vec::<SharedString>::new());
        view().gap_4().items_start().child(
            when(
                move || log.with(Vec::is_empty),
                || {
                    text("Nothing yet")
                        .text_sm()
                        .text_color(move || theme().muted_foreground)
                },
            )
            .otherwise(move || {
                each(log, SharedString::clone, |line, _| {
                    text(line.get())
                        .font_family(move || {
                            theme().font_mono.clone().unwrap_or("monospace".into())
                        })
                        .text_xs()
                        .text_color(move || theme().foreground)
                })
            }),
        )
    }
}
