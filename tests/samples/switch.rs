//! The Switch page's examples.

samples! {
    overview: SwitchOverview,
    states: SwitchStates,
    sizes: SwitchSizes,
    mutedLabel: SwitchMutedLabel,
    labelFirst: SwitchLabelFirst,
    flags: SwitchFlags,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{BadgeVariant, badge, separator, switch};

    struct Setting {
        id: &'static str,
        title: &'static str,
        description: &'static str,
    }

    const SETTINGS: [Setting; 3] = [
        Setting {
            id: "sync",
            title: "Sync across devices",
            description: "Your settings follow you to every signed-in device.",
        },
        Setting {
            id: "updates",
            title: "Install updates automatically",
            description: "Restart when you are ready; nothing is lost.",
        },
        Setting {
            id: "beta",
            title: "Try features early",
            description: "Turn on what is still being built. It may change.",
        },
    ];

    #[component]
    pub fn SwitchOverview() -> impl IntoElement {
        let on = signal(vec!["sync", "updates"]);
        view()
            .w_full()
            .max_w(px(440.0))
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().card)
            .children(SETTINGS.into_iter().enumerate().map(|(i, s)| {
                let id = s.id;
                let beta = (id == "beta")
                    .then(|| badge().variant(BadgeVariant::Outline).child("Beta"));
                view().child((i > 0).then(separator)).child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_6()
                        .p_4()
                        .child(
                            view()
                                .flex_1()
                                .gap_1()
                                .child(
                                    view()
                                        .h_5()
                                        .flex_row()
                                        .items_center()
                                        .gap_2()
                                        .child(
                                            text(s.title)
                                                .text_sm()
                                                .font_weight(FontWeight::MEDIUM)
                                                .text_color(move || {
                                                    theme().card_foreground
                                                }),
                                        )
                                        .child(beta),
                                )
                                .child(
                                    text(s.description).text_sm().text_color(
                                        move || theme().muted_foreground,
                                    ),
                                ),
                        )
                        .child(
                            switch()
                                .checked(move || on.with(|on| on.contains(&id)))
                                .accessibility_label(s.title)
                                .on_change(move |checked: &bool| {
                                    on.update(|on| {
                                        if *checked {
                                            on.push(id);
                                        } else {
                                            on.retain(|x| *x != id);
                                        }
                                    });
                                }),
                        ),
                )
            }))
    }
}

mod states {
    use nsh_core::prelude::*;
    use nsh_ui::switch;

    struct State {
        label: &'static str,
        checked: bool,
        disabled: bool,
    }

    const STATES: [State; 4] = [
        State {
            label: "Off",
            checked: false,
            disabled: false,
        },
        State {
            label: "On",
            checked: true,
            disabled: false,
        },
        State {
            label: "Disabled",
            checked: false,
            disabled: true,
        },
        State {
            label: "Disabled, on",
            checked: true,
            disabled: true,
        },
    ];

    #[component]
    pub fn SwitchStates() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_x_10()
            .gap_y_4()
            .children(STATES.map(|s| {
                let on = signal(s.checked);
                view().child(
                    switch()
                        .checked(on)
                        .disabled(s.disabled)
                        .on_change(move |checked: &bool| on.set(*checked))
                        .child(s.label),
                )
            }))
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, switch};

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    #[component]
    pub fn SwitchSizes() -> impl IntoElement {
        let on = signal(true);
        let bluetooth = signal(false);
        view().gap_4().children(SIZES.map(|size| {
            view().flex_row().flex_wrap().items_center().gap_3().child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_8()
                    .child(
                        switch()
                            .size(size)
                            .checked(on)
                            .on_change(move |checked: &bool| on.set(*checked))
                            .child("Airplane mode"),
                    )
                    .child(
                        switch()
                            .size(size)
                            .checked(bluetooth)
                            .on_change(move |checked: &bool| {
                                bluetooth.set(*checked)
                            })
                            .child("Bluetooth"),
                    ),
            )
        }))
    }
}

mod mutedLabel {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::switch;

    #[component]
    pub fn SwitchMutedLabel() -> impl IntoElement {
        let quiet = signal(true);
        switch()
            .checked(quiet)
            .on_change(move |checked: &bool| quiet.set(*checked))
            .label_style(|s| {
                s.font_weight(FontWeight::NORMAL)
                    .text_color(move || theme().muted_foreground)
            })
            .thumb_style(|s| s.shadow_md())
            .child("Quiet hours")
    }
}

mod labelFirst {
    use nsh_core::prelude::*;
    use nsh_ui::switch;

    #[component]
    pub fn SwitchLabelFirst() -> impl IntoElement {
        let wifi = signal(true);
        switch()
            .checked(wifi)
            .on_change(move |checked: &bool| wifi.set(*checked))
            .flex_row_reverse()
            .child("Wi-Fi")
    }
}

mod flags {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, Size, badge, switch, table, table_body, table_cell,
        table_head, table_header, table_row,
    };

    const FLAGS: [(&str, &str, bool); 3] = [
        ("new-checkout", "Production", true),
        ("dark-mode-v2", "Staging", false),
        ("ai-summaries", "Preview", true),
    ];

    // The columns: a cell's own look is made of classes, which only classes
    // change.
    const NAME: &str = "pl-4";
    const ENVIRONMENT: &str = "w-28 flex-none";
    const SWITCH: &str = "w-16 flex-none items-end pr-4";

    #[component]
    pub fn SwitchFlags() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(520.0))
            .self_center()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .child(
                table()
                    .size(Size::Lg)
                    .accessibility_label("Feature flags")
                    .child(
                        table_header().child(
                            table_row()
                                .child(
                                    table_head()
                                        .app_class(Some(NAME.into()))
                                        .child("Flag"),
                                )
                                .child(
                                    table_head()
                                        .app_class(Some(ENVIRONMENT.into()))
                                        .child("Environment"),
                                )
                                .child(
                                    table_head()
                                        .app_class(Some(SWITCH.into()))
                                        .child("On"),
                                ),
                        ),
                    )
                    .child(table_body().children(FLAGS.map(|(name, env, on)| {
                        let on = signal(on);
                        table_row()
                            .child(table_cell().app_class(Some(NAME.into())).child(
                                text(name).font_family(move || {
                                    theme()
                                        .font_mono
                                        .clone()
                                        .unwrap_or("monospace".into())
                                }),
                            ))
                            .child(
                                table_cell()
                                    .app_class(Some(ENVIRONMENT.into()))
                                    .child(
                                        badge()
                                            .variant(BadgeVariant::Secondary)
                                            .child(env),
                                    ),
                            )
                            .child(
                                table_cell().app_class(Some(SWITCH.into())).child(
                                    switch()
                                        .size(Size::Sm)
                                        .checked(on)
                                        .accessibility_label(name)
                                        .on_change(move |checked: &bool| {
                                            on.set(*checked);
                                        }),
                                ),
                            )
                    }))),
            )
    }
}
