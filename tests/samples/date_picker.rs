//! The Date Picker page's examples.

samples! {
    overview: DatePickerOverview,
    sizes: DatePickerSizes,
    states: DatePickerStates,
    controlled: DatePickerControlled,
    range: DatePickerRange,
    confirmTime: DatePickerConfirmTime,
    hourCycle12: DatePickerHourCycle12,
    hourCycle23: DatePickerHourCycle23,
    inDialog: DatePickerInDialog,
    periodInDialog: DatePickerPeriodInDialog,
    sheet: DatePickerSheet,
    sheetApply: DatePickerSheetApply,
    period: DatePickerPeriod,
    presetsUnder: DatePickerPresetsUnder,
    analytics: DatePickerAnalytics,
    toolbar: DatePickerToolbar,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, DatePickerValue, DateTime, PickedDate, SelectItem,
        SelectValue, TimePrecision, button, chrono::NaiveDate, date_picker, input,
        label, select,
    };

    fn rooms() -> Vec<SelectItem> {
        vec![
            SelectItem::new("atlas", "Atlas (8 seats)"),
            SelectItem::new("harbor", "Harbor (4 seats)"),
            SelectItem::new("summit", "Summit (12 seats)"),
        ]
    }

    #[component]
    pub fn DatePickerOverview() -> impl IntoElement {
        let start = signal(DateTime::Single(
            NaiveDate::from_ymd_opt(2026, 12, 3)
                .and_then(|d| d.and_hms_opt(10, 0, 0)),
        ));
        let room = signal(Some(SharedString::from("harbor")));
        view()
            .w_full()
            .max_w(px(420.0))
            .gap_5()
            .child(
                view()
                    .gap_1()
                    .child(
                        text("New meeting")
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text("Everyone invited gets the time in their own zone.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(
                view().gap_2().child(label().child("Title")).child(
                    input()
                        .default_value("Quarterly planning")
                        .accessibility_label("Title"),
                ),
            )
            .child(
                view()
                    .flex_row()
                    .flex_wrap()
                    .gap_3()
                    .child(
                        view()
                            .flex_1()
                            .min_w_52()
                            .gap_2()
                            .child(label().child("Starts"))
                            .child(
                                date_picker()
                                    .w_full()
                                    .time_precision(Some(TimePrecision::Minute))
                                    .value(move || {
                                        DatePickerValue::Controlled(start.get())
                                    })
                                    .on_change(move |picked: &PickedDate| {
                                        start.set(picked.value);
                                    })
                                    .accessibility_label("Starts"),
                            ),
                    )
                    .child(
                        view()
                            .flex_1()
                            .min_w_36()
                            .max_w_44()
                            .gap_2()
                            .child(label().child("Room"))
                            .child(
                                select()
                                    .w_full()
                                    .items(rooms())
                                    .value(move || {
                                        SelectValue::Controlled(room.get())
                                    })
                                    .on_change(
                                        move |value: &Option<SharedString>| {
                                            room.set(value.clone());
                                        },
                                    )
                                    .accessibility_label("Room"),
                            ),
                    ),
            )
            .child(
                view()
                    .flex_row()
                    .justify_end()
                    .gap_2()
                    .pt_1()
                    .child(button().variant(ButtonVariant::Ghost).child("Cancel"))
                    .child(
                        button()
                            .disabled(move || start.get().start().is_none())
                            .child("Send invites"),
                    ),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{DateTime, Size, button, chrono::NaiveDate, date_picker, input};

    /// Each size with its date's and its title's names.
    const SIZES: [(Size, &str, &str); 4] = [
        (Size::Xs, "Date, xs", "Title, xs"),
        (Size::Sm, "Date, sm", "Title, sm"),
        (Size::Md, "Date, md", "Title, md"),
        (Size::Lg, "Date, lg", "Title, lg"),
    ];

    #[component]
    pub fn DatePickerSizes() -> impl IntoElement {
        let day =
            DateTime::Single(NaiveDate::from_ymd_opt(2026, 11, 26).map(Into::into));
        view().gap_4().children(SIZES.map(|(size, date, title)| {
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_3()
                .child(
                    date_picker()
                        .w_48()
                        .size(size)
                        .default_value(day)
                        .accessibility_label(date),
                )
                .child(
                    view().flex_1().min_w_32().max_w_48().child(
                        input()
                            .size(size)
                            .placeholder("Title")
                            .accessibility_label(title),
                    ),
                )
                .child(button().size(size).child("Save"))
        }))
    }
}

mod states {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{DateTime, chrono::NaiveDate, date_picker, label};

    #[derive(Default)]
    struct State {
        label: &'static str,
        note: &'static str,
        value: Option<NaiveDate>,
        invalid: bool,
        disabled: bool,
    }

    fn states() -> [State; 4] {
        [
            State {
                label: "Start date",
                note: "Placeholder",
                ..State::default()
            },
            State {
                label: "Due date",
                note: "With a value",
                value: NaiveDate::from_ymd_opt(2026, 12, 15),
                ..State::default()
            },
            State {
                label: "Delivery",
                note: "Invalid",
                invalid: true,
                ..State::default()
            },
            State {
                label: "Signed on",
                note: "Disabled",
                value: NaiveDate::from_ymd_opt(2026, 10, 2),
                disabled: true,
                ..State::default()
            },
        ]
    }

    #[component]
    pub fn DatePickerStates() -> impl IntoElement {
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .gap_x_6()
            .gap_y_6()
            .children(states().map(|s| {
                view()
                    .flex_1()
                    .min_w_44()
                    .gap_2()
                    .child(label().disabled(s.disabled).child(s.label))
                    .child(
                        date_picker()
                            .w_full()
                            .default_value(DateTime::Single(
                                s.value.map(Into::into),
                            ))
                            .invalid(s.invalid)
                            .disabled(s.disabled)
                            .accessibility_label(s.label),
                    )
                    .child(if s.invalid {
                        text("Pick a delivery day.")
                            .text_xs()
                            .text_color(move || theme().destructive)
                    } else {
                        text(s.note)
                            .text_xs()
                            .text_color(move || theme().muted_foreground)
                    })
            }))
    }
}

mod controlled {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        DatePickerValue, DateTime, PickedDate, chrono::NaiveDate, date_picker,
    };

    #[component]
    pub fn DatePickerControlled() -> impl IntoElement {
        let date = signal(DateTime::Single(
            NaiveDate::from_ymd_opt(2026, 12, 15).map(Into::into),
        ));
        view()
            .w_full()
            .max_w_64()
            .gap_2()
            .child(
                date_picker()
                    .w_full()
                    .cleanable(true)
                    .value(move || DatePickerValue::Controlled(date.get()))
                    .on_change(move |picked: &PickedDate| date.set(picked.value))
                    .placeholder("Pick a date")
                    .accessibility_label("Date, with a clear button"),
            )
            .child(
                text(move || match date.get().format("%Y-%m-%d") {
                    Some(date) => format!("value: {date}"),
                    None => "value: null".to_owned(),
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod range {
    use nsh_core::prelude::*;
    use nsh_ui::{DateTime, chrono::NaiveDate, date_picker};

    #[component]
    pub fn DatePickerRange() -> impl IntoElement {
        let period = DateTime::Range(
            NaiveDate::from_ymd_opt(2026, 12, 14).map(Into::into),
            NaiveDate::from_ymd_opt(2026, 12, 16).map(Into::into),
        );
        date_picker()
            .w_64()
            .cleanable(true)
            .confirm(true)
            .range(true)
            .default_value(period)
            .accessibility_label("Period, with a clear button")
    }
}

mod confirmTime {
    use nsh_core::prelude::*;
    use nsh_ui::{DateTime, TimePrecision, chrono::NaiveDate, date_picker};

    #[component]
    pub fn DatePickerConfirmTime() -> impl IntoElement {
        let time = DateTime::Single(
            NaiveDate::from_ymd_opt(2026, 11, 26)
                .and_then(|d| d.and_hms_opt(14, 30, 0)),
        );
        date_picker()
            .w_64()
            .confirm(true)
            .time_precision(Some(TimePrecision::Minute))
            .default_value(time)
            .accessibility_label("Publish at")
    }
}

mod hourCycle12 {
    use nsh_core::prelude::*;
    use nsh_ui::{
        DateTime, HourCycle, TimePrecision, chrono::NaiveDate, date_picker,
    };

    #[component]
    pub fn DatePickerHourCycle12() -> impl IntoElement {
        let time = DateTime::Single(
            NaiveDate::from_ymd_opt(2026, 11, 26)
                .and_then(|d| d.and_hms_opt(14, 30, 0)),
        );
        date_picker()
            .w_64()
            .time_precision(Some(TimePrecision::Minute))
            .hour_cycle(Some(HourCycle::H12))
            .default_value(time)
            .accessibility_label("Reminder")
    }
}

mod hourCycle23 {
    use nsh_core::prelude::*;
    use nsh_ui::{
        DateTime, HourCycle, TimePrecision, chrono::NaiveDate, date_picker,
    };

    #[component]
    pub fn DatePickerHourCycle23() -> impl IntoElement {
        let time = DateTime::Single(
            NaiveDate::from_ymd_opt(2026, 11, 26)
                .and_then(|d| d.and_hms_opt(9, 5, 30)),
        );
        date_picker()
            .w_64()
            .time_precision(Some(TimePrecision::Second))
            .hour_cycle(Some(HourCycle::H23))
            .date_format("%Y-%m-%d")
            .default_value(time)
            .accessibility_label("Log from")
    }
}

mod inDialog {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, DateTime, button, chrono::NaiveDate, date_picker, dialog,
        dialog_close, dialog_content, dialog_footer, dialog_header, dialog_title,
    };

    #[component]
    pub fn DatePickerInDialog() -> impl IntoElement {
        let deadline =
            DateTime::Single(NaiveDate::from_ymd_opt(2026, 11, 20).map(Into::into));
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Move the deadline"),
            )
            .child(
                dialog_content()
                    .style(|s| s.max_w(px(384.0)))
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Move the deadline")),
                    )
                    .child(
                        date_picker()
                            .w_full()
                            .default_value(deadline)
                            .accessibility_label("Deadline in a dialog"),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .child("Move"),
                            ),
                    ),
            )
    }
}

mod periodInDialog {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, DateTime, button, chrono::NaiveDate, date_picker, dialog,
        dialog_close, dialog_content, dialog_footer, dialog_header, dialog_title,
    };

    #[component]
    pub fn DatePickerPeriodInDialog() -> impl IntoElement {
        let period = DateTime::Range(
            NaiveDate::from_ymd_opt(2026, 11, 2).map(Into::into),
            NaiveDate::from_ymd_opt(2026, 11, 8).map(Into::into),
        );
        dialog()
            .trigger(
                button()
                    .variant(ButtonVariant::Outline)
                    .child("Filter by period"),
            )
            .child(
                dialog_content()
                    .style(|s| s.max_w(px(384.0)))
                    .child(
                        dialog_header()
                            .child(dialog_title().child("Filter by period")),
                    )
                    .child(
                        date_picker()
                            .w_full()
                            .range(true)
                            .confirm(true)
                            .default_value(period)
                            .accessibility_label("Period in a dialog"),
                    )
                    .child(
                        dialog_footer()
                            .child(dialog_close().child("Cancel"))
                            .child(
                                dialog_close()
                                    .variant(ButtonVariant::Default)
                                    .child("Filter"),
                            ),
                    ),
            )
    }
}

mod sheet {
    use nsh_core::prelude::*;
    use nsh_ui::{
        DateTime, ScopeTokens, chrono::NaiveDate, date_picker, theme_scope,
    };

    #[component]
    pub fn DatePickerSheet() -> impl IntoElement {
        let day =
            DateTime::Single(NaiveDate::from_ymd_opt(2026, 11, 26).map(Into::into));
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("menu-list-presentation", 2)
                    .set("menu-sheet-header-visible", 1)
                    .set("menu-sheet-close-button-visible", 1)
                    .set("menu-sheet-grabber-visible", 1)
                    .set("menu-sheet-title-font-size", "24px")
                    .set("menu-sheet-title-font-weight", 600),
            )
            .child(
                date_picker()
                    .w_48()
                    .default_value(day)
                    .sheet_title("Delivery date")
                    .accessibility_label("Delivery"),
            )
    }
}

mod sheetApply {
    use nsh_core::prelude::*;
    use nsh_ui::{
        DateTime, ScopeTokens, chrono::NaiveDate, date_picker, theme_scope,
    };

    #[component]
    pub fn DatePickerSheetApply() -> impl IntoElement {
        let period = DateTime::Range(
            NaiveDate::from_ymd_opt(2026, 11, 2).map(Into::into),
            NaiveDate::from_ymd_opt(2026, 11, 8).map(Into::into),
        );
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("menu-list-presentation", 2)
                    .set("menu-sheet-header-visible", 1)
                    .set("menu-sheet-close-button-visible", 1),
            )
            .child(
                date_picker()
                    .w_64()
                    .range(true)
                    .confirm(true)
                    .default_value(period)
                    .accessibility_label("Stay"),
            )
    }
}

