//! The Toast page's examples.

samples! {
    overview: ToastOverview,
    kinds: ToastKinds,
    answer: ToastAnswer,
    upload: ToastUpload,
    undo: ToastUndo,
    retry: ToastRetry,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, badge, button, card, card_content, card_description,
        card_footer, card_header, card_title, toast,
    };

    #[component]
    pub fn ToastOverview() -> impl IntoElement {
        let created = signal(false);
        let create = move |_: &_| {
            created.set(true);
            spawn(async move {
                let answer = toast("Event has been created")
                    .description("Sunday, December 03, 2023 at 9:00 AM")
                    .action("undo", "Undo")
                    .show()
                    .await;
                if answer.action.as_deref() == Some("undo") {
                    created.set(false);
                }
            });
        };
        card()
            .w_full()
            .max_w(px(360.0))
            .child(card_header().child(card_title().child("Team sync")).child(
                card_description().child("Sunday, December 03 · 9:00 – 9:30 AM"),
            ))
            .child(
                card_content()
                    .gap_3()
                    .child(
                        view().flex_row().items_center().gap_2().child(
                            badge()
                                .variant(move || {
                                    if created.get() {
                                        BadgeVariant::Default
                                    } else {
                                        BadgeVariant::Outline
                                    }
                                })
                                .child(text(move || {
                                    if created.get() {
                                        "On your calendar"
                                    } else {
                                        "Not added"
                                    }
                                })),
                        ),
                    )
                    .child(
                        text("Weekly planning with the design and platform teams.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                card_footer().child(
                    button()
                        .flex_1()
                        .disabled(created)
                        .on_press(create)
                        .child("Add to calendar"),
                ),
            )
    }
}

mod kinds {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, ToastBuilder, ToastKind, button, dismiss_toast, toast,
    };

    fn kinds() -> [(&'static str, ToastBuilder); 6] {
        [
            (
                "Default",
                toast("Event has been created")
                    .description("Sunday, December 03, 2023 at 9:00 AM"),
            ),
            ("Success", toast("Changes saved").kind(ToastKind::Success)),
            (
                "Info",
                toast("Be at the area 10 minutes before the event time")
                    .kind(ToastKind::Info),
            ),
            (
                "Warning",
                toast("Event start time cannot be earlier than 8am")
                    .kind(ToastKind::Warning),
            ),
            (
                "Error",
                toast("Event has not been created")
                    .kind(ToastKind::Error)
                    .description("Check your connection and try again."),
            ),
            (
                "Loading",
                toast("Syncing your calendar…")
                    .kind(ToastKind::Loading)
                    .id("sync"),
            ),
        ]
    }

    #[component]
    pub fn ToastKinds() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(kinds().map(|(label, toast)| {
                button()
                    .variant(ButtonVariant::Outline)
                    .on_press(move |_: &_| {
                        toast.clone().show();
                    })
                    .child(label)
            }))
            .child(
                button()
                    .variant(ButtonVariant::Ghost)
                    .on_press(|_: &_| dismiss_toast(None))
                    .child("Dismiss all"),
            )
    }
}

mod answer {
    use std::time::Duration;

    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, toast};

    #[component]
    pub fn ToastAnswer() -> impl IntoElement {
        let answer = signal(SharedString::from("—"));
        let ask = move |_: &_| {
            answer.set("waiting…".into());
            spawn(async move {
                let result = toast("Message archived")
                    .description("It is out of your inbox.")
                    .cancel("open", "Open")
                    .action("undo", "Undo")
                    .duration(Some(Duration::from_secs(8)))
                    .show()
                    .await;
                // None: it went by itself, a swipe or ×.
                answer.set(result.action.unwrap_or("none".into()));
            });
        };
        button()
            .variant(ButtonVariant::Outline)
            .on_press(ask)
            .child("Archive")
    }
}

mod upload {
    use std::time::Duration;

    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, ToastKind, button, toast};

    fn upload(busy: Signal<bool>, fails: bool) {
        busy.set(true);
        toast("Uploading report.pdf…")
            .id("upload")
            .kind(ToastKind::Loading)
            .show();
        spawn(async move {
            timer(Duration::from_secs(2)).await;
            busy.set(false);
            if !fails {
                toast("Uploaded report.pdf")
                    .id("upload")
                    .kind(ToastKind::Success)
                    .show();
                return;
            }
            // It stays until answered, so it gives its own way out: no "×"
            // shows under the default tokens.
            let answer = toast("Upload failed")
                .id("upload")
                .kind(ToastKind::Error)
                .description("Check your connection.")
                .duration(None)
                .action("retry", "Retry")
                .show()
                .await;
            if answer.action.as_deref() == Some("retry") {
                upload(busy, false);
            }
        });
    }

    #[component]
    pub fn ToastUpload() -> impl IntoElement {
        let busy = signal(false);
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .disabled(busy)
                    .on_press(move |_: &_| upload(busy, false))
                    .child("Upload"),
            )
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .disabled(busy)
                    .on_press(move |_: &_| upload(busy, true))
                    .child("Upload, failing"),
            )
    }
}

mod undo {
    use std::time::Duration;

    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, toast};

    #[component]
    pub fn ToastUndo() -> impl IntoElement {
        let projects = signal(3);
        let remove = move |_: &_| {
            projects.update(|n| *n -= 1);
            spawn(async move {
                let answer = toast("Project deleted")
                    .description("“Website redesign” and its 12 tasks.")
                    .action("undo", "Undo")
                    .duration(Some(Duration::from_secs(6)))
                    .show()
                    .await;
                if answer.action.as_deref() == Some("undo") {
                    projects.update(|n| *n += 1);
                }
            });
        };
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .disabled(move || projects.get() == 0)
                    .on_press(remove)
                    .child("Delete project"),
            )
            .child(
                button()
                    .variant(ButtonVariant::Ghost)
                    .disabled(move || projects.get() == 3)
                    .on_press(move |_: &_| projects.set(3))
                    .child("Reset"),
            )
    }
}

mod retry {
    use std::time::Duration;

    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, ToastKind, button, toast};

    #[component]
    pub fn ToastRetry() -> impl IntoElement {
        let state = signal("—");
        let send = move |_: &_| {
            state.set("failed");
            spawn(async move {
                let answer = toast("Message not sent")
                    .id("send")
                    .kind(ToastKind::Error)
                    .description("The connection dropped.")
                    .action("retry", "Retry")
                    .duration(Some(Duration::from_secs(8)))
                    .show()
                    .await;
                if answer.action.as_deref() != Some("retry") {
                    return;
                }
                state.set("sending…");
                toast("Sending…").id("send").kind(ToastKind::Loading).show();
                timer(Duration::from_millis(1500)).await;
                state.set("sent");
                toast("Message sent")
                    .id("send")
                    .kind(ToastKind::Success)
                    .show();
            });
        };
        button()
            .variant(ButtonVariant::Outline)
            .on_press(send)
            .child("Send, failing")
    }
}
