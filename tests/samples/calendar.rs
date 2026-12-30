//! The Calendar page's examples.

samples! {
    overview: CalendarOverview,
    sizes: CalendarSizes,
    dayRange: CalendarDayRange,
    inCard: CalendarInCard,
    firstDay: CalendarFirstDay,
    single: CalendarSingle,
    range: CalendarRange,
    prices: CalendarPrices,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        CalendarValue, Date, button, calendar, card, card_content,
        card_description, card_footer, card_header, card_title, chrono::NaiveDate,
    };

    #[component]
    pub fn CalendarOverview() -> impl IntoElement {
        let stay = signal(Date::Range(
            NaiveDate::from_ymd_opt(2026, 12, 20),
            NaiveDate::from_ymd_opt(2027, 1, 3),
        ));
        let range = move || stay.get().start().zip(stay.get().end());
        card()
            .app_class(Some("w-fit".into()))
            .child(
                card_header()
                    .child(card_title().child("Cabin by the lake"))
                    .child(
                        card_description()
                            .child("Pick your arrival and departure."),
                    ),
            )
            .child(
                card_content().child(
                    calendar()
                        .range(true)
                        .number_of_months(2)
                        .value(move || CalendarValue::Controlled(stay.get()))
                        .on_change(move |value: &Date| stay.set(*value)),
                ),
            )
            .child(
                card_footer()
                    .justify_between()
                    .gap_4()
                    .child(
                        view()
                            .gap_0p5()
                            .child(
                                text(move || match range() {
                                    Some((start, end)) => format!(
                                        "{} – {}",
                                        start.format("%b %-d"),
                                        end.format("%b %-d")
                                    ),
                                    None => "No dates yet".to_owned(),
                                })
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(move || theme().foreground),
                            )
                            .child(
                                text(move || match range() {
                                    Some((start, end)) => {
                                        format!(
                                            "{} nights",
                                            (end - start).num_days()
                                        )
                                    }
                                    None => "Choose two days".to_owned(),
                                })
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                            ),
                    )
                    .child(
                        button()
                            .disabled(move || range().is_none())
                            .child("Reserve"),
                    ),
            )
    }
}

mod sizes {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{Date, Size, calendar, chrono::NaiveDate};

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    #[component]
    pub fn CalendarSizes() -> impl IntoElement {
        let day = Date::Single(NaiveDate::from_ymd_opt(2026, 11, 12));
        view()
            .w_full()
            .flex_row()
            .flex_wrap()
            .items_start()
            .gap_6()
            .children(SIZES.map(|(size, name)| {
                view()
                    .gap_2()
                    .child(
                        text(name)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        calendar()
                            .rounded_lg()
                            .border_1()
                            .border_color(move || theme().border)
                            .size(size)
                            .default_value(day),
                    )
            }))
    }
}

mod dayRange {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{Date, calendar, chrono::NaiveDate};

    #[component]
    pub fn CalendarDayRange() -> impl IntoElement {
        let day = NaiveDate::from_ymd_opt(2026, 11, 18);
        calendar()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .range(true)
            .default_value(Date::Range(day, day))
    }
}

mod inCard {
    use nsh_core::prelude::*;
    use nsh_ui::{
        Date, calendar, card, card_content, card_description, card_header,
        card_title, chrono::NaiveDate,
    };

    #[component]
    pub fn CalendarInCard() -> impl IntoElement {
        card()
            .app_class(Some("w-fit".into()))
            .child(
                card_header()
                    .child(card_title().child("Publish date"))
                    .child(
                        card_description()
                            .child("The post goes live at 9:00 on this day."),
                    ),
            )
            .child(card_content().child(
                calendar().default_value(Date::Single(NaiveDate::from_ymd_opt(
                    2026, 12, 3,
                ))),
            ))
    }
}

mod firstDay {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{Date, Size, calendar, chrono::NaiveDate};

    #[component]
    pub fn CalendarFirstDay() -> impl IntoElement {
        let day = Date::Single(NaiveDate::from_ymd_opt(2026, 11, 26));
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children([0, 1].map(|first| {
                calendar()
                    .rounded_lg()
                    .border_1()
                    .border_color(move || theme().border)
                    .size(Size::Sm)
                    .first_day_of_week(Some(first))
                    .default_value(day)
            }))
    }
}

mod single {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        CalendarValue, Date, Matcher, calendar,
        chrono::{self, Datelike, NaiveDate, Weekday},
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
    pub fn CalendarSingle() -> impl IntoElement {
        let today = today();
        let day = signal(Date::Single(None));
        calendar()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .value(move || CalendarValue::Controlled(day.get()))
            .on_change(move |value: &Date| day.set(*value))
            .disabled_matcher(Some(Matcher::custom(move |date| {
                *date < today
                    || matches!(date.weekday(), Weekday::Sat | Weekday::Sun)
            })))
    }
}

mod range {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{CalendarValue, Date, calendar, chrono::NaiveDate};

    #[component]
    pub fn CalendarRange() -> impl IntoElement {
        let period = signal(Date::Range(
            NaiveDate::from_ymd_opt(2026, 11, 9),
            NaiveDate::from_ymd_opt(2026, 11, 20),
        ));
        calendar()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .range(true)
            .value(move || CalendarValue::Controlled(period.get()))
            .on_change(move |value: &Date| period.set(*value))
    }
}

mod prices {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, CalendarEntry, CalendarValue, Date, Size, badge, calendar,
        chrono::{Datelike, NaiveDate, Weekday},
    };

    fn fare(date: NaiveDate) -> &'static str {
        match date.weekday() {
            Weekday::Tue | Weekday::Wed => "$89",
            Weekday::Fri | Weekday::Sat => "$149",
            _ => "$119",
        }
    }

    #[component]
    pub fn CalendarPrices() -> impl IntoElement {
        let day = signal(Date::Single(NaiveDate::from_ymd_opt(2026, 11, 18)));
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                calendar()
                    .rounded_lg()
                    .border_1()
                    .border_color(move || theme().border)
                    .size(Size::Lg)
                    .value(move || CalendarValue::Controlled(day.get()))
                    .on_change(move |value: &Date| day.set(*value))
                    .render_item(|entry: &CalendarEntry| {
                        let date =
                            entry.date.as_deref().and_then(|d| d.parse().ok());
                        view()
                            .items_center()
                            .child(text(entry.value.to_string()))
                            .child(
                                text(date.map(fare).unwrap_or_default())
                                    .text_size(px(10.0))
                                    .line_height(px(12.0))
                                    .opacity(0.7),
                            )
                    }),
            )
            .child(
                badge()
                    .variant(BadgeVariant::Secondary)
                    .child("Lisbon, midweek from $89"),
            )
    }
}
