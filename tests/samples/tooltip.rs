//! The Tooltip page's examples.

samples! {
    overview: TooltipOverview,
    sides: TooltipSides,
    save: TooltipSave,
    cutTitle: TooltipCutTitle,
    delay: TooltipDelay,
    followsRest: TooltipFollowsRest,
    controlled: TooltipControlled,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{ButtonVariant, IconName, Size, button, kbd, separator, tooltip};

    const TOOLS: [(IconName, &str, &str); 4] = [
        (IconName::Plus, "New page", "mod+n"),
        (IconName::Check, "Mark done", "mod+enter"),
        (IconName::ArrowRight, "Move to…", "mod+shift+m"),
        (IconName::Trash2, "Delete", "mod+backspace"),
    ];

    #[component]
    pub fn TooltipOverview() -> impl IntoElement {
        view()
            .flex_row()
            .items_center()
            .gap_1()
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().background)
            .p_1()
            .shadow_xs()
            .children(TOOLS.map(|(icon, label, keys)| {
                button()
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .icon_only(true)
                    .icon(icon)
                    .accessibility_label(label)
                    .tooltip(
                        tooltip().child(label).child(kbd().child(key_label(keys))),
                    )
            }))
            .child(
                separator()
                    .orientation(Axis::Vertical)
                    .mx_1()
                    .h_5()
                    .self_center(),
            )
            .child(
                button()
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .icon_end(IconName::ChevronDown)
                    .child("More"),
            )
    }
}

mod sides {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, tooltip};

    const PLACEMENTS: [(Placement, &str); 4] = [
        (Placement::Top, "Top"),
        (Placement::Right, "Right"),
        (Placement::Bottom, "Bottom"),
        (Placement::Left, "Left"),
    ];

    #[component]
    pub fn TooltipSides() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(PLACEMENTS.map(|(placement, name)| {
                button()
                    .variant(ButtonVariant::Outline)
                    .tooltip(tooltip().placement(placement).child(name))
                    .child(name)
            }))
    }
}

mod save {
    use nsh_core::prelude::*;
    use nsh_ui::{button, kbd, tooltip};

    #[component]
    pub fn TooltipSave() -> impl IntoElement {
        button()
            .tooltip(
                tooltip()
                    .child("Save")
                    .child(kbd().child(key_label("mod+s"))),
            )
            .child("Save")
    }
}

mod cutTitle {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::tooltip;

    const LONG: &str = "Quarterly planning notes, including the hiring plan, \
                        the roadmap for the second half and the open questions \
                        from the offsite";

    #[component]
    pub fn TooltipCutTitle() -> impl IntoElement {
        view()
            .w_56()
            .flex_row()
            .items_center()
            .gap_2()
            .rounded_md()
            .border_1()
            .border_color(move || theme().border)
            .px_3()
            .py_2()
            .child(
                text(LONG)
                    .flex_1()
                    .truncate()
                    .text_sm()
                    .text_color(move || theme().foreground)
                    .tooltip(tooltip().placement(Placement::Top).child(LONG)),
            )
    }
}

mod delay {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, tooltip};

    #[component]
    pub fn TooltipDelay() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children([0.0, 500.0, 1000.0].map(|delay| {
                button()
                    .variant(ButtonVariant::Outline)
                    .tooltip(
                        tooltip()
                            .delay(delay)
                            .child(format!("Shown after {delay} ms")),
                    )
                    .child(format!("{delay} ms"))
            }))
    }
}

mod followsRest {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, button, tooltip};

    #[component]
    pub fn TooltipFollowsRest() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button()
                    .disabled(true)
                    .tooltip(tooltip().child("Nothing to save yet"))
                    .child("Save"),
            )
            .child(
                button()
                    .variant(ButtonVariant::Outline)
                    .tooltip(tooltip().disabled(true).child("Never shown"))
                    .child("No tooltip"),
            )
    }
}

mod controlled {
    use nsh_core::prelude::*;
    use nsh_ui::{ButtonVariant, TooltipEvent, button, tooltip};

    #[component]
    pub fn TooltipControlled() -> impl IntoElement {
        let open = signal(false);
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                view()
                    .tooltip(
                        tooltip()
                            .open(move || Some(open.get()))
                            .on_open_change(move |e: &TooltipEvent| {
                                if let TooltipEvent::OpenChange(next, _) = e {
                                    open.set(*next);
                                }
                            })
                            .child("Synced 2 minutes ago"),
                    )
                    .child(
                        button().variant(ButtonVariant::Outline).child("Status"),
                    ),
            )
            .child(
                button()
                    .variant(ButtonVariant::Ghost)
                    .on_press(move |_: &_| open.set(!open.get()))
                    .child(text(move || if open.get() { "Hide" } else { "Show" })),
            )
    }
}
