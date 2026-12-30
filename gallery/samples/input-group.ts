// Generated from `../pages/input-group.tsx` and `tests/samples/input_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupPasswordToggle,
} from "nsh-ui";

export function InputGroupOverview() {
  const password = signal("");
  const short = () => password().length > 0 && password().length < 8;
  return (
    <View class="w-full sm:max-w-[380px] gap-4">
      <Field>
        <FieldLabel>
          <Text>Email</Text>
        </FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <Text>@</Text>
          </InputGroupAddon>
          <Input
            placeholder="name@example.com"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            accessibilityLabel="Email"
          />
        </InputGroup>
      </Field>
      <Field invalid={short()}>
        <FieldLabel>
          <Text>Password</Text>
        </FieldLabel>
        <InputGroup>
          <Input
            masked
            value={password()}
            onChange={({ value }) => password.set(value)}
            autoComplete="new-password"
            accessibilityLabel="Password"
          />
          <InputGroupAddon align="inlineEnd">
            <InputGroupPasswordToggle />
          </InputGroupAddon>
        </InputGroup>
        {short() ? (
          <FieldError>
            <Text>Use 8 characters or more.</Text>
          </FieldError>
        ) : (
          <FieldDescription>
            <Text>At least 8 characters.</Text>
          </FieldDescription>
        )}
      </Field>
      <Button class="mt-2" disabled={password().length < 8}>
        <Text>Create account</Text>
      </Button>
    </View>
  );
}`,
    rust: `use nsh_core::{AutoFill, prelude::*};
use nsh_ui::{
    InputGroupAlign, button, field, field_description, field_error,
    field_label, input, input_group, input_group_addon,
    input_group_password_toggle,
};

#[component]
pub fn InputGroupOverview() -> impl IntoElement {
    let password = signal(String::new());
    let length = move || password.with(|p| p.chars().count());
    let short = move || (1..8).contains(&length());
    view()
        .w_full()
        .max_w(px(380.0))
        .gap_4()
        .child(
            field().child(field_label().child("Email")).child(
                input_group().child(input_group_addon().child("@")).child(
                    input()
                        .placeholder("name@example.com")
                        .keyboard_type(KeyboardType::Email)
                        .auto_complete(AutoFill::Email)
                        .auto_capitalize(AutoCapitalize::None)
                        .accessibility_label("Email"),
                ),
            ),
        )
        .child(
            field()
                .invalid(short)
                .child(field_label().child("Password"))
                .child(
                    input_group()
                        .child(
                            input()
                                .masked(true)
                                .value(move || Some(password.get().into()))
                                .on_change(move |value: &String| {
                                    password.set(value.clone());
                                })
                                .auto_complete(AutoFill::NewPassword)
                                .accessibility_label("Password"),
                        )
                        .child(
                            input_group_addon()
                                .align(InputGroupAlign::InlineEnd)
                                .child(input_group_password_toggle()),
                        ),
                )
                .child(
                    when(short, || {
                        field_error().child("Use 8 characters or more.")
                    })
                    .otherwise(|| {
                        field_description().child("At least 8 characters.")
                    }),
                ),
        )
        .child(
            button()
                .mt_2()
                .disabled(move || length() < 8)
                .child("Create account"),
        )
}`,
  },

  hidden: {
    tsx: `import { View } from "nsh";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupPasswordToggle,
} from "nsh-ui";

