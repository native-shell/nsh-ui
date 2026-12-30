//! The Spinner page's examples.

samples! {
    overview: SpinnerOverview,
    sizes: SpinnerSizes,
    colors: SpinnerColors,
    statusLine: SpinnerStatusLine,
    inButtons: SpinnerInButtons,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon as glyph;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{BadgeVariant, IconName, Size, badge, icon, spinner};

    enum State {
        Done,
        Uploading,
        Waiting,
    }

    const UPLOADS: [(&str, &str, State); 3] = [
        ("quarterly-report.pdf", "2.4 MB", State::Done),
        ("design-review.fig", "18.1 MB", State::Uploading),
        ("team-photo.jpg", "4.7 MB", State::Waiting),
    ];

    fn note(content: &'static str) -> Text {
        text(content)
            .text_xs()
            .text_color(move || theme().muted_foreground)
    }

    #[component]
    pub fn SpinnerOverview() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(400.0))
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .children(UPLOADS.into_iter().enumerate().map(
                |(i, (name, size, state))| {
                    view()
                        .h_14()
                        .flex_row()
                        .items_center()
                        .gap_3()
                        .px_4()
                        .when(i > 0, |row| {
                            row.border_t_1().border_color(move || theme().border)
                        })
                        .child(
                            view()
                                .size_8()
                                .items_center()
                                .justify_center()
                                .rounded_md()
                                .bg(move || theme().muted)
                                .child(
                                    glyph(Lucide::FileText).text_color(move || {
                                        theme().muted_foreground
                                    }),
                                ),
                        )
                        .child(
                            view()
                                .flex_1()
                                .gap_0p5()
                                .child(
                                    text(name)
                                        .truncate()
                                        .text_sm()
                                        .font_weight(FontWeight::MEDIUM)
                                        .text_color(move || theme().foreground),
                                )
                                .child(note(size)),
                        )
                        .child(match state {
                            State::Done => badge()
                                .variant(BadgeVariant::Secondary)
                                .child(icon().name(IconName::Check))
                                .child("Uploaded")
                                .into_element(),
                            State::Uploading => {
                                view()
                                    .flex_row()
                                    .items_center()
                                    .gap_2()
                                    .child(spinner().size(Size::Xs).text_color(
                                        move || theme().muted_foreground,
                                    ))
                                    .child(note("Uploading"))
                                    .into_element()
                            }
                            State::Waiting => note("Waiting").into_element(),
                        })
                },
            ))
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, spinner};

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    #[component]
    pub fn SpinnerSizes() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_8()
            .children(SIZES.map(|size| spinner().size(size)))
            .child(spinner().size_8())
    }
}

mod colors {
    use nsh_base::{Theme, theme};
    use nsh_core::prelude::*;
    use nsh_ui::spinner;

    const COLORS: [fn(&Theme) -> AdaptiveColor; 4] = [
        |theme| theme.foreground,
        |theme| theme.muted_foreground,
        |theme| theme.primary,
        |theme| theme.destructive,
    ];

    #[component]
    pub fn SpinnerColors() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_8()
            .children(
                COLORS.map(|color| spinner().text_color(move || color(&theme()))),
            )
    }
}

mod statusLine {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{Size, spinner};

    #[component]
    pub fn SpinnerStatusLine() -> impl IntoElement {
        view()
            .flex_row()
            .items_center()
            .gap_2()
            .child(
                spinner()
                    .size(Size::Sm)
                    .text_color(move || theme().muted_foreground),
            )
            .child(
                text("Syncing 3 of 12 files…")
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod inButtons {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, Size, button, spinner};

    #[component]
    pub fn SpinnerInButtons() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .size(Size::Sm)
                    .disabled(true)
                    .child(spinner())
                    .child("Please wait"),
            )
            .child(button().size(Size::Sm).loading(true).child("Deploying"))
    }
}
