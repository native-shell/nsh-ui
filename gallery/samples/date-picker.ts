// Generated from `../pages/date-picker.tsx` and `tests/samples/date_picker.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  DatePicker,
  type DatePickerValue,
  Input,
  Label,
  Select,
  type SelectItem,
} from "nsh-ui";

const rooms: SelectItem[] = [
  { value: "atlas", title: "Atlas (8 seats)" },
  { value: "harbor", title: "Harbor (4 seats)" },
  { value: "summit", title: "Summit (12 seats)" },
];

export function DatePickerOverview() {
  const start = signal<DatePickerValue>("2026-12-03T10:00");
  const room = signal<string | null>("harbor");
  return (
    <View class="w-full sm:max-w-[420px] gap-5">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">New meeting</Text>
        <Text class="text-sm text-muted-foreground">
          Everyone invited gets the time in their own zone.
        </Text>
      </View>
      <View class="gap-2">
        <Label>
          <Text>Title</Text>
        </Label>
        <Input defaultValue="Quarterly planning" accessibilityLabel="Title" />
      </View>
      <View class="flex-row flex-wrap gap-3">
        <View class="flex-1 min-w-52 gap-2">
          <Label>
            <Text>Starts</Text>
          </Label>
          <DatePicker
            class="w-full"
            timePrecision="minute"
            value={start()}
            onChange={(e) => start.set(e.value)}
            accessibilityLabel="Starts"
          />
        </View>
        <View class="flex-1 min-w-36 sm:max-w-44 gap-2">
          <Label>
            <Text>Room</Text>
          </Label>
          <Select
            class="w-full"
            items={rooms}
            value={room()}
            onChange={(e) => room.set(e.value)}
            accessibilityLabel="Room"
          />
        </View>
      </View>
      <View class="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost">
          <Text>Cancel</Text>
        </Button>
        <Button disabled={start() === null}>
          <Text>Send invites</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, DatePicker, Input, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function DatePickerSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <DatePicker
            class="w-full sm:w-48"
            size={size}
            defaultValue="2026-11-26"
            accessibilityLabel={\`Date, \${size}\`}
          />
          <View class="flex-1 min-w-32 sm:max-w-48">
            <Input
              size={size}
              placeholder="Title"
              accessibilityLabel={\`Title, \${size}\`}
            />
          </View>
          <Button size={size}>
            <Text>Save</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { DatePicker, Label } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value?: string;
  invalid?: boolean;
  disabled?: boolean;
}[] = [
  { label: "Start date", note: "Placeholder" },
  { label: "Due date", note: "With a value", value: "2026-12-15" },
  { label: "Delivery", note: "Invalid", invalid: true },
  { label: "Signed on", note: "Disabled", value: "2026-10-02", disabled: true },
];

export function DatePickerStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-6 gap-y-6">
      {states.map((s) => (
        <View class="flex-1 min-w-44 gap-2">
          <Label disabled={s.disabled}>
            <Text>{s.label}</Text>
          </Label>
          <DatePicker
            class="w-full"
            defaultValue={s.value}
            invalid={s.invalid}
            disabled={s.disabled}
            accessibilityLabel={s.label}
          />
          <Text
            class={\`text-xs \${s.invalid ? "text-destructive" : "text-muted-foreground"}\`}
          >
            {s.invalid ? "Pick a delivery day." : s.note}
          </Text>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { DatePicker, type DatePickerValue } from "nsh-ui";

export function DatePickerControlled() {
  const date = signal<DatePickerValue>("2026-12-15");
  return (
    <View class="w-full max-w-64 gap-2">
      <DatePicker
        class="w-full"
        cleanable
        value={date()}
        onChange={({ value }) => date.set(value)}
        placeholder="Pick a date"
        accessibilityLabel="Date, with a clear button"
      />
      <Text class="text-xs text-muted-foreground">{\`value: \${date() ? String(date()) : "null"}\`}</Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  range: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerRange() {
  return (
    <DatePicker
      class="w-64"
      cleanable
      confirm
      range
      defaultValue={["2026-12-14", "2026-12-16"]}
      accessibilityLabel="Period, with a clear button"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  confirmTime: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerConfirmTime() {
  return (
    <DatePicker
      class="w-full sm:w-64"
      confirm
      timePrecision="minute"
      defaultValue="2026-11-26T14:30"
      accessibilityLabel="Publish at"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  hourCycle12: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerHourCycle12() {
  return (
    <DatePicker
      class="w-full sm:w-64"
      timePrecision="minute"
      hourCycle="h12"
      defaultValue="2026-11-26T14:30"
      accessibilityLabel="Reminder"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  hourCycle23: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerHourCycle23() {
  return (
    <DatePicker
      class="w-full sm:w-64"
      timePrecision="second"
      hourCycle="h23"
      dateFormat="%Y-%m-%d"
      defaultValue="2026-11-26T09:05:30"
      accessibilityLabel="Log from"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  inDialog: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "nsh-ui";

export function DatePickerInDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Move the deadline</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <Text>Move the deadline</Text>
          </DialogTitle>
        </DialogHeader>
        <DatePicker
          class="w-full"
          defaultValue="2026-11-20"
          accessibilityLabel="Deadline in a dialog"
        />
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Move</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  periodInDialog: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "nsh-ui";

export function DatePickerPeriodInDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Filter by period</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <Text>Filter by period</Text>
          </DialogTitle>
        </DialogHeader>
        <DatePicker
          class="w-full"
          range
          confirm
          defaultValue={["2026-11-02", "2026-11-08"]}
          accessibilityLabel="Period in a dialog"
        />
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Filter</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  sheet: {
    tsx: `import { DatePicker, ThemeScope } from "nsh-ui";

export function DatePickerSheet() {
  return (
    <ThemeScope
      tokens={{
        "menu-list-presentation": 2,
        "menu-sheet-header-visible": 1,
        "menu-sheet-close-button-visible": 1,
        "menu-sheet-grabber-visible": 1,
        "menu-sheet-title-font-size": "24px",
        "menu-sheet-title-font-weight": 600,
      }}
    >
      <DatePicker
        class="w-full sm:w-48"
        defaultValue="2026-11-26"
        sheetTitle="Delivery date"
        accessibilityLabel="Delivery"
      />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  sheetApply: {
    tsx: `import { DatePicker, ThemeScope } from "nsh-ui";

export function DatePickerSheetApply() {
  return (
    <ThemeScope
      tokens={{
        "menu-list-presentation": 2,
        "menu-sheet-header-visible": 1,
        "menu-sheet-close-button-visible": 1,
      }}
    >
      <DatePicker
        class="w-full sm:w-64"
        range
        confirm
        defaultValue={["2026-11-02", "2026-11-08"]}
        accessibilityLabel="Stay"
      />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  period: {
    tsx: `import { signal } from "nsh";
import { DatePicker, type DatePickerValue, type DateRangePreset } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDate(new Date(y, m - 1, d + n));
}

export function DatePickerPeriod() {
  const today = isoDate(new Date());
  const period = signal<DatePickerValue>([
    addDays(today, 7),
    addDays(today, 20),
  ]);
  const presets: DateRangePreset[] = [
    { label: "Today", value: today },
    { label: "Next 7 days", value: [today, addDays(today, 6)] },
    { label: "Next 14 days", value: [today, addDays(today, 13)] },
    { label: "Next 30 days", value: [today, addDays(today, 29)] },
  ];
  return (
    <DatePicker
      class="w-full sm:w-[300px]"
      range
      numberOfMonths={2}
      value={period()}
      onChange={(e) => period.set(e.value)}
      presets={presets}
      disabledMatcher={{ before: today }}
      accessibilityLabel="Report period"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    DatePickerValue, DateRangePreset, DateTime, Matcher, PickedDate,
    chrono::{self, Days, NaiveDate},
    date_picker,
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
}`,
  },

  presetsUnder: {
    tsx: `import { DatePicker } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

export function DatePickerPresetsUnder() {
  const today = isoDate(new Date());
  return (
    <DatePicker
      class="w-full sm:w-64"
      presets={[{ label: "Today", value: today }]}
      presetsPlacement="bottom"
      accessibilityLabel="Invoice date"
    />
  );
}`,
    rust: `use nsh_core::{element::Placement, prelude::*};
use nsh_ui::{
    DateRangePreset,
    chrono::{self, NaiveDate},
    date_picker,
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
pub fn DatePickerPresetsUnder() -> impl IntoElement {
    date_picker()
        .w_64()
        .presets(vec![DateRangePreset::single("Today", today())])
        .presets_placement(Placement::Bottom)
        .accessibility_label("Invoice date")
}`,
  },

  analytics: {
    tsx: `import { signal, Text, View } from "nsh";
import { DatePicker, type DatePickerValue, type DateRangePreset } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDate(new Date(y, m - 1, d + n));
}

function monthOf(iso: string, n: number): [string, string] {
  const [y, m] = iso.split("-").map(Number);
  return [isoDate(new Date(y, m - 1 + n, 1)), isoDate(new Date(y, m + n, 0))];
}

export function DatePickerAnalytics() {
  const today = isoDate(new Date());
  const period = signal<DatePickerValue>([addDays(today, -29), today]);
  const reloads = signal(0);
  const presets: DateRangePreset[] = [
    { label: "Today", value: [today, today] },
    { label: "Last 7 days", value: [addDays(today, -6), today] },
    { label: "Last 30 days", value: [addDays(today, -29), today] },
    { label: "Last month", value: monthOf(today, -1) },
    { label: "This month", value: [monthOf(today, 0)[0], today] },
    { label: "Year to date", value: [\`\${today.slice(0, 4)}-01-01\`, today] },
  ];
  return (
    <View class="w-full sm:max-w-[560px] gap-4 rounded-xl border border-border bg-card p-5">
      <View class="flex-row items-start justify-between gap-4 flex-wrap">
        <View class="gap-1">
          <Text class="text-sm text-muted-foreground">Revenue</Text>
          <Text class="text-2xl font-semibold text-foreground">$48,210.00</Text>
        </View>
        <DatePicker
          class="w-full sm:w-[260px]"
          range
          confirm
          numberOfMonths={2}
          value={period()}
          onChange={(e) => {
            period.set(e.value);
            reloads.set(reloads() + 1);
          }}
          presets={presets}
          disabledMatcher={{ after: today }}
          accessibilityLabel="Report period"
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        {Array.isArray(period())
          ? \`Showing \${(period() as string[]).join(" to ")}\`
          : "No period"}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
    // \`chrono\` has no local time on the web: today is UTC's there.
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
}`,
  },

  toolbar: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, DatePicker, type DatePickerValue } from "nsh-ui";

export function DatePickerToolbar() {
  const day = signal<DatePickerValue>("2026-11-26");
  return (
    <View class="flex-row items-center gap-1 rounded-lg border border-border p-1">
      <Button variant="ghost" size="sm">
        <Text>Today</Text>
      </Button>
      <DatePicker
        value={day()}
        onChange={(e) => day.set(e.value)}
        accessibilityLabel="Jump to date"
        trigger={
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="calendar"
            accessibilityLabel="Jump to date"
          />
        }
      />
      <Text class="px-2 text-sm text-foreground">
        {typeof day() === "string" ? (day() as string) : ""}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },
};