export function InputGroupHidden() {
  return (
    <View class="w-full sm:max-w-72">
      <InputGroup>
        <Input
          masked
          defaultValue="correct horse"
          autoComplete="password"
          accessibilityLabel="Password"
        />
        <InputGroupAddon align="inlineEnd">
          <InputGroupPasswordToggle />
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::{AutoFill, prelude::*};
use nsh_ui::{
    InputGroupAlign, input, input_group, input_group_addon,
    input_group_password_toggle,
};

#[component]
pub fn InputGroupHidden() -> impl IntoElement {
    view().w_full().max_w_72().child(
        input_group()
            .child(
                input()
                    .masked(true)
                    .default_value("correct horse")
                    .auto_complete(AutoFill::Password)
                    .accessibility_label("Password"),
            )
            .child(
                input_group_addon()
                    .align(InputGroupAlign::InlineEnd)
                    .child(input_group_password_toggle()),
            ),
    )
}`,
  },

  shown: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupPasswordToggle,
} from "nsh-ui";

export function InputGroupShown() {
  const shown = signal(true);
  return (
    <View class="w-full sm:max-w-72 gap-1">
      <InputGroup>
        <Input
          masked
          defaultValue="correct horse"
          accessibilityLabel="Password, shown"
        />
        <InputGroupAddon align="inlineEnd">
          <InputGroupPasswordToggle
            shown={shown()}
            onChange={({ shown: next }) => shown.set(next)}
          />
        </InputGroupAddon>
      </InputGroup>
      <Text class="text-xs text-muted-foreground">
        {shown() ? "Shown: the app keeps the state." : "Hidden."}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    InputGroupAlign, input, input_group, input_group_addon,
    input_group_password_toggle,
};

#[component]
pub fn InputGroupShown() -> impl IntoElement {
    let shown = signal(true);
    view()
        .w_full()
        .max_w_72()
        .gap_1()
        .child(
            input_group()
                .child(
                    input()
                        .masked(true)
                        .default_value("correct horse")
                        .accessibility_label("Password, shown"),
                )
                .child(
                    input_group_addon()
                        .align(InputGroupAlign::InlineEnd)
                        .child(
                            input_group_password_toggle()
                                .shown(move || Some(shown.get()))
                                .on_change(move |next: &bool| shown.set(*next)),
                        ),
                ),
        )
        .child(
            text(move || {
                if shown.get() {
                    "Shown: the app keeps the state."
                } else {
                    "Hidden."
                }
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}`,
  },

  icon: {
    tsx: `import { keymap, signal, Text, View } from "nsh";
import {
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Kbd,
} from "nsh-ui";

export function InputGroupIcon() {
  const query = signal("");
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" />
        </InputGroupAddon>
        <Input
          value={query()}
          onChange={({ value }) => query.set(value)}
          placeholder="Search"
          accessibilityLabel="Search"
        />
        <InputGroupAddon align="inlineEnd">
          {query() ? (
            <InputGroupButton
              iconOnly
              icon="x"
              accessibilityLabel="Clear"
              onPress={() => query.set("")}
            />
          ) : (
            <Kbd>
              <Text>{keymap.label("mod+k")}</Text>
            </Kbd>
          )}
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, InputGroupAlign, icon, input, input_group, input_group_addon,
    input_group_button, kbd,
};

#[component]
pub fn InputGroupIcon() -> impl IntoElement {
    let query = signal(String::new());
    view().w_full().max_w_80().child(
        input_group()
            .child(input_group_addon().child(icon().name(IconName::Search)))
            .child(
                input()
                    .value(move || Some(query.get().into()))
                    .on_change(move |value: &String| query.set(value.clone()))
                    .placeholder("Search")
                    .accessibility_label("Search"),
            )
            .child(
                input_group_addon().align(InputGroupAlign::InlineEnd).child(
                    when(
                        move || query.with(|q| !q.is_empty()),
                        move || {
                            input_group_button()
                                .icon_only(true)
                                .icon(IconName::X)
                                .accessibility_label("Clear")
                                .on_press(move |_: &_| {
                                    query.set(String::new());
                                })
                        },
                    )
                    .otherwise(|| kbd().child(key_label("mod+k"))),
                ),
            ),
    )
}`,
  },

  searchButton: {
    tsx: `import { Text, View } from "nsh";
import {
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "nsh-ui";

export function InputGroupSearchButton() {
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" />
        </InputGroupAddon>
        <Input
          placeholder="Search the docs"
          accessibilityLabel="Search the docs"
        />
        <InputGroupAddon align="inlineEnd">
          <InputGroupButton variant="secondary">
            <Text>Search</Text>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, InputGroupAlign, icon, input, input_group,
    input_group_addon, input_group_button,
};

#[component]
pub fn InputGroupSearchButton() -> impl IntoElement {
    view().w_full().max_w_80().child(
        input_group()
            .child(input_group_addon().child(icon().name(IconName::Search)))
            .child(
                input()
                    .placeholder("Search the docs")
                    .accessibility_label("Search the docs"),
            )
            .child(
                input_group_addon().align(InputGroupAlign::InlineEnd).child(
                    input_group_button()
                        .variant(ButtonVariant::Secondary)
                        .child("Search"),
                ),
            ),
    )
}`,
  },

  url: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupUrl() {
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Text>https://</Text>
        </InputGroupAddon>
        <Input
          placeholder="example.com"
          keyboardType="url"
          autoCapitalize="none"
          accessibilityLabel="Website address"
        />
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{input, input_group, input_group_addon};

#[component]
pub fn InputGroupUrl() -> impl IntoElement {
    view().w_full().max_w_80().child(
        input_group()
            .child(input_group_addon().child("https://"))
            .child(
                input()
                    .placeholder("example.com")
                    .keyboard_type(KeyboardType::Url)
                    .auto_capitalize(AutoCapitalize::None)
                    .accessibility_label("Website address"),
            ),
    )
}`,
  },

  email: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupEmail() {
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <Input
          placeholder="ada"
          autoCapitalize="none"
          accessibilityLabel="Email name, at example.com"
        />
        <InputGroupAddon align="inlineEnd">
          <Text>@example.com</Text>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{InputGroupAlign, input, input_group, input_group_addon};

#[component]
pub fn InputGroupEmail() -> impl IntoElement {
    view().w_full().max_w_80().child(
        input_group()
            .child(
                input()
                    .placeholder("ada")
                    .auto_capitalize(AutoCapitalize::None)
                    .accessibility_label("Email name, at example.com"),
            )
            .child(
                input_group_addon()
                    .align(InputGroupAlign::InlineEnd)
                    .child("@example.com"),
            ),
    )
}`,
  },

  amount: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupAmount() {
  return (
    <View class="w-full sm:max-w-64">
      <InputGroup>
        <InputGroupAddon>
          <Text>$</Text>
        </InputGroupAddon>
        <Input
          placeholder="0.00"
          keyboardType="decimal-pad"
          accessibilityLabel="Amount in US dollars"
        />
        <InputGroupAddon align="inlineEnd">
          <Text>USD</Text>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{InputGroupAlign, input, input_group, input_group_addon};

#[component]
pub fn InputGroupAmount() -> impl IntoElement {
    view().w_full().max_w_64().child(
        input_group()
            .child(input_group_addon().child("$"))
            .child(
                input()
                    .placeholder("0.00")
                    .keyboard_type(KeyboardType::Decimal)
                    .accessibility_label("Amount in US dollars"),
            )
            .child(
                input_group_addon()
                    .align(InputGroupAlign::InlineEnd)
                    .child("USD"),
            ),
    )
}`,
  },

  priceRange: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupPriceRange() {
  return (
    <View class="w-full sm:max-w-80 flex-row items-center gap-2">
      <View class="flex-1">
        <InputGroup>
          <InputGroupAddon>
            <Text>$</Text>
          </InputGroupAddon>
          <Input
            placeholder="Min"
            keyboardType="decimal-pad"
            accessibilityLabel="Lowest price in dollars"
          />
        </InputGroup>
      </View>
      <Text class="w-4 text-center text-sm text-muted-foreground">to</Text>
      <View class="flex-1">
        <InputGroup>
          <InputGroupAddon>
            <Text>$</Text>
          </InputGroupAddon>
          <Input
            placeholder="Max"
            keyboardType="decimal-pad"
            accessibilityLabel="Highest price in dollars"
          />
        </InputGroup>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{input, input_group, input_group_addon};

#[component]
pub fn InputGroupPriceRange() -> impl IntoElement {
    view()
        .w_full()
        .max_w_80()
        .flex_row()
        .items_center()
        .gap_2()
        .child(
            view().flex_1().child(
                input_group().child(input_group_addon().child("$")).child(
                    input()
                        .placeholder("Min")
                        .keyboard_type(KeyboardType::Decimal)
                        .accessibility_label("Lowest price in dollars"),
                ),
            ),
        )
        .child(
            text("to")
                .w_4()
                .text_center()
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
        .child(
            view().flex_1().child(
                input_group().child(input_group_addon().child("$")).child(
                    input()
                        .placeholder("Max")
                        .keyboard_type(KeyboardType::Decimal)
                        .accessibility_label("Highest price in dollars"),
                ),
            ),
        )
}`,
  },

  copy: {
    tsx: `import { Clipboard, signal, Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon, InputGroupButton } from "nsh-ui";

export function InputGroupCopy() {
  const copied = signal(false);
  const key = "sk-live-8f2c41d9a7";
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <Input readonly value={key} accessibilityLabel="API key" />
        <InputGroupAddon align="inlineEnd">
          <InputGroupButton
            icon={copied() ? "check" : "copy"}
            onPress={async () => {
              await Clipboard.writeText(key);
              copied.set(true);
              setTimeout(() => copied.set(false), 1600);
            }}
          >
            <Text>{copied() ? "Copied" : "Copy"}</Text>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_core::prelude::*;
use nsh_ui::{
    IconName, InputGroupAlign, input, input_group, input_group_addon,
    input_group_button,
};

const KEY: &str = "sk-live-8f2c41d9a7";

#[component]
pub fn InputGroupCopy() -> impl IntoElement {
    let copied = signal(false);
    let copy = move |_: &_| {
        spawn(async move {
            set_clipboard_text(KEY).await;
            copied.set(true);
            timer(Duration::from_millis(1600)).await;
            copied.set(false);
        });
    };
    view().w_full().max_w_80().child(
        input_group()
            .child(
                input()
                    .readonly(true)
                    .value(KEY)
                    .accessibility_label("API key"),
            )
            .child(
                input_group_addon().align(InputGroupAlign::InlineEnd).child(
                    input_group_button()
                        .icon(move || {
                            Some(if copied.get() {
                                IconName::Check
                            } else {
                                IconName::Copy
                            })
                        })
                        .on_press(copy)
                        .child(text(move || {
                            if copied.get() { "Copied" } else { "Copy" }
                        })),
                ),
            ),
    )
}`,
  },

  checking: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon, Input, InputGroup, InputGroupAddon, Spinner } from "nsh-ui";

export function InputGroupChecking() {
  const name = signal("ada");
  const checking = signal(false);
  const taken = () => name() === "admin";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const check = (value: string) => {
    name.set(value);
    checking.set(true);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => checking.set(false), 900);
  };
  return (
    <View class="w-full sm:max-w-72 gap-1">
      <InputGroup>
        <InputGroupAddon>
          <Text>@</Text>
        </InputGroupAddon>
        <Input
          value={name()}
          onChange={({ value }) => check(value)}
          invalid={!checking() && taken()}
          autoCapitalize="none"
          accessibilityLabel="User name"
        />
        <InputGroupAddon align="inlineEnd">
          {checking() ? (
            <Spinner />
          ) : taken() ? (
            <Icon name="x" class="text-destructive" />
          ) : (
            <Icon name="check" />
          )}
        </InputGroupAddon>
      </InputGroup>
      <Text
        class={\`text-xs \${!checking() && taken() ? "text-destructive" : "text-muted-foreground"}\`}
      >
        {checking()
          ? "Checking…"
          : taken()
            ? "That name is taken."
            : "Available. Try admin."}
      </Text>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    IconName, InputGroupAlign, icon, input, input_group, input_group_addon,
    spinner,
};

#[derive(Clone, Copy, PartialEq)]
enum Status {
    Checking,
    Taken,
    Available,
}

#[component]
pub fn InputGroupChecking() -> impl IntoElement {
    let name = signal("ada".to_owned());
    let checking = signal(false);
    let status = computed(move || {
        if checking.get() {
            Status::Checking
        } else if name.with(|n| n == "admin") {
            Status::Taken
        } else {
            Status::Available
        }
    });
    let pending = stored(None::<Spawned<()>>);
    let check = move |value: &String| {
        name.set(value.clone());
        checking.set(true);
        let next = set_timeout(Duration::from_millis(900), move || {
            checking.set(false);
        });
        if let Some(last) = pending.replace(Some(next)) {
            last.cancel();
        }
    };
    view()
        .w_full()
        .max_w_72()
        .gap_1()
        .child(
            input_group()
                .child(input_group_addon().child("@"))
                .child(
                    input()
                        .value(move || Some(name.get().into()))
                        .on_change(check)
                        .invalid(move || status.get() == Status::Taken)
                        .auto_capitalize(AutoCapitalize::None)
                        .accessibility_label("User name"),
                )
                .child(
                    input_group_addon()
                        .align(InputGroupAlign::InlineEnd)
                        .child(dynamic(move || match status.get() {
                            Status::Checking => spinner().into_element(),
                            Status::Taken => icon()
                                .name(IconName::X)
                                .text_color(move || theme().destructive)
                                .into_element(),
                            Status::Available => {
                                icon().name(IconName::Check).into_element()
                            }
                        })),
                ),
        )
        .child(
            text(move || match status.get() {
                Status::Checking => "Checking…",
                Status::Taken => "That name is taken.",
                Status::Available => "Available. Try admin.",
            })
            .text_xs()
            .text_color(move || match status.get() {
                Status::Taken => theme().destructive,
                _ => theme().muted_foreground,
            }),
        )
}`,
  },

  toolbar: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Textarea,
} from "nsh-ui";

export function InputGroupToolbar() {
  const message = signal("");
  return (
    <View class="w-full sm:max-w-96">
      <InputGroup>
        <Textarea
          value={message()}
          onChange={({ value }) => message.set(value)}
          placeholder="Write a message"
          maxLength={280}
          accessibilityLabel="Message"
        />
        <InputGroupAddon align="blockEnd">
          <InputGroupButton
            iconOnly
            icon="plus"
            accessibilityLabel="Attach a file"
          />
          <Text class="flex-1">{\`\${message().length} / 280\`}</Text>
          <InputGroupButton
            variant="default"
            iconOnly
            icon="arrow-right"
            disabled={message().length === 0}
            accessibilityLabel="Send"
            onPress={() => message.set("")}
          />
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, InputGroupAlign, input_group, input_group_addon,
    input_group_button, textarea,
};

#[component]
pub fn InputGroupToolbar() -> impl IntoElement {
    let message = signal(String::new());
    let length = move || message.with(|m| m.chars().count());
    view().w_full().max_w_96().child(
        input_group()
            .child(
                textarea()
                    .value(move || Some(message.get().into()))
                    .on_change(move |value: &String| message.set(value.clone()))
                    .placeholder("Write a message")
                    .max_length(280)
                    .accessibility_label("Message"),
            )
            .child(
                input_group_addon()
                    .align(InputGroupAlign::BlockEnd)
                    .child(
                        input_group_button()
                            .icon_only(true)
                            .icon(IconName::Plus)
                            .accessibility_label("Attach a file"),
                    )
                    .child(text(move || format!("{} / 280", length())).flex_1())
                    .child(
                        input_group_button()
                            .variant(ButtonVariant::Default)
                            .icon_only(true)
                            .icon(IconName::ArrowRight)
                            .disabled(move || length() == 0)
                            .accessibility_label("Send")
                            .on_press(move |_: &_| {
                                message.set(String::new());
                            }),
                    ),
            ),
    )
}`,
  },

  header: {
    tsx: `import { Text, View } from "nsh";
import { Icon, InputGroup, InputGroupAddon, Textarea } from "nsh-ui";

export function InputGroupHeader() {
  return (
    <View class="w-full sm:max-w-96">
      <InputGroup>
        <InputGroupAddon align="blockStart">
          <Icon name="info" />
          <Text class="flex-1">Release notes</Text>
          <Text>Markdown</Text>
        </InputGroupAddon>
        <Textarea
          placeholder="What changed in this version"
          accessibilityLabel="Release notes"
        />
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, InputGroupAlign, icon, input_group, input_group_addon, textarea,
};

#[component]
pub fn InputGroupHeader() -> impl IntoElement {
    view().w_full().max_w_96().child(
        input_group()
            .child(
                input_group_addon()
                    .align(InputGroupAlign::BlockStart)
                    .child(icon().name(IconName::Info))
                    .child(text("Release notes").flex_1())
                    .child("Markdown"),
            )
            .child(
                textarea()
                    .placeholder("What changed in this version")
                    .accessibility_label("Release notes"),
            ),
    )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function InputGroupSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-1 min-w-40 max-w-80">
            <InputGroup size={size}>
              <InputGroupAddon>
                <Icon name="search" />
              </InputGroupAddon>
              <Input
                placeholder="Search projects"
                accessibilityLabel={\`Search projects, \${size}\`}
              />
              <InputGroupAddon align="inlineEnd">
                <InputGroupButton
                  iconOnly
                  icon="x"
                  accessibilityLabel="Clear"
                />
              </InputGroupAddon>
            </InputGroup>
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
use nsh_ui::{
    ButtonVariant, IconName, InputGroupAlign, Size, button, icon, input,
    input_group, input_group_addon, input_group_button,
};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "Search projects, xs"),
    (Size::Sm, "Search projects, sm"),
    (Size::Md, "Search projects, md"),
    (Size::Lg, "Search projects, lg"),
];

#[component]
pub fn InputGroupSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, label)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                view().flex_1().min_w_40().max_w_80().child(
                    input_group()
                        .size(size)
                        .child(
                            input_group_addon()
                                .child(icon().name(IconName::Search)),
                        )
                        .child(
                            input()
                                .placeholder("Search projects")
                                .accessibility_label(label),
                        )
                        .child(
                            input_group_addon()
                                .align(InputGroupAlign::InlineEnd)
                                .child(
                                    input_group_button()
                                        .icon_only(true)
                                        .icon(IconName::X)
                                        .accessibility_label("Clear"),
                                ),
                        ),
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
    tsx: `import { Text, View } from "nsh";
import {
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "nsh-ui";

function StateGroup(props: {
  label: string;
  note: string;
  value: string;
  invalid?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}) {
  return (
    <View class="flex-1 min-w-56 gap-2">
      <Text class="text-sm font-medium text-foreground">{props.label}</Text>
      <View class="gap-1">
        <InputGroup>
          <InputGroupAddon>
            <Icon name="search" />
          </InputGroupAddon>
          <Input
            defaultValue={props.value}
            invalid={props.invalid}
            readonly={props.readonly}
            disabled={props.disabled}
            accessibilityLabel={props.label}
          />
          <InputGroupAddon align="inlineEnd">
            <InputGroupButton
              icon="copy"
              accessibilityLabel={\`Copy, \${props.label}\`}
            >
              <Text>Copy</Text>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <Text
          class={\`text-xs \${props.invalid ? "text-destructive" : "text-muted-foreground"}\`}
        >
          {props.note}
        </Text>
      </View>
    </View>
  );
}

export function InputGroupStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      <StateGroup
        label="Invalid"
        note="Enter a whole address."
        invalid
        value="ada@"
      />
      <StateGroup
        label="Read-only"
        note="Copy still works."
        readonly
        value="ACC-20931"
      />
      <StateGroup
        label="Disabled"
        note="Nothing takes presses."
        disabled
        value="Europe (Frankfurt)"
      />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    IconName, InputGroupAlign, icon, input, input_group, input_group_addon,
    input_group_button,
};

#[derive(Default)]
struct State {
    label: &'static str,
    note: &'static str,
    value: &'static str,
    invalid: bool,
    readonly: bool,
    disabled: bool,
}

fn state_group(state: State) -> impl IntoElement {
    view()
        .flex_1()
        .min_w_56()
        .gap_2()
        .child(
            text(state.label)
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(move || theme().foreground),
        )
        .child(
            view()
                .gap_1()
                .child(
                    input_group()
                        .child(
                            input_group_addon()
                                .child(icon().name(IconName::Search)),
                        )
                        .child(
                            input()
                                .default_value(state.value)
                                .invalid(state.invalid)
                                .readonly(state.readonly)
                                .disabled(state.disabled)
                                .accessibility_label(state.label),
                        )
                        .child(
                            input_group_addon()
                                .align(InputGroupAlign::InlineEnd)
                                .child(
                                    input_group_button()
                                        .icon(IconName::Copy)
                                        .accessibility_label(format!(
                                            "Copy, {}",
                                            state.label
                                        ))
                                        .child("Copy"),
                                ),
                        ),
                )
                .child(text(state.note).text_xs().text_color(move || {
                    if state.invalid {
                        theme().destructive
                    } else {
                        theme().muted_foreground
                    }
                })),
        )
}

#[component]
pub fn InputGroupStates() -> impl IntoElement {
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_x_8()
        .gap_y_6()
        .child(state_group(State {
            label: "Invalid",
            note: "Enter a whole address.",
            value: "ada@",
            invalid: true,
            ..State::default()
        }))
        .child(state_group(State {
            label: "Read-only",
            note: "Copy still works.",
            value: "ACC-20931",
            readonly: true,
            ..State::default()
        }))
        .child(state_group(State {
            label: "Disabled",
            note: "Nothing takes presses.",
            value: "Europe (Frankfurt)",
            disabled: true,
            ..State::default()
        }))
}`,
  },
};
