//! The Time field page's examples.

samples! {
    overview: TimeFieldOverview,
    sizes: TimeFieldSizes,
    hourCycle23: TimeFieldHourCycle23,
    hourCycle12: TimeFieldHourCycle12,
    seconds: TimeFieldSeconds,
    states: TimeFieldStates,
    range: TimeFieldRange,
    light: TimeFieldLight,
    dark: TimeFieldDark,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, TimeOfDay, button, chrono::NaiveTime, field,
        field_description, field_label, time_field,
    };

    #[component]
    pub fn TimeFieldOverview() -> impl IntoElement {
        let half_past_eight =
            TimeOfDay(NaiveTime::from_hms_opt(8, 30, 0).unwrap_or_default());
        let time = signal(half_past_eight);
        view()
            .w_full()
            .max_w_80()
            .gap_4()
            .child(
                field()
                    .child(field_label().child("Daily reminder"))
                    .child(
                        time_field()
                            .value(move || Some(time.get()))
                            .on_change(move |value: &TimeOfDay| time.set(*value))
                            .accessibility_label("Daily reminder"),
                    )
                    .child(field_description().child(text(move || {
                        format!("Every day at {}.", time.get().0.format("%H:%M"))
                    }))),
            )
            .child(
                view()
                    .flex_row()
                    .gap_2()
                    .child(button().child("Save"))
                    .child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .on_press(move |_: &_| time.set(half_past_eight))
                            .child("Reset"),
                    ),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, HourCycle, Size, button, chrono::NaiveTime, input,
        time_field,
    };

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    #[component]
    pub fn TimeFieldSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|size| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    time_field()
                        .size(size)
                        .default_value(
                            NaiveTime::from_hms_opt(9, 30, 0).unwrap_or_default(),
                        )
                        .hour_cycle(HourCycle::H23)
                        .accessibility_label(format!("Time, {}", size.as_str())),
                )
                .child(
                    view().flex_1().min_w_32().max_w_48().child(
                        input()
                            .size(size)
                            .placeholder("Title")
                            .accessibility_label(format!(
                                "Title, {}",
                                size.as_str()
                            )),
                    ),
                )
                .child(
                    button()
                        .size(size)
                        .variant(ButtonVariant::Outline)
                        .child("Add"),
                )
        }))
    }
}

mod hourCycle23 {
    use nsh_core::prelude::*;
    use nsh_ui::{HourCycle, chrono::NaiveTime, time_field};

    #[component]
    pub fn TimeFieldHourCycle23() -> impl IntoElement {
        time_field()
            .default_value(NaiveTime::from_hms_opt(18, 45, 0).unwrap_or_default())
            .hour_cycle(HourCycle::H23)
            .accessibility_label("24-hour")
    }
}

mod hourCycle12 {
    use nsh_core::prelude::*;
    use nsh_ui::{HourCycle, chrono::NaiveTime, time_field};

    #[component]
    pub fn TimeFieldHourCycle12() -> impl IntoElement {
        time_field()
            .default_value(NaiveTime::from_hms_opt(18, 45, 0).unwrap_or_default())
            .hour_cycle(HourCycle::H12)
            .accessibility_label("12-hour")
    }
}

mod seconds {
    use nsh_core::prelude::*;
    use nsh_ui::{HourCycle, TimePrecision, chrono::NaiveTime, time_field};