mod period {
    use nsh_core::prelude::*;
    use nsh_ui::{
        DatePickerValue, DateRangePreset, DateTime, Matcher, PickedDate,
        chrono::{self, Days, NaiveDate},
        date_picker,
    };

    fn today() -> NaiveDate {
        let ms = nsh_core::time::unix_ms() as i64;
        let now = chrono::DateTime::from_timestamp_millis(ms).unwrap_or_default();
        // `chrono` has no local time on the web: today is UTC's there.
        #[cfg(not(target_arch = "wasm32"))]
        let now = now.with_timezone(&chrono::Local);
        now.date_naive()
    }

    #[component]
    pub fn DatePickerPeriod() -> impl IntoElement {
        let today = today();
        let next = |days| today + Days::new(days);
        let period = signal(DateTime::from((next(7), next(20))));
        date_picker()
            .w(px(300.0))
            .range(true)
            .number_of_months(2)
            .value(move || DatePickerValue::Controlled(period.get()))
            .on_change(move |picked: &PickedDate| period.set(picked.value))
            .presets(vec![
                DateRangePreset::single("Today", today),
                DateRangePreset::range("Next 7 days", today, next(6)),
                DateRangePreset::range("Next 14 days", today, next(13)),
                DateRangePreset::range("Next 30 days", today, next(29)),
            ])
            .disabled_matcher(Some(Matcher::interval(Some(today), None)))
            .accessibility_label("Report period")
    }
}

