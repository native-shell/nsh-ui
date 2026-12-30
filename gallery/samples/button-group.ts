// Generated from `../pages/button-group.tsx` and `tests/samples/button_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-ui";

export function ButtonGroupOverview() {
  const saved = signal("Draft");
  return (
    <View class="w-full sm:max-w-[560px] flex-row items-center gap-3 rounded-xl border border-border bg-card p-3">
      <Text class="flex-1 text-sm font-medium text-foreground">{\`Quarterly report · \${saved()}\`}</Text>
      <ButtonGroup accessibilityLabel="Navigate">
        <Button
          variant="outline"
          size="sm"
          iconOnly
          icon="chevron-left"
          accessibilityLabel="Previous"
        />
        <Button
          variant="outline"
          size="sm"
          iconOnly
          icon="chevron-right"
          accessibilityLabel="Next"
        />
      </ButtonGroup>
      <ButtonGroup accessibilityLabel="Save">
        <Button size="sm" onPress={() => saved.set("Saved")}>
          <Text>Save</Text>
        </Button>
        <ButtonGroupSeparator />
        <DropdownMenu
          align="end"
          trigger={
            <Button
              size="sm"
              iconOnly
              icon="chevron-down"
              accessibilityLabel="More save options"
            />
          }
        >
          <DropdownMenuItem onSelect={() => saved.set("Saved as a copy")}>
            <Text>Save a copy</Text>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => saved.set("Saved as a template")}>
            <Text>Save as template</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      </ButtonGroup>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, Size, button, button_group,
    button_group_separator, dropdown_menu, dropdown_menu_item,
};

#[component]
pub fn ButtonGroupOverview() -> impl IntoElement {
    let saved = signal("Draft");
    view()
        .w_full()
        .max_w(px(560.0))
        .flex_row()
        .items_center()
        .gap_3()
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .p_3()
        .child(
            text(move || format!("Quarterly report · {}", saved.get()))
                .flex_1()
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(move || theme().foreground),
        )
        .child(
            button_group()
                .accessibility_label("Navigate")
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(Size::Sm)
                        .icon_only(true)
                        .icon(IconName::ChevronLeft)
                        .accessibility_label("Previous"),
                )
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(Size::Sm)
                        .icon_only(true)
                        .icon(IconName::ChevronRight)
                        .accessibility_label("Next"),
                ),
        )
        .child(
            button_group()
                .accessibility_label("Save")
                .child(
                    button()
                        .size(Size::Sm)
                        .on_press(move |_: &_| saved.set("Saved"))
                        .child("Save"),
                )
                .child(button_group_separator())
                .child(
                    dropdown_menu()
                        .align(Align::End)
                        .trigger(
                            button()
                                .size(Size::Sm)
                                .icon_only(true)
                                .icon(IconName::ChevronDown)
                                .accessibility_label("More save options"),
                        )
                        .child(
                            dropdown_menu_item()
                                .on_select(move || saved.set("Saved as a copy"))
                                .child("Save a copy"),
                        )
                        .child(
                            dropdown_menu_item()
                                .on_select(move || {
                                    saved.set("Saved as a template")
                                })
                                .child("Save as template"),
                        ),
                ),
        )
}`,
  },

  outline: {
    tsx: `import { Text } from "nsh";
import { Button, ButtonGroup } from "nsh-ui";

export function ButtonGroupOutline() {
  return (
    <ButtonGroup accessibilityLabel="History">
      <Button variant="outline">
        <Text>Undo</Text>
      </Button>
      <Button variant="outline">
        <Text>Redo</Text>
      </Button>
      <Button variant="outline">
        <Text>History</Text>
      </Button>
    </ButtonGroup>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, button_group};

#[component]
pub fn ButtonGroupOutline() -> impl IntoElement {
    button_group().accessibility_label("History").children(
        ["Undo", "Redo", "History"]
            .map(|name| button().variant(ButtonVariant::Outline).child(name)),
    )
}`,
  },

  counts: {
    tsx: `import { signal } from "nsh";
import { Button, ButtonGroup, ButtonGroupText } from "nsh-ui";

export function ButtonGroupCounts() {
  const page = signal(3);
  return (
    <ButtonGroup accessibilityLabel="Pages">
      <Button
        variant="outline"
        iconOnly
        icon="chevron-left"
        accessibilityLabel="Previous page"
        disabled={page() <= 1}
        onPress={() => page.set(page() - 1)}
      />
      <ButtonGroupText>{\`\${page()} of 12\`}</ButtonGroupText>
      <Button
        variant="outline"
        iconOnly
        icon="chevron-right"
        accessibilityLabel="Next page"
        disabled={page() >= 12}
        onPress={() => page.set(page() + 1)}
      />
    </ButtonGroup>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, button, button_group, button_group_text,
};

#[component]
pub fn ButtonGroupCounts() -> impl IntoElement {
    let page = signal(3);
    button_group()
        .accessibility_label("Pages")
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .icon_only(true)
                .icon(IconName::ChevronLeft)
                .accessibility_label("Previous page")
                .disabled(move || page.get() <= 1)
                .on_press(move |_: &_| page.set(page.get() - 1)),
        )
        .child(
            button_group_text()
                .child(text(move || format!("{} of 12", page.get()))),
        )
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .icon_only(true)
                .icon(IconName::ChevronRight)
                .accessibility_label("Next page")
                .disabled(move || page.get() >= 12)
                .on_press(move |_: &_| page.set(page.get() + 1)),
        )
}`,
  },

  split: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  type ButtonVariant,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-ui";

function SplitDemo(props: { variant: ButtonVariant }) {
  const filled = props.variant !== "outline";
  return (
    <ButtonGroup accessibilityLabel={\`Merge, \${props.variant}\`}>
      <Button variant={props.variant}>
        <Text>Merge</Text>
      </Button>
      {filled ? <ButtonGroupSeparator /> : null}
      <DropdownMenu
        align="end"
        trigger={
          <Button
            variant={props.variant}
            iconOnly
            icon="chevron-down"
            accessibilityLabel="Merge options"
          />
        }
      >
        <DropdownMenuItem>
          <Text>Squash and merge</Text>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Text>Rebase and merge</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </ButtonGroup>
  );
}

export function ButtonGroupSplit() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {(["default", "secondary", "outline"] as ButtonVariant[]).map(
        (variant) => (
          <SplitDemo variant={variant} />
        ),
      )}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, button, button_group, button_group_separator,
    dropdown_menu, dropdown_menu_item,
};

fn split_demo(variant: ButtonVariant, name: &str) -> impl IntoElement {
    let filled = variant != ButtonVariant::Outline;
    button_group()
        .accessibility_label(format!("Merge, {name}"))
        .child(button().variant(variant).child("Merge"))
        .child(filled.then(button_group_separator))
        .child(
            dropdown_menu()
                .align(Align::End)
                .trigger(
                    button()
                        .variant(variant)
                        .icon_only(true)
                        .icon(IconName::ChevronDown)
                        .accessibility_label("Merge options"),
                )
                .child(dropdown_menu_item().child("Squash and merge"))
                .child(dropdown_menu_item().child("Rebase and merge")),
        )
}

#[component]
pub fn ButtonGroupSplit() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(split_demo(ButtonVariant::Default, "default"))
        .child(split_demo(ButtonVariant::Secondary, "secondary"))
        .child(split_demo(ButtonVariant::Outline, "outline"))
}`,
  },

  search: {
    tsx: `import { Button, ButtonGroup, Input } from "nsh-ui";

export function ButtonGroupSearch() {
  return (
    <ButtonGroup class="w-full sm:max-w-80" accessibilityLabel="Search">
      <Input placeholder="Search issues…" accessibilityLabel="Search issues" />
      <Button
        variant="outline"
        iconOnly
        icon="search"
        accessibilityLabel="Search"
      />
    </ButtonGroup>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, IconName, button, button_group, input};

#[component]
pub fn ButtonGroupSearch() -> impl IntoElement {
    button_group()
        .w_full()
        .max_w_80()
        .accessibility_label("Search")
        .child(
            input()
                .placeholder("Search issues…")
                .accessibility_label("Search issues"),
        )
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .icon_only(true)
                .icon(IconName::Search)
                .accessibility_label("Search"),
        )
}`,
  },

  amount: {
    tsx: `import { signal } from "nsh";
import { ButtonGroup, Input, Select } from "nsh-ui";

const currencies = [
  { value: "usd", title: "USD" },
  { value: "eur", title: "EUR" },
  { value: "hkd", title: "HKD" },
];

export function ButtonGroupAmount() {
  const currency = signal("usd");
  return (
    <ButtonGroup class="w-full sm:max-w-72" accessibilityLabel="Amount">
      <Input
        placeholder="0.00"
        keyboardType="decimal-pad"
        accessibilityLabel="Amount"
      />
      <Select
        items={currencies}
        value={currency()}
        onChange={(e) => currency.set(e.value ?? currency())}
        accessibilityLabel="Currency"
      />
    </ButtonGroup>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, button_group, input, select};

#[component]
pub fn ButtonGroupAmount() -> impl IntoElement {
    let currency = signal(SharedString::from("usd"));
    button_group()
        .w_full()
        .max_w_72()
        .accessibility_label("Amount")
        .child(
            input()
                .placeholder("0.00")
                .keyboard_type(KeyboardType::Decimal)
                .accessibility_label("Amount"),
        )
        .child(
            select()
                .items([
                    SelectItem::new("usd", "USD"),
                    SelectItem::new("eur", "EUR"),
                    SelectItem::new("hkd", "HKD"),
                ])
                .value(move || currency.get())
                .on_change(move |value: &Option<SharedString>| {
                    if let Some(value) = value {
                        currency.set(value.clone());
                    }
                })
                .accessibility_label("Currency"),
        )
}`,
  },

  label: {
    tsx: `import { signal, Text } from "nsh";
import { Button, ButtonGroup, ButtonGroupText, Select } from "nsh-ui";

const orders = [
  { value: "newest", title: "Newest" },
  { value: "oldest", title: "Oldest" },
  { value: "name", title: "Name" },
];

export function ButtonGroupLabel() {
  const order = signal("newest");
  return (
    <ButtonGroup accessibilityLabel="Sort">
      <ButtonGroupText>Sort by</ButtonGroupText>
      <Select
        items={orders}
        value={order()}
        onChange={(e) => order.set(e.value ?? order())}
        accessibilityLabel="Sort by"
      />
      <Button variant="outline">
        <Text>Apply</Text>
      </Button>
    </ButtonGroup>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, SelectItem, button, button_group, button_group_text, select,
};

#[component]
pub fn ButtonGroupLabel() -> impl IntoElement {
    let order = signal(SharedString::from("newest"));
    button_group()
        .accessibility_label("Sort")
        .child(button_group_text().child("Sort by"))
        .child(
            select()
                .items([
                    SelectItem::new("newest", "Newest"),
                    SelectItem::new("oldest", "Oldest"),
                    SelectItem::new("name", "Name"),
                ])
                .value(move || order.get())
                .on_change(move |value: &Option<SharedString>| {
                    if let Some(value) = value {
                        order.set(value.clone());
                    }
                })
                .accessibility_label("Sort by"),
        )
        .child(button().variant(ButtonVariant::Outline).child("Apply"))
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, ButtonGroup, ButtonGroupText, Input, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function ButtonGroupSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <ButtonGroup accessibilityLabel={\`Zoom, \${size}\`}>
            <Button
              size={size}
              variant="outline"
              iconOnly
              icon="minus"
              accessibilityLabel="Zoom out"
            />
            <ButtonGroupText size={size}>100%</ButtonGroupText>
            <Button
              size={size}
              variant="outline"
              iconOnly
              icon="plus"
              accessibilityLabel="Zoom in"
            />
          </ButtonGroup>
          <ButtonGroup accessibilityLabel={\`Copy link, \${size}\`}>
            <Input
              size={size}
              class="w-44"
              defaultValue="https://example.com"
              accessibilityLabel="Link"
              readonly
            />
            <Button size={size} variant="outline" icon="copy">
              <Text>Copy</Text>
            </Button>
          </ButtonGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, Size, button, button_group, button_group_text,
    input,
};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

#[component]
pub fn ButtonGroupSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, name)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                button_group()
                    .accessibility_label(format!("Zoom, {name}"))
                    .child(
                        button()
                            .size(size)
                            .variant(ButtonVariant::Outline)
                            .icon_only(true)
                            .icon(IconName::Minus)
                            .accessibility_label("Zoom out"),
                    )
                    .child(button_group_text().size(size).child("100%"))
                    .child(
                        button()
                            .size(size)
                            .variant(ButtonVariant::Outline)
                            .icon_only(true)
                            .icon(IconName::Plus)
                            .accessibility_label("Zoom in"),
                    ),
            )
            .child(
                button_group()
                    .accessibility_label(format!("Copy link, {name}"))
                    .child(
                        input()
                            .size(size)
                            .w_44()
                            .default_value("https://example.com")
                            .accessibility_label("Link")
                            .readonly(true),
                    )
                    .child(
                        button()
                            .size(size)
                            .variant(ButtonVariant::Outline)
                            .icon(IconName::Copy)
                            .child("Copy"),
                    ),
            )
    }))
}`,
  },

  vertical: {
    tsx: `import { Text, View } from "nsh";
import { Button, ButtonGroup } from "nsh-ui";

export function ButtonGroupVertical() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <ButtonGroup orientation="vertical" accessibilityLabel="Zoom">
        <Button
          variant="outline"
          iconOnly
          icon="plus"
          accessibilityLabel="Zoom in"
        />
        <Button
          variant="outline"
          iconOnly
          icon="minus"
          accessibilityLabel="Zoom out"
        />
      </ButtonGroup>
      <ButtonGroup orientation="vertical" accessibilityLabel="Arrange">
        <Button variant="outline">
          <Text>Bring forward</Text>
        </Button>
        <Button variant="outline">
          <Text>Send backward</Text>
        </Button>
        <Button variant="outline">
          <Text>Align</Text>
        </Button>
      </ButtonGroup>
    </View>
  );
}`,
    rust: `use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{ButtonVariant, IconName, button, button_group};

#[component]
pub fn ButtonGroupVertical() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button_group()
                .orientation(Axis::Vertical)
                .accessibility_label("Zoom")
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .icon_only(true)
                        .icon(IconName::Plus)
                        .accessibility_label("Zoom in"),
                )
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .icon_only(true)
                        .icon(IconName::Minus)
                        .accessibility_label("Zoom out"),
                ),
        )
        .child(
            button_group()
                .orientation(Axis::Vertical)
                .accessibility_label("Arrange")
                .children(["Bring forward", "Send backward", "Align"].map(
                    |name| button().variant(ButtonVariant::Outline).child(name),
                )),
        )
}`,
  },
};
