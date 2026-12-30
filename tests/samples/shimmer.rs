//! The Shimmer page's examples.

samples! {
    overview: ShimmerOverview,
    small: ShimmerSmall,
    medium: ShimmerMedium,
    statusLine: ShimmerStatusLine,
    card: ShimmerCard,
}

mod overview {
    use std::time::Duration;

    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, Size, button, card, card_content, shimmer};

    const STEPS: [&str; 3] =
        ["Thinking…", "Searching 4 sources…", "Writing the answer…"];

    #[component]
    pub fn ShimmerOverview() -> impl IntoElement {
        let step = signal(0);
        let round = signal(0);
        // Each round's timers go with it: Ask again starts over, and leaving the
        // page stops them.
        effect(move || {
            round.get();
            step.set(0);
            for n in 1..=STEPS.len() {
                set_timeout(Duration::from_millis(2400 * n as u64), move || {
                    step.set(n);
                });
            }
        });
        view()
            .w_full()
            .max_w(px(440.0))
            .gap_4()
            .child(
                view()
                    .self_end()
                    .rounded_lg()
                    .bg(move || theme().secondary)
                    .px_3()
                    .py_2()
                    .child(
                        text("How did revenue change last quarter?")
                            .text_sm()
                            .text_color(move || theme().secondary_foreground),
                    ),
            )
            .child(card().w_full().child(card_content().gap_3().child(dynamic(
                move || {
                    match STEPS.get(step.get()) {
                    Some(now) => shimmer().text_sm().children(*now).into_element(),
                    None => text(
                        "Revenue grew 12% over the quarter before, led by the new \
                         subscription plans.",
                    )
                    .text_sm()
                    .text_color(move || theme().card_foreground)
                    .into_element(),
                }
                },
            ))))
            .child(
                view().flex_row().justify_end().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .on_press(move |_: &_| round.set(round.get() + 1))
                        .child("Ask again"),
                ),
            )
    }
}

mod small {
    use nsh_core::prelude::*;
    use nsh_ui::shimmer;

    #[component]
    pub fn ShimmerSmall() -> impl IntoElement {
        view().items_start().gap_3().children(
            [
                shimmer().text_xs(),
                shimmer().text_sm(),
                shimmer().text_base(),
                shimmer().text_lg(),
            ]
            .map(|line| line.children("Generating…")),
        )
    }
}

mod medium {
    use nsh_core::prelude::*;
    use nsh_ui::shimmer;

    #[component]
    pub fn ShimmerMedium() -> impl IntoElement {
        view()
            .items_start()
            .gap_3()
            .child(
                shimmer()
                    .text_sm()
                    .font_weight(FontWeight::MEDIUM)
                    .children("Thinking…"),
            )
            .child(view().w(px(220.0)).child(shimmer().text_sm().children(
                "Reading the quarterly report and the notes \
                 from last week’s review…",
            )))
    }
}

mod statusLine {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{ScopeTokens, Size, shimmer, spinner, theme_scope};

    #[component]
    pub fn ShimmerStatusLine() -> impl IntoElement {
        view()
            .items_start()
            .gap_3()
            .child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(
                        spinner()
                            .size(Size::Sm)
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(shimmer().text_sm().children("Syncing 3 of 12 files…")),
            )
            .child(
                theme_scope()
                    .tokens(ScopeTokens::new().set("shimmer-animate", 0))
                    .child(shimmer().text_sm().children("Syncing 3 of 12 files…")),
            )
    }
}

mod card {
    use nsh_core::prelude::*;
    use nsh_ui::{card, card_content, shimmer};

    #[component]
    pub fn ShimmerCard() -> impl IntoElement {
        card().w_full().max_w(px(320.0)).child(
            card_content()
                .child(shimmer().text_sm().children("Preparing your report…")),
        )
    }
}