mod presetsUnder {
    use nsh_core::{element::Placement, prelude::*};
    use nsh_ui::{
        DateRangePreset,
        chrono::{self, NaiveDate},
        date_picker,
    };

    fn today() -> NaiveDate {
        let ms = nsh_core::time::unix_ms() as i64;
        let now = chrono::DateTime::from_timestamp_millis(ms).unwrap_or_default();
        // `chrono` has no local time on the web: today is UTC's there.
        #[cfg(not(target_arch = "wasm32"))]
        let now = now.with_timezone(&chrono::Local);
        now.date_naive()
    }

    #[component]
    pub fn DatePickerPresetsUnder() -> impl IntoElement {
        date_picker()
            .w_64()
            .presets(vec![DateRangePreset::single("Today", today())])
            .presets_placement(Placement::Bottom)
            .accessibility_label("Invoice date")
    }
}

mod analytics {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        DatePickerValue, DateRangePreset, DateTime, Matcher, PickedDate,
        chrono::{self, Datelike, Days, Months, NaiveDate},
        date_picker,
    };

    fn presets(today: NaiveDate) -> Vec<DateRangePreset> {
        let last = |days| today - Days::new(days);
        let month = today - Days::new(today.day0().into());
        let year = today - Days::new(today.ordinal0().into());
        vec![
            DateRangePreset::range("Today", today, today),
            DateRangePreset::range("Last 7 days", last(6), today),
            DateRangePreset::range("Last 30 days", last(29), today),
            DateRangePreset::range(
                "Last month",
                month - Months::new(1),
                month - Days::new(1),
            ),
            DateRangePreset::range("This month", month, today),
            DateRangePreset::range("Year to date", year, today),
        ]
    }

    fn today() -> NaiveDate {
        let ms = nsh_core::time::unix_ms() as i64;
        let now = chrono::DateTime::from_timestamp_millis(ms).unwrap_or_default();
        // `chrono` has no local time on the web: today is UTC's there.
        #[cfg(not(target_arch = "wasm32"))]
        let now = now.with_timezone(&chrono::Local);
        now.date_naive()
    }

    #[component]
    pub fn DatePickerAnalytics() -> impl IntoElement {
        let today = today();
        let period = signal(DateTime::from((today - Days::new(29), today)));
        view()
            .w_full()
            .max_w(px(560.0))
            .gap_4()
            .rounded_xl()
            .border_1()
            .border_color(move || theme().border)
            .bg(move || theme().card)
            .p_5()
            .child(
                view()
                    .flex_row()
                    .items_start()
                    .justify_between()
                    .gap_4()
                    .flex_wrap()
                    .child(
                        view()
                            .gap_1()
                            .child(
                                text("Revenue")
                                    .text_sm()
                                    .text_color(move || theme().muted_foreground),
                            )
                            .child(
                                text("$48,210.00")
                                    .text_2xl()
                                    .font_weight(FontWeight::SEMIBOLD)
                                    .text_color(move || theme().foreground),
                            ),
                    )
                    .child(
                        date_picker()
                            .w(px(260.0))
                            .range(true)
                            .confirm(true)
                            .number_of_months(2)
                            .value(move || {
                                DatePickerValue::Controlled(period.get())
                            })
                            .on_change(move |picked: &PickedDate| {
                                period.set(picked.value);
                            })
                            .presets(presets(today))
                            .disabled_matcher(Some(Matcher::interval(
                                None,
                                Some(today),
                            )))
                            .accessibility_label("Report period"),
                    ),
            )
            .child(
                text(move || match period.get().start().zip(period.get().end()) {
                    Some((start, end)) => {
                        format!("Showing {} to {}", start.date(), end.date())
                    }
                    None => "No period".to_owned(),
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod toolbar {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, DatePickerValue, DateTime, IconName, PickedDate, Size,
        button, chrono::NaiveDate, date_picker,
    };

    #[component]
    pub fn DatePickerToolbar() -> impl IntoElement {
        let day = signal(DateTime::Single(
            NaiveDate::from_ymd_opt(2026, 11, 26).map(Into::into),
        ));
        view()
            .flex_row()
            .items_center()
            .gap_1()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .p_1()
            .child(
                button()
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .child("Today"),
            )
            .child(
                date_picker()
                    .value(move || DatePickerValue::Controlled(day.get()))
                    .on_change(move |picked: &PickedDate| day.set(picked.value))
                    .accessibility_label("Jump to date")
                    .trigger(
                        button()
                            .variant(ButtonVariant::Ghost)
                            .size(Size::Sm)
                            .icon_only(true)
                            .icon(IconName::Calendar)
                            .accessibility_label("Jump to date"),
                    ),
            )
            .child(
                text(move || day.get().format("%Y-%m-%d").unwrap_or_default())
                    .px_2()
                    .text_sm()
                    .text_color(move || theme().foreground),
            )
    }
}
