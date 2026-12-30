// Generated from `../pages/input.tsx` and `tests/samples/input.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Input, type InputRef, Label } from "nsh-ui";

export function InputOverview() {
  const name = signal<InputRef>();
  const email = signal<InputRef>();
  const site = signal<InputRef>();
  const address = signal("ada@");
  const invalid = () =>
    address().length > 0 && !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(address());
  return (
    <View class="w-full sm:max-w-[400px] gap-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input
          ref={name}
          defaultValue="Ada Lovelace"
          accessibilityLabel="Name"
          autoComplete="name"
        />
      </View>
      <View class="gap-2">
        <Label htmlFor={email()}>
          <Text>Email</Text>
        </Label>
        <View class="gap-1">
          <Input
            ref={email}
            value={address()}
            onChange={(e) => address.set(e.value)}
            invalid={invalid()}
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            accessibilityLabel="Email"
          />
          <Text
            class={\`text-xs \${invalid() ? "text-destructive" : "text-muted-foreground"}\`}
          >
            {invalid()
              ? "Finish the address: it turns valid as you type."
              : "We send receipts here."}
          </Text>
        </View>
      </View>
      <View class="gap-2">
        <Label htmlFor={site()}>
          <Text>Website</Text>
        </Label>
        <Input
          ref={site}
          placeholder="https://"
          keyboardType="url"
          autoCapitalize="none"
          accessibilityLabel="Website"
        />
      </View>
      <View class="flex-row justify-end gap-2 pt-2">
        <Button variant="ghost">
          <Text>Cancel</Text>
        </Button>
        <Button disabled={invalid()}>
          <Text>Save profile</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{AutoFill, prelude::*};
use nsh_ui::{ButtonVariant, Input, button, input, label};

fn is_email(address: &str) -> bool {
    !address.contains(char::is_whitespace)
        && address.split_once('@').is_some_and(|(name, host)| {
            !name.is_empty()
                && !host.contains('@')
                && host.trim_matches('.').contains('.')
        })
}

#[component]
pub fn InputOverview() -> impl IntoElement {
    let name = component_ref::<Input>();
    let email = component_ref::<Input>();
    let site = component_ref::<Input>();
    let address = signal("ada@".to_owned());
    let invalid = move || address.with(|a| !a.is_empty() && !is_email(a));
    view()
        .w_full()
        .max_w(px(400.0))
        .gap_4()
        .child(
            view()
                .gap_2()
                .child(label().html_for(name).child("Name"))
                .child(
                    input()
                        .component_ref(&name)
                        .default_value("Ada Lovelace")
                        .accessibility_label("Name")
                        .auto_complete(AutoFill::Name),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(label().html_for(email).child("Email"))
                .child(
                    view()
                        .gap_1()
                        .child(
                            input()
                                .component_ref(&email)
                                .value(move || Some(address.get().into()))
                                .on_change(move |value: &String| {
                                    address.set(value.clone());
                                })
                                .invalid(invalid)
                                .keyboard_type(KeyboardType::Email)
                                .auto_complete(AutoFill::Email)
                                .auto_capitalize(AutoCapitalize::None)
                                .accessibility_label("Email"),
                        )
                        .child(
                            text(move || {
                                if invalid() {
                                    "Finish the address: it turns valid as \\
                                     you type."
                                } else {
                                    "We send receipts here."
                                }
                            })
                            .text_xs()
                            .text_color(
                                move || {
                                    if invalid() {
                                        theme().destructive
                                    } else {
                                        theme().muted_foreground
                                    }
                                },
                            ),
                        ),
                ),
        )
        .child(
            view()
                .gap_2()
                .child(label().html_for(site).child("Website"))
                .child(
                    input()
                        .component_ref(&site)
                        .placeholder("https://")
                        .keyboard_type(KeyboardType::Url)
                        .auto_capitalize(AutoCapitalize::None)
                        .accessibility_label("Website"),
                ),
        )
        .child(
            view()
                .flex_row()
                .justify_end()
                .gap_2()
                .pt_2()
                .child(button().variant(ButtonVariant::Ghost).child("Cancel"))
                .child(button().disabled(invalid).child("Save profile")),
        )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function InputSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-1 min-w-40 max-w-80">
            <Input
              size={size}
              placeholder="Search projects"
              accessibilityLabel={\`Search, \${size}\`}
            />
          </View>
          <Button size={size} variant="outline">
            <Text>Search</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, Size, button, input};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "Search, xs"),
    (Size::Sm, "Search, sm"),
    (Size::Md, "Search, md"),
    (Size::Lg, "Search, lg"),
];

#[component]
pub fn InputSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, label)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                view().flex_1().min_w_40().max_w_80().child(
                    input()
                        .size(size)
                        .placeholder("Search projects")
                        .accessibility_label(label),
                ),
            )
            .child(
                button()
                    .size(size)
                    .variant(ButtonVariant::Outline)
                    .child("Search"),
            )
    }))
}`,
  },

  states: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input, type InputRef, Label } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value?: string;
  placeholder?: string;
  invalid?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}[] = [
  { label: "Display name", note: "Placeholder", placeholder: "Ada Lovelace" },
  { label: "Company", note: "With a value", value: "Analytical Engines Ltd" },
  { label: "Email", note: "Invalid", value: "ada@", invalid: true },
  {
    label: "Account ID",
    note: "Read-only: focusable, selectable",
    value: "ACC-20931",
    readonly: true,
  },
  {
    label: "Region",
    note: "Disabled",
    value: "Europe (Frankfurt)",
    disabled: true,
  },
];

