// Generated from `../pages/calendar.tsx` and `tests/samples/calendar.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Calendar,
  type CalendarValue,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-ui";

function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function nights(start: string, end: string): number {
  return Math.round(
    (fromIsoDate(end).getTime() - fromIsoDate(start).getTime()) / 86_400_000,
  );
}

function short(s: string): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const d = fromIsoDate(s);
  return \`\${months[d.getMonth()]} \${d.getDate()}\`;
}

export function CalendarOverview() {
  const stay = signal<CalendarValue>(["2026-12-20", "2027-01-03"]);
  const range = () => {
    const v = stay();
    return Array.isArray(v) && v[0] && v[1] ? { start: v[0], end: v[1] } : null;
  };
  return (
    <Card class="w-fit">
      <CardHeader>
        <CardTitle>
          <Text>Cabin by the lake</Text>
        </CardTitle>
        <CardDescription>
          <Text>Pick your arrival and departure.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar
          range
          numberOfMonths={2}
          value={stay()}
          onChange={(e) => stay.set(e.value)}
        />
      </CardContent>
      <CardFooter class="justify-between gap-4">
        <View class="gap-0.5">
          <Text class="text-sm font-medium text-foreground">
            {range()
              ? \`\${short(range()!.start)} – \${short(range()!.end)}\`
              : "No dates yet"}
          </Text>
          <Text class="text-sm text-muted-foreground">
            {range()
              ? \`\${nights(range()!.start, range()!.end)} nights\`
              : "Choose two days"}
          </Text>
        </View>
        <Button disabled={!range()}>
          <Text>Reserve</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Calendar, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function CalendarSizes() {
  return (
    <View class="w-full flex-row flex-wrap items-start gap-6">
      {sizes.map((size) => (
        <View class="gap-2">
          <Text class="text-xs text-muted-foreground">{size}</Text>
          <Calendar
            class="rounded-lg border border-border"
            size={size}
            defaultValue="2026-11-12"
          />
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  dayRange: {
    tsx: `import { Calendar } from "nsh-ui";

export function CalendarDayRange() {
  return (
    <Calendar
      class="rounded-lg border border-border"
      range
      defaultValue={["2026-11-18", "2026-11-18"]}
    />
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  inCard: {
    tsx: `import { Text } from "nsh";
import {
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-ui";

export function CalendarInCard() {
  return (
    <Card class="w-fit">
      <CardHeader>
        <CardTitle>
          <Text>Publish date</Text>
        </CardTitle>
        <CardDescription>
          <Text>The post goes live at 9:00 on this day.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Calendar defaultValue="2026-12-03" />
      </CardContent>
    </Card>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  firstDay: {
    tsx: `import { View } from "nsh";
import { Calendar } from "nsh-ui";

export function CalendarFirstDay() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {[0, 1].map((first) => (
        <Calendar
          class="rounded-lg border border-border"
          size="sm"
          firstDayOfWeek={first}
          defaultValue="2026-11-26"
        />
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  single: {
    tsx: `import { signal } from "nsh";
import { Calendar, type CalendarValue } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function CalendarSingle() {
  const today = isoDate(new Date());
  const day = signal<CalendarValue>(null);
  return (
    <Calendar
      class="rounded-lg border border-border"
      value={day()}
      onChange={(e) => day.set(e.value)}
      disabledMatcher={(date) =>
        date < today || [0, 6].includes(fromIsoDate(date).getDay())
      }
    />
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    CalendarValue, Date, Matcher, calendar,
    chrono::{self, Datelike, NaiveDate, Weekday},
};

fn today() -> NaiveDate {
    let ms = nsh_core::time::unix_ms() as i64;
    let now = chrono::DateTime::from_timestamp_millis(ms).unwrap_or_default();
    // \`chrono\` has no local time on the web: today is UTC's there.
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
}`,
  },

  range: {
    tsx: `import { signal } from "nsh";
import { Calendar, type CalendarValue } from "nsh-ui";

export function CalendarRange() {
  const period = signal<CalendarValue>(["2026-11-09", "2026-11-20"]);
  return (
    <Calendar
      class="rounded-lg border border-border"
      range
      value={period()}
      onChange={(e) => period.set(e.value)}
    />
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  prices: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, Calendar, type CalendarValue } from "nsh-ui";

function fromIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function CalendarPrices() {
  const day = signal<CalendarValue>("2026-11-18");
  const fare = (iso: string | null | undefined) => {
    if (!iso) return "";
    const weekday = fromIsoDate(iso).getDay();
    return weekday === 2 || weekday === 3
      ? "$89"
      : weekday === 5 || weekday === 6
        ? "$149"
        : "$119";
  };
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Calendar
        class="rounded-lg border border-border"
        size="lg"
        value={day()}
        onChange={(e) => day.set(e.value)}
        renderItem={(entry) => (
          <View class="items-center">
            <Text>{String(entry.value)}</Text>
            <Text class="text-[10px] leading-3 opacity-70">
              {fare(entry.date)}
            </Text>
          </View>
        )}
      />
      <Badge variant="secondary">
        <Text>Lisbon, midweek from $89</Text>
      </Badge>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },
};
