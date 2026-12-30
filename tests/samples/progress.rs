//! The Progress page's examples.

samples! {
    unknownLength: ProgressUnknownLength,
    label: ProgressLabel,
    heightsColors: ProgressHeightsColors,
    overview: ProgressOverview,
}

mod unknownLength {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::progress;

    #[component]
    pub fn ProgressUnknownLength() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(420.0))
            .self_center()
            .gap_2()
            .child(
                progress()
                    .indeterminate(true)
                    .accessibility_label("Connecting to the server"),
            )
            .child(
                text("Connecting to the server…")
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod label {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::progress;

    #[component]
    pub fn ProgressLabel() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(420.0))
            .self_center()
            .gap_6()
            .child(
                progress().value(66.0).child(
                    view()
                        .flex_row()
                        .justify_between()
                        .child(
                            text("2 of 3 files")
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        )
                        .child(
                            text("66%")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM)
                                .tabular_nums()
                                .text_color(move || theme().foreground),
                        ),
                ),
            )
            .child(
                progress().value(100.0).child(
                    text("Backup complete")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
            )
    }
}

mod heightsColors {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::progress;

    fn storage_row(
        label: &'static str,
        value: f32,
        indicator: &'static str,
    ) -> impl IntoElement {
        view()
            .gap_2()
            .child(
                view()
                    .flex_row()
                    .justify_between()
                    .child(
                        text(label)
                            .text_sm()
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text(format!("{value}%"))
                            .text_sm()
                            .tabular_nums()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                progress()
                    .value(value)
                    .track_class("h-1")
                    .indicator_class(indicator)
                    .accessibility_label(label),
            )
    }

    #[component]
    pub fn ProgressHeightsColors() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(420.0))
            .self_center()
            .gap_6()
            .child(storage_row("Photos", 72.0, "bg-blue-600"))
            .child(storage_row("Documents", 38.0, "bg-green-600"))
            .child(storage_row("Storage used", 91.0, "bg-destructive"))
    }
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Size, button, card, card_content, card_description,
        card_header, card_title, progress,
    };

    const FILES: [(&str, &str); 3] = [
        ("report-2026.pdf", "2.4 MB"),
        ("screenshots.zip", "18.1 MB"),
        ("notes.md", "12 KB"),
    ];

    #[component]
    pub fn ProgressOverview() -> impl IntoElement {
        let done = signal([13.0_f32, 48.0, 100.0]);
        let step = move |_: &_| {
            let [a, b, c] = done.get();
            done.set([a + 21.0, b + 17.0, c].map(|v| v.min(100.0)));
        };
        let finished = move || done.get().iter().filter(|v| **v == 100.0).count();
        card()
            .w_full()
            .max_w(px(420.0))
            .child(card_header().child(card_title().child("Uploading")).child(
                card_description().child(text(move || {
                    format!("{} of {} files done", finished(), FILES.len())
                })),
            ))
            .child(
                card_content()
                    .gap_5()
                    .children(FILES.into_iter().enumerate().map(
                        |(i, (name, size))| {
                            view()
                                .gap_2()
                                .child(
                                    view()
                                        .flex_row()
                                        .justify_between()
                                        .gap_3()
                                        .child(
                                            text(name)
                                                .truncate()
                                                .text_sm()
                                                .font_weight(FontWeight::MEDIUM),
                                        )
                                        .child(
                                            text(move || match done.get()[i] {
                                                100.0 => size.to_owned(),
                                                v => format!("{v}%"),
                                            })
                                            .text_sm()
                                            .tabular_nums()
                                            .text_color(move || {
                                                theme().muted_foreground
                                            }),
                                        ),
                                )
                                .child(
                                    progress()
                                        .value(move || done.get()[i])
                                        .accessibility_label(format!(
                                            "Uploading {name}"
                                        )),
                                )
                        },
                    ))
                    .child(
                        view()
                            .flex_row()
                            .gap_2()
                            .child(
                                button()
                                    .size(Size::Sm)
                                    .on_press(step)
                                    .disabled(move || finished() == FILES.len())
                                    .child("Continue"),
                            )
                            .child(
                                button()
                                    .size(Size::Sm)
                                    .variant(ButtonVariant::Outline)
                                    .on_press(move |_: &_| done.set([0.0; 3]))
                                    .child("Start over"),
                            ),
                    ),
            )
    }
}