function StateField(props: (typeof states)[number]) {
  const field = signal<InputRef>();
  return (
    <View class="flex-1 min-w-56 gap-2">
      <Label htmlFor={field()} disabled={props.disabled}>
        <Text>{props.label}</Text>
      </Label>
      <View class="gap-1">
        <Input
          ref={field}
          placeholder={props.placeholder}
          defaultValue={props.value}
          invalid={props.invalid}
          readonly={props.readonly}
          disabled={props.disabled}
          accessibilityLabel={props.label}
        />
        <Text
          class={\`text-xs \${props.invalid ? "text-destructive" : "text-muted-foreground"}\`}
        >
          {props.invalid ? "Enter a whole address, with a domain." : props.note}
        </Text>
      </View>
    </View>
  );
}

export function InputStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      {states.map((s) => (
        <StateField {...s} />
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{Input, input, label};

#[derive(Default)]
struct State {
    label: &'static str,
    note: &'static str,
    value: &'static str,
    placeholder: Option<&'static str>,
    invalid: bool,
    readonly: bool,
    disabled: bool,
}

fn states() -> [State; 5] {
    [
        State {
            label: "Display name",
            note: "Placeholder",
            placeholder: Some("Ada Lovelace"),
            ..State::default()
        },
        State {
            label: "Company",
            note: "With a value",
            value: "Analytical Engines Ltd",
            ..State::default()
        },
        State {
            label: "Email",
            note: "Invalid",
            value: "ada@",
            invalid: true,
            ..State::default()
        },
        State {
            label: "Account ID",
            note: "Read-only: focusable, selectable",
            value: "ACC-20931",
            readonly: true,
            ..State::default()
        },
        State {
            label: "Region",
            note: "Disabled",
            value: "Europe (Frankfurt)",
            disabled: true,
            ..State::default()
        },
    ]
}

fn state_field(state: State) -> impl IntoElement {
    let field = component_ref::<Input>();
    view()
        .flex_1()
        .min_w_56()
        .gap_2()
        .child(
            label()
                .html_for(field)
                .disabled(state.disabled)
                .child(state.label),
        )
        .child(
            view()
                .gap_1()
                .child(
                    input()
                        .component_ref(&field)
                        .placeholder(state.placeholder.map(SharedString::from))
                        .default_value(state.value)
                        .invalid(state.invalid)
                        .readonly(state.readonly)
                        .disabled(state.disabled)
                        .accessibility_label(state.label),
                )
                .child(if state.invalid {
                    text("Enter a whole address, with a domain.")
                        .text_xs()
                        .text_color(move || theme().destructive)
                } else {
                    text(state.note)
                        .text_xs()
                        .text_color(move || theme().muted_foreground)
                }),
        )
}

#[component]
pub fn InputStates() -> impl IntoElement {
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_x_8()
        .gap_y_6()
        .children(states().map(state_field))
}`,
  },

  password: {
    tsx: `import { Text, View } from "nsh";
import { Input, Label } from "nsh-ui";

export function InputPassword() {
  return (
    <View class="w-full sm:max-w-72 gap-2">
      <Label>
        <Text>Password</Text>
      </Label>
      <Input
        masked
        autoComplete="password"
        defaultValue="correct horse"
        accessibilityLabel="Password"
      />
    </View>
  );
}`,
    rust: `use nsh_core::{AutoFill, prelude::*};
use nsh_ui::{input, label};

#[component]
pub fn InputPassword() -> impl IntoElement {
    view()
        .w_full()
        .max_w_72()
        .gap_2()
        .child(label().child("Password"))
        .child(
            input()
                .masked(true)
                .auto_complete(AutoFill::Password)
                .default_value("correct horse")
                .accessibility_label("Password"),
        )
}`,
  },

  search: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input } from "nsh-ui";

export function InputSearch() {
  return (
    <View class="w-full sm:max-w-80 flex-row gap-2">
      <View class="flex-1">
        <Input
          placeholder="Search the docs"
          accessibilityLabel="Search the docs"
        />
      </View>
      <Button>
        <Text>Search</Text>
      </Button>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{button, input};

#[component]
pub fn InputSearch() -> impl IntoElement {
    view()
        .w_full()
        .max_w_80()
        .flex_row()
        .gap_2()
        .child(
            view().flex_1().child(
                input()
                    .placeholder("Search the docs")
                    .accessibility_label("Search the docs"),
            ),
        )
        .child(button().child("Search"))
}`,
  },

  addMore: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input } from "nsh-ui";

export function InputAddMore() {
  const draft = signal("");
  const entries = signal<string[]>([]);
  return (
    <View class="w-full sm:max-w-72 gap-2">
      <Input
        value={draft()}
        onChange={({ value }) => draft.set(value)}
        submitBehavior="submit"
        onSubmit={({ value }) => {
          if (value.trim() !== "") entries.set([...entries(), value.trim()]);
          draft.set("");
        }}
        placeholder="Add a label, then Return"
        accessibilityLabel="Add a label"
      />
      <Text class="text-xs text-muted-foreground">
        {entries().length === 0 ? "No labels yet" : entries().join(", ")}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::input;

#[component]
pub fn InputAddMore() -> impl IntoElement {
    let draft = signal(String::new());
    let entries = signal(Vec::<String>::new());
    view()
        .w_full()
        .max_w_72()
        .gap_2()
        .child(
            input()
                .value(move || Some(draft.get().into()))
                .on_change(move |value: &String| draft.set(value.clone()))
                .submit_behavior(SubmitBehavior::Submit)
                .on_submit(move |value: &String| {
                    let value = value.trim();
                    if !value.is_empty() {
                        entries.update(|e| e.push(value.to_owned()));
                    }
                    draft.set(String::new());
                })
                .placeholder("Add a label, then Return")
                .accessibility_label("Add a label"),
        )
        .child(
            text(move || {
                entries.with(|e| {
                    if e.is_empty() {
                        "No labels yet".to_owned()
                    } else {
                        e.join(", ")
                    }
                })
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}`,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input } from "nsh-ui";

export function InputControlled() {
  const query = signal("Analytical engines");
  return (
    <View class="w-full sm:max-w-72 gap-2">
      <Input
        cleanable
        value={query()}
        onChange={({ value }) => query.set(value)}
        placeholder="Search"
        accessibilityLabel="Search, with a clear button"
      />
      <Text class="text-xs text-muted-foreground">{\`value: "\${query()}"\`}</Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::input;

#[component]
pub fn InputControlled() -> impl IntoElement {
    let query = signal("Analytical engines".to_owned());
    view()
        .w_full()
        .max_w_72()
        .gap_2()
        .child(
            input()
                .cleanable(true)
                .value(move || Some(query.get().into()))
                .on_change(move |value: &String| query.set(value.clone()))
                .placeholder("Search")
                .accessibility_label("Search, with a clear button"),
        )
        .child(
            text(move || format!("value: \\"{}\\"", query.get()))
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },

  uncontrolled: {
    tsx: `import { View } from "nsh";
import { Input } from "nsh-ui";

export function InputUncontrolled() {
  return (
    <View class="w-full sm:max-w-72">
      <Input
        cleanable
        defaultValue="Frankfurt"
        placeholder="City"
        accessibilityLabel="City, uncontrolled"
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::input;

#[component]
pub fn InputUncontrolled() -> impl IntoElement {
    view().w_full().max_w_72().child(
        input()
            .cleanable(true)
            .default_value("Frankfurt")
            .placeholder("City")
            .accessibility_label("City, uncontrolled"),
    )
}`,
  },

  padded: {
    tsx: `import { View } from "nsh";
import { Input } from "nsh-ui";

export function InputPadded() {
  return (
    <View class="w-full sm:max-w-64 overflow-hidden rounded-lg border border-dashed border-border p-[3px]">
      <Input placeholder="Ring fits" accessibilityLabel="Ring fits" />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::input;

#[component]
pub fn InputPadded() -> impl IntoElement {
    view()
        .w_full()
        .max_w_64()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_dashed()
        .border_color(move || theme().border)
        .p(px(3.0))
        .child(
            input()
                .placeholder("Ring fits")
                .accessibility_label("Ring fits"),
        )
}`,
  },

  cut: {
    tsx: `import { View } from "nsh";
import { Input } from "nsh-ui";

export function InputCut() {
  return (
    <View class="w-full sm:max-w-64 overflow-hidden rounded-lg border border-dashed border-border">
      <Input placeholder="Ring cut" accessibilityLabel="Ring cut" />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::input;

#[component]
pub fn InputCut() -> impl IntoElement {
    view()
        .w_full()
        .max_w_64()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_dashed()
        .border_color(move || theme().border)
        .child(
            input()
                .placeholder("Ring cut")
                .accessibility_label("Ring cut"),
        )
}`,
  },
};
