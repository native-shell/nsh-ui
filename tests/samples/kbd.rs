//! The Kbd page's examples.

samples! {
    overview: KbdOverview,
    keys: KbdKeys,
    chord: KbdChord,
    platform: KbdPlatform,
    inButton: KbdInButton,
    inTooltip: KbdInTooltip,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{kbd, kbd_group, separator};

    const COMMANDS: [(&str, &[(&str, &str)]); 2] = [
        (
            "Files",
            &[("New file", "mod+n"), ("Open…", "mod+o"), ("Save", "mod+s")],
        ),
        (
            "View",
            &[
                ("Toggle sidebar", "mod+b"),
                ("Command palette", "mod+shift+p"),
            ],
        ),
    ];

    fn key_caps(combo: &str) -> Vec<String> {
        key_label(combo)
            .split_inclusive(['⌘', '⇧', '⌥', '⌃'])
            .flat_map(|keys| keys.split('+'))
            .filter(|key| !key.is_empty())
            .map(str::to_owned)
            .collect()
    }

    fn shortcut(keys: &str) -> impl IntoElement {
        kbd_group().children(key_caps(keys).into_iter().map(|key| kbd().child(key)))
    }

    #[component]
    pub fn KbdOverview() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(380.0))
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().popover)
            .shadow_md()
            .child(
                view()
                    .h_11()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .border_b_1()
                    .border_color(move || theme().border)
                    .px_3()
                    .child(
                        icon(Lucide::Search)
                            .size(px(16.0))
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        text("Type a command or search…")
                            .flex_1()
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(kbd().child("Esc")),
            )
            .child(view().p_1().children(COMMANDS.iter().enumerate().map(
                |(i, (group, items))| {
                    view()
                        .child((i > 0).then(|| separator().my_1()))
                        .child(
                            text(*group)
                                .px_2()
                                .pb_1()
                                .pt_2()
                                .text_xs()
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(move || theme().muted_foreground),
                        )
                        .children(items.iter().enumerate().map(
                            move |(j, (label, keys))| {
                                let first = i == 0 && j == 0;
                                view()
                                    .h_8()
                                    .flex_row()
                                    .items_center()
                                    .justify_between()
                                    .rounded_sm()
                                    .px_2()
                                    .when(first, |row| {
                                        row.bg(move || theme().accent)
                                    })
                                    .child(text(*label).text_sm().text_color(
                                        move || {
                                            if first {
                                                theme().accent_foreground
                                            } else {
                                                theme().popover_foreground
                                            }
                                        },
                                    ))
                                    .child(shortcut(keys))
                            },
                        ))
                },
            )))
    }
}

mod keys {
    use nsh_core::prelude::*;
    use nsh_ui::kbd;

    const KEYS: [&str; 8] = ["⌘", "⇧", "⌥", "⌃", "Esc", "Enter", "Tab", "←"];

    #[component]
    pub fn KbdKeys() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children(KEYS.map(|key| kbd().child(key)))
    }
}

mod chord {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{kbd, kbd_group};

    #[component]
    pub fn KbdChord() -> impl IntoElement {
        kbd_group()
            .child(kbd().child("Ctrl"))
            .child(
                text("+")
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
            )
            .child(kbd().child("B"))
    }
}

mod platform {
    use nsh_core::prelude::*;
    use nsh_ui::{kbd, kbd_group};

    fn key_caps(combo: &str) -> Vec<String> {
        key_label(combo)
            .split_inclusive(['⌘', '⇧', '⌥', '⌃'])
            .flat_map(|keys| keys.split('+'))
            .filter(|key| !key.is_empty())
            .map(str::to_owned)
            .collect()
    }

    fn shortcut(keys: &str) -> impl IntoElement {
        kbd_group().children(key_caps(keys).into_iter().map(|key| kbd().child(key)))
    }

    #[component]
    pub fn KbdPlatform() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_6()
            .child(shortcut("mod+k"))
            .child(shortcut("mod+shift+p"))
            .child(shortcut("alt+enter"))
    }
}

mod inButton {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{ButtonVariant, button, kbd};

    #[component]
    pub fn KbdInButton() -> impl IntoElement {
        button()
            .variant(ButtonVariant::Outline)
            .w_72()
            .justify_between()
            .child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(
                        icon(Lucide::Search)
                            .size(px(14.0))
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        text("Search documentation…")
                            .font_weight(FontWeight::NORMAL)
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(kbd().child(key_label("mod+k")))
    }
}

mod inTooltip {
    use nsh_core::prelude::*;
    use nsh_ui::{button, kbd, tooltip};

    #[component]
    pub fn KbdInTooltip() -> impl IntoElement {
        view()
            .tooltip(
                tooltip()
                    .child("Save")
                    .child(kbd().child(key_label("mod+s"))),
            )
            .child(button().child("Save"))
    }
}
