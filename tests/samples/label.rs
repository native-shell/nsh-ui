//! The Label page's examples.

samples! {
    overview: LabelOverview,
    withElements: LabelWithElements,
    lineHeight: LabelLineHeight,
    locked: LabelLocked,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{Input, Textarea, input, label, textarea};

    #[component]
    pub fn LabelOverview() -> impl IntoElement {
        let name = component_ref::<Input>();
        let slug = component_ref::<Input>();
        let about = component_ref::<Textarea>();
        view()
            .w_full()
            .max_w(px(400.0))
            .gap_5()
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(name).child("Project name"))
                    .child(
                        input()
                            .component_ref(&name)
                            .placeholder("Acme Web")
                            .accessibility_label("Project name"),
                    ),
            )
            .child(
                view()
                    .gap_2()
                    .child(
                        label().html_for(slug).child("Address").child(
                            text("acme.app/")
                                .font_weight(FontWeight::NORMAL)
                                .text_color(move || theme().muted_foreground),
                        ),
                    )
                    .child(
                        input()
                            .component_ref(&slug)
                            .placeholder("acme-web")
                            .auto_capitalize(AutoCapitalize::None)
                            .accessibility_label("Address"),
                    ),
            )
            .child(
                view()
                    .gap_2()
                    .child(label().html_for(about).child("Description"))
                    .child(
                        textarea()
                            .component_ref(&about)
                            .placeholder("What the project is for")
                            .accessibility_label("Description"),
                    ),
            )
            .child(
                text("Press a label: its field takes the focus.")
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
    }
}

mod withElements {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{BadgeVariant, IconName, badge, icon, label};

    #[component]
    pub fn LabelWithElements() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_10()
            .child(
                label()
                    .child(icon().name(IconName::Plus))
                    .child("New project"),
            )
            .child(
                label().child("API key").child(
                    text("(optional)")
                        .font_weight(FontWeight::NORMAL)
                        .text_color(move || theme().muted_foreground),
                ),
            )
            .child(
                label()
                    .child("Webhooks")
                    .child(badge().variant(BadgeVariant::Secondary).child("Beta")),
            )
    }
}

mod lineHeight {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::label;

    const LINE_HEIGHT_SAMPLES: [&str; 3] =
        ["Typography gjpqy", "显示名称", "表示名 · 표시 이름"];

    #[component]
    pub fn LabelLineHeight() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_10()
            .children(
                LINE_HEIGHT_SAMPLES.map(|t| {
                    view().bg(move || theme().muted).child(label().child(t))
                }),
            )
    }
}

mod locked {
    use nsh_core::prelude::*;
    use nsh_ui::{Input, Size, input, label, switch};

    #[component]
    pub fn LabelLocked() -> impl IntoElement {
        let locked = signal(true);
        let field = component_ref::<Input>();
        view()
            .items_center()
            .gap_4()
            .child(
                view()
                    .w_full()
                    .max_w_72()
                    .gap_2()
                    .child(
                        label()
                            .html_for(field)
                            .disabled(locked)
                            .child("Account ID"),
                    )
                    .child(
                        input()
                            .component_ref(&field)
                            .disabled(locked)
                            .default_value("ACC-20931")
                            .accessibility_label("Account ID"),
                    ),
            )
            .child(
                switch()
                    .checked(move || !locked.get())
                    .on_change(move |checked: &bool| locked.set(!checked))
                    .size(Size::Sm)
                    .child("Allow editing"),
            )
    }
}
