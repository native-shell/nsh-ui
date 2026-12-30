// Generated from `../pages/time-field.tsx` and `tests/samples/time_field.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Field, FieldDescription, FieldLabel, TimeField } from "nsh-ui";

export function TimeFieldOverview() {
  const time = signal("08:30");
  return (
    <View class="w-full sm:max-w-80 gap-4">
      <Field>
        <FieldLabel>
          <Text>Daily reminder</Text>
        </FieldLabel>
        <TimeField
          value={time()}
          onChange={({ value }) => time.set(value)}
          accessibilityLabel="Daily reminder"
        />
        <FieldDescription>
          <Text>{\`Every day at \${time()}.\`}</Text>
        </FieldDescription>
      </Field>
      <View class="flex-row gap-2">
        <Button>
          <Text>Save</Text>
        </Button>
        <Button variant="outline" onPress={() => time.set("08:30")}>
          <Text>Reset</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input, type Size, TimeField } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function TimeFieldSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <TimeField
            size={size}
            defaultValue="09:30"
            hourCycle="h23"
            accessibilityLabel={\`Time, \${size}\`}
          />
          <View class="flex-1 min-w-32 max-w-48">
            <Input
              size={size}
              placeholder="Title"
              accessibilityLabel={\`Title, \${size}\`}
            />
          </View>
          <Button size={size} variant="outline">
            <Text>Add</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  hourCycle23: {
    tsx: `import { TimeField } from "nsh-ui";

export function TimeFieldHourCycle23() {
  return (
    <TimeField
      defaultValue="18:45"
      hourCycle="h23"
      accessibilityLabel="24-hour"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{HourCycle, chrono::NaiveTime, time_field};

#[component]
pub fn TimeFieldHourCycle23() -> impl IntoElement {
    time_field()
        .default_value(NaiveTime::from_hms_opt(18, 45, 0).unwrap_or_default())
        .hour_cycle(HourCycle::H23)
        .accessibility_label("24-hour")
}`,
  },

  hourCycle12: {
    tsx: `import { TimeField } from "nsh-ui";

export function TimeFieldHourCycle12() {
  return (
    <TimeField
      defaultValue="18:45"
      hourCycle="h12"
      accessibilityLabel="12-hour"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{HourCycle, chrono::NaiveTime, time_field};

#[component]
pub fn TimeFieldHourCycle12() -> impl IntoElement {
    time_field()
        .default_value(NaiveTime::from_hms_opt(18, 45, 0).unwrap_or_default())
        .hour_cycle(HourCycle::H12)
        .accessibility_label("12-hour")
}`,
  },

  seconds: {
    tsx: `import { TimeField } from "nsh-ui";

export function TimeFieldSeconds() {
  return (
    <TimeField
      defaultValue="00:05:30"
      precision="second"
      hourCycle="h23"
      accessibilityLabel="Interval"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{HourCycle, TimePrecision, chrono::NaiveTime, time_field};

#[component]
pub fn TimeFieldSeconds() -> impl IntoElement {
    time_field()
        .default_value(NaiveTime::from_hms_opt(0, 5, 30).unwrap_or_default())
        .precision(TimePrecision::Second)
        .hour_cycle(HourCycle::H23)
        .accessibility_label("Interval")
}`,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { Label, TimeField } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value: string;
  invalid?: boolean;
  disabled?: boolean;
}[] = [
  { label: "Starts", note: "At rest", value: "09:30" },
  { label: "Ends", note: "Invalid", value: "08:15", invalid: true },
  { label: "Lunch", note: "Disabled", value: "12:00", disabled: true },
];

export function TimeFieldStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      {states.map((s) => (
        <View class="min-w-40 gap-2">
          <Label disabled={s.disabled}>
            <Text>{s.label}</Text>
          </Label>
          <TimeField
            defaultValue={s.value}
            hourCycle="h23"
            invalid={s.invalid}
            disabled={s.disabled}
            accessibilityLabel={s.label}
          />
          <Text class="text-xs text-muted-foreground">{s.note}</Text>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  range: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  TimeField,
} from "nsh-ui";

export function TimeFieldRange() {
  const opens = signal("07:30");
  return (
    <View class="w-full sm:max-w-80">
      <Field invalid={opens() < "08:00"}>
        <FieldLabel>
          <Text>Opens at</Text>
        </FieldLabel>
        <TimeField
          value={opens()}
          min="06:00"
          max="12:00"
          hourCycle="h23"
          onChange={({ value }) => opens.set(value)}
          accessibilityLabel="Opens at"
        />
        <FieldDescription>
          <Text>Between 6 and 12 in the morning.</Text>
        </FieldDescription>
        <FieldError>
          {opens() < "08:00" ? <Text>Not before 8.</Text> : null}
        </FieldError>
      </Field>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  light: {
    tsx: `import { View } from "nsh";
import { ThemeScope, TimeField } from "nsh-ui";

function Sample() {
  return (
    <View class="flex-row flex-wrap gap-3">
      <TimeField
        defaultValue="09:30"
        hourCycle="h12"
        accessibilityLabel="Sample"
      />
      <TimeField
        defaultValue="21:05"
        hourCycle="h23"
        invalid
        accessibilityLabel="Sample, invalid"
      />
      <TimeField
        defaultValue="12:00"
        hourCycle="h23"
        disabled
        accessibilityLabel="Sample, disabled"
      />
    </View>
  );
}

export function TimeFieldLight() {
  return (
    <ThemeScope appearance="light" surface class="rounded-lg p-6 gap-3">
      <Sample />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  dark: {
    tsx: `import { View } from "nsh";
import { ThemeScope, TimeField } from "nsh-ui";

function Sample() {
  return (
    <View class="flex-row flex-wrap gap-3">
      <TimeField
        defaultValue="09:30"
        hourCycle="h12"
        accessibilityLabel="Sample"
      />
      <TimeField
        defaultValue="21:05"
        hourCycle="h23"
        invalid
        accessibilityLabel="Sample, invalid"
      />
      <TimeField
        defaultValue="12:00"
        hourCycle="h23"
        disabled
        accessibilityLabel="Sample, disabled"
      />
    </View>
  );
}

export function TimeFieldDark() {
  return (
    <ThemeScope appearance="dark" surface class="rounded-lg p-6 gap-3">
      <Sample />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },
};
