//! The Hover Card page's examples.

samples! {
    overview: HoverCardOverview,
    mentions: HoverCardMentions,
    sides: HoverCardSides,
    delays: HoverCardDelays,
    controlled: HoverCardControlled,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, avatar, button, hover_card};

    #[derive(Clone, Copy)]
    struct Person {
        name: &'static str,
        handle: &'static str,
        about: &'static str,
        joined: &'static str,
    }

    const ADA: Person = Person {
        name: "Ada Lovelace",
        handle: "@ada",
        about: "Writes the notes nobody else reads twice. Maps, engines and long \
                footnotes.",
        joined: "Joined December 2021",
    };

    fn profile(person: Person) -> impl IntoElement {
        view()
            .flex_row()
            .gap_4()
            .child(avatar().name(person.name))
            .child(
                view()
                    .flex_1()
                    .gap_1()
                    .child(
                        text(person.name)
                            .text_sm()
                            .font_weight(FontWeight::SEMIBOLD),
                    )
                    .child(
                        text(person.handle)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(text(person.about).text_sm())
                    .child(
                        text(person.joined)
                            .pt_1()
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
    }

    #[component]
    pub fn HoverCardOverview() -> impl IntoElement {
        hover_card()
            .trigger(button().variant(ButtonVariant::Link).child(ADA.handle))
            .child(profile(ADA))
    }
}

mod mentions {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{avatar, hover_card};

    #[derive(Clone, Copy)]
    struct Person {
        name: &'static str,
        handle: &'static str,
        about: &'static str,
        joined: &'static str,
    }

    const ADA: Person = Person {
        name: "Ada Lovelace",
        handle: "@ada",
        about: "Writes the notes nobody else reads twice. Maps, engines and long \
                footnotes.",
        joined: "Joined December 2021",
    };

    const GRACE: Person = Person {
        name: "Grace Hopper",
        handle: "@grace",
        about: "Compilers, nanoseconds and plain words for machines.",
        joined: "Joined March 2022",
    };

    fn profile(person: Person) -> impl IntoElement {
        view()
            .flex_row()
            .gap_4()
            .child(avatar().name(person.name))
            .child(
                view()
                    .flex_1()
                    .gap_1()
                    .child(
                        text(person.name)
                            .text_sm()
                            .font_weight(FontWeight::SEMIBOLD),
                    )
                    .child(
                        text(person.handle)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(text(person.about).text_sm())
                    .child(
                        text(person.joined)
                            .pt_1()
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
    }

    fn mention(person: Person) -> impl IntoElement {
        hover_card()
            .trigger(
                text(person.handle)
                    .text_sm()
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(move || theme().foreground)
                    .underline(),
            )
            .child(profile(person))
    }

    fn link_preview() -> impl IntoElement {
        view()
            .gap_2()
            .child(view().h_24().rounded_md().bg(move || theme().muted))
            .child(
                text("Search, rebuilt: the design")
                    .text_sm()
                    .font_weight(FontWeight::SEMIBOLD),
            )
            .child(
                text(
                    "Why results come back in pages, how ranking is tuned, and \
                     what we left for later.",
                )
                .text_sm()
                .text_color(move || theme().muted_foreground),
            )
            .child(
                text("docs.example.com")
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
    }

    #[component]
    pub fn HoverCardMentions() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(560.0))
            .gap_3()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .p_4()
            .child(
                view()
                    .flex_row()
                    .flex_wrap()
                    .items_center()
                    .gap_x_3()
                    .gap_y_1()
                    .child(
                        text("Reviewed by")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(mention(ADA))
                    .child(mention(GRACE)),
            )
            .child(
                view()
                    .flex_row()
                    .flex_wrap()
                    .items_center()
                    .gap_x_3()
                    .gap_y_1()
                    .child(
                        text("Notes")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        hover_card()
                            .placement(Placement::Top)
                            .align(Align::Start)
                            .style(|s| s.w_80())
                            .trigger(
                                text("Search, rebuilt: the design")
                                    .text_sm()
                                    .font_weight(FontWeight::MEDIUM)
                                    .text_color(move || theme().foreground)
                                    .underline(),
                            )
                            .child(link_preview()),
                    ),
            )
    }
}

mod sides {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, hover_card};

    const SIDES: [(Placement, &str, &str); 4] = [
        (Placement::Top, "Top", "Placed top."),
        (Placement::Right, "Right", "Placed right."),
        (Placement::Bottom, "Bottom", "Placed bottom."),
        (Placement::Left, "Left", "Placed left."),
    ];

    #[component]
    pub fn HoverCardSides() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(SIDES.map(|(side, title, placed)| {
                hover_card()
                    .placement(side)
                    .style(|s| s.w_44().p_3())
                    .trigger(button().variant(ButtonVariant::Outline).child(title))
                    .child(text(placed).text_sm())
            }))
    }
}

mod delays {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{BadgeVariant, avatar, badge, hover_card};

    /// Each card's name, and its delays in milliseconds.
    const DELAYS: [(&str, f64, f64); 3] = [
        ("At once", 0.0, 300.0),
        ("Default", 600.0, 300.0),
        ("Slow, stays", 1000.0, f64::INFINITY),
    ];

    #[derive(Clone, Copy)]
    struct Person {
        name: &'static str,
        handle: &'static str,
        about: &'static str,
        joined: &'static str,
    }

    const GRACE: Person = Person {
        name: "Grace Hopper",
        handle: "@grace",
        about: "Compilers, nanoseconds and plain words for machines.",
        joined: "Joined March 2022",
    };

    fn profile(person: Person) -> impl IntoElement {
        view()
            .flex_row()
            .gap_4()
            .child(avatar().name(person.name))
            .child(
                view()
                    .flex_1()
                    .gap_1()
                    .child(
                        text(person.name)
                            .text_sm()
                            .font_weight(FontWeight::SEMIBOLD),
                    )
                    .child(
                        text(person.handle)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(text(person.about).text_sm())
                    .child(
                        text(person.joined)
                            .pt_1()
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
    }

    #[component]
    pub fn HoverCardDelays() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(DELAYS.map(|(label, open, close)| {
                hover_card()
                    .open_delay(open)
                    .close_delay(close)
                    .trigger(badge().variant(BadgeVariant::Secondary).child(label))
                    .child(profile(GRACE))
            }))
    }
}

mod controlled {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, HoverCardEvent, avatar, button, hover_card, switch,
    };

    #[derive(Clone, Copy)]
    struct Person {
        name: &'static str,
        handle: &'static str,
        about: &'static str,
        joined: &'static str,
    }

    const GRACE: Person = Person {
        name: "Grace Hopper",
        handle: "@grace",
        about: "Compilers, nanoseconds and plain words for machines.",
        joined: "Joined March 2022",
    };

    fn profile(person: Person) -> impl IntoElement {
        view()
            .flex_row()
            .gap_4()
            .child(avatar().name(person.name))
            .child(
                view()
                    .flex_1()
                    .gap_1()
                    .child(
                        text(person.name)
                            .text_sm()
                            .font_weight(FontWeight::SEMIBOLD),
                    )
                    .child(
                        text(person.handle)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(text(person.about).text_sm())
                    .child(
                        text(person.joined)
                            .pt_1()
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
    }

    #[component]
    pub fn HoverCardControlled() -> impl IntoElement {
        let open = signal(false);
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_6()
            .child(
                hover_card()
                    .open(move || Some(open.get()))
                    .on_open_change(move |e: &HoverCardEvent| {
                        if let HoverCardEvent::OpenChange(next, _) = e {
                            open.set(*next);
                        }
                    })
                    .trigger(
                        button().variant(ButtonVariant::Link).child(GRACE.handle),
                    )
                    .child(profile(GRACE)),
            )
            .child(
                switch()
                    .checked(open)
                    .on_change(move |checked: &bool| open.set(*checked))
                    .child("Open"),
            )
    }
}
