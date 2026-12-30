//! The Separator page's examples.

samples! {
    overview: SeparatorOverview,
    short: SeparatorShort,
    list: SeparatorList,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::{LineHeight, geometry::Axis, prelude::*};
    use nsh_ui::separator;

    const LINKS: [&str; 3] = ["Blog", "Docs", "Source"];

    #[component]
    pub fn SeparatorOverview() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(360.0))
            .gap_4()
            .child(
                view()
                    .gap_1()
                    .child(
                        text("NSH Primitives")
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .line_height(LineHeight::Multiple(1.0))
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text("Unstyled components for native apps.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(separator())
            .child(view().h_5().flex_row().items_center().gap_4().children(
                LINKS.into_iter().enumerate().flat_map(|(i, link)| {
                    let line = (i > 0).then(|| {
                        separator().orientation(Axis::Vertical).into_element()
                    });
                    let link = text(link)
                        .text_sm()
                        .text_color(move || theme().foreground)
                        .into_element();
                    line.into_iter().chain([link])
                }),
            ))
    }
}

mod short {
    use nsh_base::theme;
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::separator;

    const FORMATS: [&str; 3] = ["Bold", "Italic", "Underline"];

    #[component]
    pub fn SeparatorShort() -> impl IntoElement {
        view()
            .h_8()
            .flex_row()
            .items_center()
            .gap_3()
            .rounded_md()
            .border_1()
            .border_color(move || theme().border)
            .px_3()
            .children(FORMATS.into_iter().enumerate().flat_map(|(i, format)| {
                let line = (i > 0).then(|| {
                    separator()
                        .orientation(Axis::Vertical)
                        .h_4()
                        .self_center()
                        .into_element()
                });
                let format = text(format)
                    .text_sm()
                    .text_color(move || theme().foreground)
                    .into_element();
                line.into_iter().chain([format])
            }))
    }
}

mod list {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::separator;

    const SETTINGS: [(&str, &str); 3] = [
        ("Language", "English"),
        ("Time zone", "Europe/London"),
        ("Date format", "26 Nov 2026"),
    ];

    #[component]
    pub fn SeparatorList() -> impl IntoElement {
        view()
            .w_full()
            .max_w_64()
            .children(SETTINGS.into_iter().enumerate().map(
                |(i, (title, value))| {
                    view().child((i > 0).then(separator)).child(
                        view()
                            .flex_row()
                            .items_center()
                            .justify_between()
                            .py_3()
                            .child(
                                text(title)
                                    .text_sm()
                                    .text_color(move || theme().foreground),
                            )
                            .child(
                                text(value)
                                    .text_sm()
                                    .text_color(move || theme().muted_foreground),
                            ),
                    )
                },
            ))
    }
}
