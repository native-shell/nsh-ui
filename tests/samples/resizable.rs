//! The Resizable page's examples.

samples! {
    overview: ResizableOverview,
    horizontal: ResizableHorizontal,
    vertical: ResizableVertical,
    keepingSizes: ResizableKeepingSizes,
    locked: ResizableLocked,
    disabled: ResizableDisabled,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{resizable_panel, resizable_panel_group};

    fn pane(label: &'static str) -> View {
        view().flex_1().items_center().justify_center().p_6().child(
            text(label)
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(move || theme().foreground),
        )
    }

    fn frame() -> View {
        view()
            .w_full()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
    }

    #[component]
    pub fn ResizableOverview() -> impl IntoElement {
        frame().h(px(320.0)).max_w(px(560.0)).self_center().child(
            resizable_panel_group()
                .handle_accessibility_label("Sidebar width")
                .child(
                    resizable_panel()
                        .preferred_size(px(180.0))
                        .min_size(px(120.0))
                        .max_size(px(280.0))
                        .child(pane("Sidebar")),
                )
                .child(
                    resizable_panel().child(
                        resizable_panel_group()
                            .axis(Axis::Vertical)
                            .handle_accessibility_label("Output height")
                            .child(resizable_panel().child(pane("Editor")))
                            .child(
                                resizable_panel()
                                    .preferred_size(px(110.0))
                                    .min_size(px(60.0))
                                    .child(pane("Output")),
                            ),
                    ),
                ),
        )
    }
}

mod horizontal {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{resizable_panel, resizable_panel_group};

    fn pane(label: &'static str) -> View {
        view().flex_1().items_center().justify_center().p_6().child(
            text(label)
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(move || theme().foreground),
        )
    }

    fn frame() -> View {
        view()
            .w_full()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
    }

    #[component]
    pub fn ResizableHorizontal() -> impl IntoElement {
        frame().h(px(200.0)).child(
            resizable_panel_group()
                .handle_accessibility_label("Width")
                .child(resizable_panel().child(pane("One")))
                .child(resizable_panel().child(pane("Two"))),
        )
    }
}

mod vertical {
    use nsh_base::theme;
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{resizable_panel, resizable_panel_group};

    fn pane(label: &'static str) -> View {
        view().flex_1().items_center().justify_center().p_6().child(
            text(label)
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(move || theme().foreground),
        )
    }

    fn frame() -> View {
        view()
            .w_full()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
    }

    #[component]
    pub fn ResizableVertical() -> impl IntoElement {
        frame().h(px(200.0)).child(
            resizable_panel_group()
                .axis(Axis::Vertical)
                .handle_accessibility_label("Height")
                .child(
                    resizable_panel()
                        .preferred_size(px(60.0))
                        .min_size(px(40.0))
                        .child(pane("Header")),
                )
                .child(resizable_panel().min_size(px(60.0)).child(pane("Content"))),
        )
    }
}

mod keepingSizes {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{resizable_panel, resizable_panel_group};

    fn pane(label: &'static str) -> View {
        view().flex_1().items_center().justify_center().p_6().child(
            text(label)
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(move || theme().foreground),
        )
    }

    fn frame() -> View {
        view()
            .w_full()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
    }

    #[component]
    pub fn ResizableKeepingSizes() -> impl IntoElement {
        let sizes = signal(SharedString::from("Drag a handle"));
        let show = move |now: &Vec<Points>| {
            let now: Vec<_> =
                now.iter().map(|size| size.0.round().to_string()).collect();
            sizes.set(now.join(" · ").into());
        };
        view()
            .w_full()
            .gap_3()
            .child(
                frame().h(px(160.0)).child(
                    resizable_panel_group()
                        .handle_thumb(true)
                        .handle_accessibility_label("Column width")
                        .on_resize(show)
                        .children(["A", "B", "C"].map(|label| {
                            resizable_panel().min_size(px(80.0)).child(pane(label))
                        })),
                ),
            )
            .child(
                text(sizes)
                    .text_sm()
                    .tabular_nums()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod locked {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{resizable_panel, resizable_panel_group};

    fn pane(label: &'static str) -> View {
        view().flex_1().items_center().justify_center().p_6().child(
            text(label)
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(move || theme().foreground),
        )
    }

    fn frame() -> View {
        view()
            .w_full()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
    }

    #[component]
    pub fn ResizableLocked() -> impl IntoElement {
        frame().h(px(160.0)).child(
            resizable_panel_group()
                .handle_class("w-[3px] bg-muted")
                .handle_accessibility_label("Width")
                .child(resizable_panel().child(pane("One")))
                .child(
                    resizable_panel()
                        .child(pane("Two").bg(move || theme().muted.opacity(0.4))),
                ),
        )
    }
}

mod disabled {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{resizable_panel, resizable_panel_group};

    fn pane(label: &'static str) -> View {
        view().flex_1().items_center().justify_center().p_6().child(
            text(label)
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(move || theme().foreground),
        )
    }

    fn frame() -> View {
        view()
            .w_full()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
    }

    #[component]
    pub fn ResizableDisabled() -> impl IntoElement {
        frame().h(px(160.0)).child(
            resizable_panel_group()
                .disabled(true)
                .handle_thumb(true)
                .handle_accessibility_label("Width")
                .child(
                    resizable_panel()
                        .preferred_size(px(120.0))
                        .child(pane("Fixed")),
                )
                .child(resizable_panel().child(pane("Rest"))),
        )
    }
}