    #[component]
    pub fn TimeFieldSeconds() -> impl IntoElement {
        time_field()
            .default_value(NaiveTime::from_hms_opt(0, 5, 30).unwrap_or_default())
            .precision(TimePrecision::Second)
            .hour_cycle(HourCycle::H23)
            .accessibility_label("Interval")
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{HourCycle, chrono::NaiveTime, label, time_field};

    struct State {
        label: &'static str,
        note: &'static str,
        value: (u32, u32),
        invalid: bool,
        disabled: bool,
    }

    const STATES: [State; 3] = [
        State {
            label: "Starts",
            note: "At rest",
            value: (9, 30),
            invalid: false,
            disabled: false,
        },
        State {
            label: "Ends",
            note: "Invalid",
            value: (8, 15),
            invalid: true,
            disabled: false,
        },
        State {
            label: "Lunch",
            note: "Disabled",
            value: (12, 0),
            invalid: false,
            disabled: true,
        },
    ];

    #[component]
    pub fn TimeFieldStates() -> impl IntoElement {
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_x_8()
            .gap_y_6()
            .children(STATES.map(|s| {
                let (hour, minute) = s.value;
                view()
                    .min_w_40()
                    .gap_2()
                    .child(label().disabled(s.disabled).child(s.label))
                    .child(
                        time_field()
                            .default_value(
                                NaiveTime::from_hms_opt(hour, minute, 0)
                                    .unwrap_or_default(),
                            )
                            .hour_cycle(HourCycle::H23)
                            .invalid(s.invalid)
                            .disabled(s.disabled)
                            .accessibility_label(s.label),
                    )
                    .child(
                        text(s.note)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
            }))
    }
}

mod range {
    use nsh_core::prelude::*;
    use nsh_ui::{
        HourCycle, TimeOfDay, chrono::NaiveTime, field, field_description,
        field_error, field_label, time_field,
    };

    fn at(hour: u32, minute: u32) -> TimeOfDay {
        TimeOfDay(NaiveTime::from_hms_opt(hour, minute, 0).unwrap_or_default())
    }

    #[component]
    pub fn TimeFieldRange() -> impl IntoElement {
        let opens = signal(at(7, 30));
        let early = move || opens.get().0 < at(8, 0).0;
        view().w_full().max_w_80().child(
            field()
                .invalid(early)
                .child(field_label().child("Opens at"))
                .child(
                    time_field()
                        .value(move || Some(opens.get()))
                        .min(at(6, 0))
                        .max(at(12, 0))
                        .hour_cycle(HourCycle::H23)
                        .on_change(move |value: &TimeOfDay| opens.set(*value))
                        .accessibility_label("Opens at"),
                )
                .child(
                    field_description().child("Between 6 and 12 in the morning."),
                )
                .child(field_error().child(when(early, || text("Not before 8.")))),
        )
    }
}

mod light {
    use nsh_core::prelude::*;
    use nsh_ui::{
        HourCycle, ThemeAppearance, chrono::NaiveTime, theme_scope, time_field,
    };

    fn sample() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .gap_3()
            .child(
                time_field()
                    .default_value(
                        NaiveTime::from_hms_opt(9, 30, 0).unwrap_or_default(),
                    )
                    .hour_cycle(HourCycle::H12)
                    .accessibility_label("Sample"),
            )
            .child(
                time_field()
                    .default_value(
                        NaiveTime::from_hms_opt(21, 5, 0).unwrap_or_default(),
                    )
                    .hour_cycle(HourCycle::H23)
                    .invalid(true)
                    .accessibility_label("Sample, invalid"),
            )
            .child(
                time_field()
                    .default_value(
                        NaiveTime::from_hms_opt(12, 0, 0).unwrap_or_default(),
                    )
                    .hour_cycle(HourCycle::H23)
                    .disabled(true)
                    .accessibility_label("Sample, disabled"),
            )
    }

    #[component]
    pub fn TimeFieldLight() -> impl IntoElement {
        theme_scope()
            .appearance(ThemeAppearance::Light)
            .surface(true)
            .rounded_lg()
            .p_6()
            .gap_3()
            .child(sample())
    }
}

mod dark {
    use nsh_core::prelude::*;
    use nsh_ui::{
        HourCycle, ThemeAppearance, chrono::NaiveTime, theme_scope, time_field,
    };

    fn sample() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .gap_3()
            .child(
                time_field()
                    .default_value(
                        NaiveTime::from_hms_opt(9, 30, 0).unwrap_or_default(),
                    )
                    .hour_cycle(HourCycle::H12)
                    .accessibility_label("Sample"),
            )
            .child(
                time_field()
                    .default_value(
                        NaiveTime::from_hms_opt(21, 5, 0).unwrap_or_default(),
                    )
                    .hour_cycle(HourCycle::H23)
                    .invalid(true)
                    .accessibility_label("Sample, invalid"),
            )
            .child(
                time_field()
                    .default_value(
                        NaiveTime::from_hms_opt(12, 0, 0).unwrap_or_default(),
                    )
                    .hour_cycle(HourCycle::H23)
                    .disabled(true)
                    .accessibility_label("Sample, disabled"),
            )
    }

    #[component]
    pub fn TimeFieldDark() -> impl IntoElement {
        theme_scope()
            .appearance(ThemeAppearance::Dark)
            .surface(true)
            .rounded_lg()
            .p_6()
            .gap_3()
            .child(sample())
    }
}
