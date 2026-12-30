// Generated from `../pages/number-input.tsx` and `tests/samples/number_input.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { NumberInput } from "nsh-ui";

export function NumberInputOverview() {
  const quantity = signal<number | null>(1);
  return (
    <View class="items-center gap-3">
      <View class="w-36">
        <NumberInput
          value={quantity()}
          onChange={({ value }) => quantity.set(value)}
          min={1}
          max={10}
          accessibilityLabel="Quantity"
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        {quantity() === null
          ? "No quantity"
          : \`\${quantity()} in the cart, at most 10\`}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::number_input;

#[component]
pub fn NumberInputOverview() -> impl IntoElement {
    let quantity = signal(Some(1.0));
    view()
        .items_center()
        .gap_3()
        .child(
            view().w_36().child(
                number_input()
                    .value(quantity)
                    .on_change(move |value: &Option<f64>| quantity.set(*value))
                    .min(1.0)
                    .max(10.0)
                    .accessibility_label("Quantity"),
            ),
        )
        .child(
            text(move || match quantity.get() {
                None => "No quantity".to_owned(),
                Some(quantity) => format!("{quantity} in the cart, at most 10"),
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}`,
  },

  default: {
    tsx: `import { View } from "nsh";
import { NumberInput } from "nsh-ui";

export function NumberInputDefault() {
  return (
    <View class="w-full sm:w-40">
      <NumberInput defaultValue={2} min={0} accessibilityLabel="Tickets" />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::number_input;

#[component]
pub fn NumberInputDefault() -> impl IntoElement {
    view().w_40().child(
        number_input()
            .default_value(2.0)
            .min(0.0)
            .accessibility_label("Tickets"),
    )
}`,
  },

  controlsRight: {
    tsx: `import { View } from "nsh";
import { NumberInput } from "nsh-ui";

export function NumberInputControlsRight() {
  return (
    <View class="w-full sm:w-48">
      <NumberInput
        controlsRight
        defaultValue={250}
        step={50}
        min={0}
        accessibilityLabel="Delay"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::number_input;

#[component]
pub fn NumberInputControlsRight() -> impl IntoElement {
    view().w_48().child(
        number_input()
            .controls_right(true)
            .default_value(250.0)
            .step(50.0)
            .min(0.0)
            .accessibility_label("Delay"),
    )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input, NumberInput, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function NumberInputSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-1 min-w-32 sm:flex-none sm:w-32">
            <NumberInput
              size={size}
              defaultValue={1}
              min={0}
              accessibilityLabel={\`Quantity, \${size}\`}
            />
          </View>
          <View class="flex-1 min-w-32 sm:flex-none sm:w-36">
            <NumberInput
              size={size}
              controlsRight
              defaultValue={14}
              accessibilityLabel={\`Font size, \${size}\`}
            />
          </View>
          <View class="flex-1 min-w-32 sm:flex-none sm:w-40">
            <Input
              size={size}
              placeholder="Note"
              accessibilityLabel={\`Note, \${size}\`}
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
use nsh_ui::{ButtonVariant, Size, button, input, number_input};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

#[component]
pub fn NumberInputSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, name)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                view().flex_none().min_w_32().w_32().child(
                    number_input()
                        .size(size)
                        .default_value(1.0)
                        .min(0.0)
                        .accessibility_label(format!("Quantity, {name}")),
                ),
            )
            .child(
                view().flex_none().min_w_32().w_36().child(
                    number_input()
                        .size(size)
                        .controls_right(true)
                        .default_value(14.0)
                        .accessibility_label(format!("Font size, {name}")),
                ),
            )
            .child(
                view().flex_none().min_w_32().w_40().child(
                    input()
                        .size(size)
                        .placeholder("Note")
                        .accessibility_label(format!("Note, {name}")),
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

  states: {
    tsx: `import { Text, View } from "nsh";
import { NumberInput } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value?: number;
  invalid?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  min?: number;
}[] = [
  { label: "Guests", note: "Empty, with a placeholder" },
  { label: "Rooms", note: "At its minimum: − dims", value: 1, min: 1 },
  { label: "Nights", note: "Invalid", value: 40, invalid: true },
  {
    label: "Seats",
    note: "Read-only: focusable, selectable",
    value: 12,
    readonly: true,
  },
  { label: "Copies", note: "Disabled", value: 3, disabled: true },
];

export function NumberInputStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      {states.map((s) => (
        <View class="w-full sm:w-44 gap-2">
          <Text class="text-sm font-medium text-foreground">{s.label}</Text>
          <NumberInput
            defaultValue={s.value}
            min={s.min}
            invalid={s.invalid}
            readonly={s.readonly}
            disabled={s.disabled}
            placeholder="Any"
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
use nsh_ui::number_input;

#[derive(Default)]
struct State {
    label: &'static str,
    note: &'static str,
    value: Option<f64>,
    invalid: bool,
    readonly: bool,
    disabled: bool,
    min: Option<f64>,
}

#[component]
pub fn NumberInputStates() -> impl IntoElement {
    let states = [
        State {
            label: "Guests",
            note: "Empty, with a placeholder",
            ..State::default()
        },
        State {
            label: "Rooms",
            note: "At its minimum: − dims",
            value: Some(1.0),
            min: Some(1.0),
            ..State::default()
        },
        State {
            label: "Nights",
            note: "Invalid",
            value: Some(40.0),
            invalid: true,
            ..State::default()
        },
        State {
            label: "Seats",
            note: "Read-only: focusable, selectable",
            value: Some(12.0),
            readonly: true,
            ..State::default()
        },
        State {
            label: "Copies",
            note: "Disabled",
            value: Some(3.0),
            disabled: true,
            ..State::default()
        },
    ];
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_x_8()
        .gap_y_6()
        .children(states.map(|state| {
            view()
                .w_44()
                .gap_2()
                .child(
                    text(state.label)
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    number_input()
                        .default_value(state.value)
                        .min(state.min)
                        .invalid(state.invalid)
                        .readonly(state.readonly)
                        .disabled(state.disabled)
                        .placeholder("Any")
                        .accessibility_label(state.label),
                )
                .child(
                    text(state.note)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
        }))
}`,
  },

  price: {
    tsx: `import { Text, View } from "nsh";
import { NumberInput } from "nsh-ui";

export function NumberInputPrice() {
  return (
    <View class="w-full sm:w-48">
      <NumberInput
        controlsRight
        defaultValue={9.99}
        step={0.01}
        min={0}
        prefix={<Text>$</Text>}
        accessibilityLabel="Price"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::number_input;

#[component]
pub fn NumberInputPrice() -> impl IntoElement {
    view().w_48().child(
        number_input()
            .controls_right(true)
            .default_value(9.99)
            .step(0.01)
            .min(0.0)
            .prefix(text("$"))
            .accessibility_label("Price"),
    )
}`,
  },

  percentage: {
    tsx: `import { Text, View } from "nsh";
import { NumberInput } from "nsh-ui";

export function NumberInputPercentage() {
  return (
    <View class="w-full sm:w-40">
      <NumberInput
        defaultValue={50}
        step={5}
        min={0}
        max={100}
        inputClass="text-right"
        suffix={<Text>%</Text>}
        accessibilityLabel="Opacity"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::number_input;

#[component]
pub fn NumberInputPercentage() -> impl IntoElement {
    view().w_40().child(
        number_input()
            .default_value(50.0)
            .step(5.0)
            .min(0.0)
            .max(100.0)
            .input_style(|s| s.text_right())
            .suffix(text("%"))
            .accessibility_label("Opacity"),
    )
}`,
  },

  weight: {
    tsx: `import { Text, View } from "nsh";
import { NumberInput } from "nsh-ui";

export function NumberInputWeight() {
  return (
    <View class="w-full sm:w-48">
      <NumberInput
        controlsRight
        defaultValue={2.5}
        step={0.1}
        min={0}
        suffix={<Text>kg</Text>}
        accessibilityLabel="Weight"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::number_input;

#[component]
pub fn NumberInputWeight() -> impl IntoElement {
    view().w_48().child(
        number_input()
            .controls_right(true)
            .default_value(2.5)
            .step(0.1)
            .min(0.0)
            .suffix(text("kg"))
            .accessibility_label("Weight"),
    )
}`,
  },

  field: {
    tsx: `import { signal, Text, View } from "nsh";
import { Field, FieldDescription, FieldLabel, NumberInput } from "nsh-ui";

function TimeoutField() {
  const seconds = signal<number | null>(30);
  const invalid = () => (seconds() ?? 0) > 60;
  return (
    <Field invalid={invalid()}>
      <FieldLabel>
        <Text>Timeout</Text>
      </FieldLabel>
      <NumberInput
        controlsRight
        value={seconds()}
        onChange={({ value }) => seconds.set(value)}
        min={0}
        suffix={<Text>s</Text>}
        accessibilityLabel="Timeout"
      />
      <FieldDescription>
        <Text>
          {invalid() ? "At most 60 seconds." : "How long to wait for a reply."}
        </Text>
      </FieldDescription>
    </Field>
  );
}

export function NumberInputField() {
  return (
    <View class="w-full sm:max-w-80">
      <TimeoutField />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{field, field_description, field_label, number_input};

fn timeout_field() -> impl IntoElement {
    let seconds = signal(Some(30.0));
    let invalid = move || seconds.get().is_some_and(|s| s > 60.0);
    field()
        .invalid(invalid)
        .child(field_label().child("Timeout"))
        .child(
            number_input()
                .controls_right(true)
                .value(seconds)
                .on_change(move |value: &Option<f64>| seconds.set(*value))
                .min(0.0)
                .suffix(text("s"))
                .accessibility_label("Timeout"),
        )
        .child(field_description().child(text(move || {
            if invalid() {
                "At most 60 seconds."
            } else {
                "How long to wait for a reply."
            }
        })))
}

#[component]
pub fn NumberInputField() -> impl IntoElement {
    view().w_full().max_w_80().child(timeout_field())
}`,
  },
};
