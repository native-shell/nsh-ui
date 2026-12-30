// Generated from `../pages/toggle.tsx` and `tests/samples/toggle.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic, Strikethrough, Underline } from "nsh-icon-lucide";
import { Toggle } from "nsh-ui";

export function ToggleOverview() {
  const bold = signal(true);
  const italic = signal(false);
  const underline = signal(false);
  const strike = signal(false);
  const style = () =>
    [
      bold() ? "font-semibold" : "",
      italic() ? "italic" : "",
      underline() ? "underline" : strike() ? "line-through" : "",
    ].join(" ");
  return (
    <View class="w-full sm:max-w-[460px] rounded-xl border border-border bg-card">
      <View class="flex-row items-center gap-1 border-b border-border p-2">
        <Toggle
          size="sm"
          pressed={bold()}
          onChange={(e) => bold.set(e.pressed)}
          accessibilityLabel="Bold"
        >
          <Icon icon={Bold} size={14} />
        </Toggle>
        <Toggle
          size="sm"
          pressed={italic()}
          onChange={(e) => italic.set(e.pressed)}
          accessibilityLabel="Italic"
        >
          <Icon icon={Italic} size={14} />
        </Toggle>
        <Toggle
          size="sm"
          pressed={underline()}
          onChange={(e) => underline.set(e.pressed)}
          accessibilityLabel="Underline"
        >
          <Icon icon={Underline} size={14} />
        </Toggle>
        <Toggle
          size="sm"
          pressed={strike()}
          onChange={(e) => strike.set(e.pressed)}
          accessibilityLabel="Strikethrough"
        >
          <Icon icon={Strikethrough} size={14} />
        </Toggle>
      </View>
      <View class="gap-2 p-5">
        <Text class="text-xs font-medium text-muted-foreground">
          Release notes
        </Text>
        <Text class={\`text-base leading-7 text-card-foreground \${style()}\`}>
          Charts now load twice as fast, and every table remembers its sort
          order between visits.
        </Text>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{Size, toggle};

#[component]
pub fn ToggleOverview() -> impl IntoElement {
    let bold = signal(true);
    let italic = signal(false);
    let underline = signal(false);
    let strike = signal(false);
    let tools = [
        (Lucide::Bold, "Bold", bold),
        (Lucide::Italic, "Italic", italic),
        (Lucide::Underline, "Underline", underline),
        (Lucide::Strikethrough, "Strikethrough", strike),
    ];
    view()
        .w_full()
        .max_w(px(460.0))
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_1()
                .border_b_1()
                .border_color(move || theme().border)
                .p_2()
                .children(tools.map(|(glyph, label, on)| {
                    toggle()
                        .size(Size::Sm)
                        .pressed(on)
                        .on_change(move |pressed: &bool| on.set(*pressed))
                        .accessibility_label(label)
                        .child(icon(glyph).size(px(14.0)))
                })),
        )
        .child(
            view()
                .gap_2()
                .p_5()
                .child(
                    text("Release notes")
                        .text_xs()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    text(
                        "Charts now load twice as fast, and every table \\
                         remembers its sort order between visits.",
                    )
                    .text_base()
                    .line_height(px(28.0))
                    .text_color(move || theme().card_foreground)
                    .style_when(bold, |s| s.font_weight(FontWeight::SEMIBOLD))
                    .style_when(italic, |s| s.italic())
                    .style_when(
                        move || strike.get() && !underline.get(),
                        |s| s.line_through(),
                    )
                    .style_when(underline, |s| s.underline()),
                ),
        )
}`,
  },

  default: {
    tsx: `import { type JSX, signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleDefault() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Live on accessibilityLabel="Bold">
        <Icon icon={Bold} />
      </Live>
      <Live accessibilityLabel="Italic">
        <Icon icon={Italic} />
      </Live>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{ToggleElement, toggle};

fn live(on: bool) -> ToggleElement {
    let on = signal(on);
    toggle()
        .pressed(on)
        .on_change(move |pressed: &bool| on.set(*pressed))
}

#[component]
pub fn ToggleDefault() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            live(true)
                .accessibility_label("Bold")
                .child(icon(Lucide::Bold)),
        )
        .child(
            live(false)
                .accessibility_label("Italic")
                .child(icon(Lucide::Italic)),
        )
}`,
  },

  outline: {
    tsx: `import { type JSX, signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleOutline() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Live variant="outline" on accessibilityLabel="Bold">
        <Icon icon={Bold} />
      </Live>
      <Live variant="outline" accessibilityLabel="Italic">
        <Icon icon={Italic} />
      </Live>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{ToggleElement, ToggleVariant, toggle};

fn live(on: bool) -> ToggleElement {
    let on = signal(on);
    toggle()
        .pressed(on)
        .on_change(move |pressed: &bool| on.set(*pressed))
}

#[component]
pub fn ToggleOutline() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            live(true)
                .variant(ToggleVariant::Outline)
                .accessibility_label("Bold")
                .child(icon(Lucide::Bold)),
        )
        .child(
            live(false)
                .variant(ToggleVariant::Outline)
                .accessibility_label("Italic")
                .child(icon(Lucide::Italic)),
        )
}`,
  },

  sizes: {
    tsx: `import { type JSX, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic, Star } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const iconSizes: Record<Size, number> = { xs: 12, sm: 14, md: 16, lg: 16 };

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <Live size={size} on accessibilityLabel={\`Bold, \${size}\`}>
            <Icon icon={Bold} size={iconSizes[size]} />
          </Live>
          <Live
            size={size}
            variant="outline"
            accessibilityLabel={\`Italic, \${size}\`}
          >
            <Icon icon={Italic} size={iconSizes[size]} />
          </Live>
          <Live size={size} variant="outline">
            <Icon icon={Star} size={iconSizes[size]} />
            <Text>Starred</Text>
          </Live>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{Size, ToggleElement, ToggleVariant, toggle};

const SIZES: [(Size, f32); 4] = [
    (Size::Xs, 12.0),
    (Size::Sm, 14.0),
    (Size::Md, 16.0),
    (Size::Lg, 16.0),
];

fn live(on: bool) -> ToggleElement {
    let on = signal(on);
    toggle()
        .pressed(on)
        .on_change(move |pressed: &bool| on.set(*pressed))
}

#[component]
pub fn ToggleSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, icon_size)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                live(true)
                    .size(size)
                    .accessibility_label(format!("Bold, {}", size.as_str()))
                    .child(icon(Lucide::Bold).size(px(icon_size))),
            )
            .child(
                live(false)
                    .size(size)
                    .variant(ToggleVariant::Outline)
                    .accessibility_label(format!("Italic, {}", size.as_str()))
                    .child(icon(Lucide::Italic).size(px(icon_size))),
            )
            .child(
                live(false)
                    .size(size)
                    .variant(ToggleVariant::Outline)
                    .child(icon(Lucide::Star).size(px(icon_size)))
                    .child("Starred"),
            )
    }))
}`,
  },

  states: {
    tsx: `import { type JSX, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bookmark } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

const states: { label: string; pressed?: boolean; disabled?: boolean }[] = [
  { label: "Off" },
  { label: "On", pressed: true },
  { label: "Disabled", disabled: true },
  { label: "Disabled, on", disabled: true, pressed: true },
];

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleStates() {
  return (
    <View class="flex-row flex-wrap items-center gap-x-6 gap-y-4">
      {states.map((s) => (
        <Live variant="outline" on={s.pressed} disabled={s.disabled}>
          <Icon icon={Bookmark} size={16} />
          <Text>{s.label}</Text>
        </Live>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{ToggleElement, ToggleVariant, toggle};

struct State {
    label: &'static str,
    pressed: bool,
    disabled: bool,
}

const STATES: [State; 4] = [
    State {
        label: "Off",
        pressed: false,
        disabled: false,
    },
    State {
        label: "On",
        pressed: true,
        disabled: false,
    },
    State {
        label: "Disabled",
        pressed: false,
        disabled: true,
    },
    State {
        label: "Disabled, on",
        pressed: true,
        disabled: true,
    },
];

fn live(on: bool) -> ToggleElement {
    let on = signal(on);
    toggle()
        .pressed(on)
        .on_change(move |pressed: &bool| on.set(*pressed))
}

#[component]
pub fn ToggleStates() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_x_6()
        .gap_y_4()
        .children(STATES.map(|s| {
            live(s.pressed)
                .variant(ToggleVariant::Outline)
                .disabled(s.disabled)
                .child(icon(Lucide::Bookmark))
                .child(s.label)
        }))
}`,
  },

  filters: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Heart, Star } from "nsh-icon-lucide";
import { Toggle } from "nsh-ui";

export function ToggleFilters() {
  const starred = signal(true);
  const liked = signal(false);
  const unread = signal(false);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Toggle
        variant="outline"
        size="sm"
        pressed={starred()}
        onChange={(e) => starred.set(e.pressed)}
      >
        <Icon icon={Star} size={14} />
        <Text>Starred</Text>
      </Toggle>
      <Toggle
        variant="outline"
        size="sm"
        pressed={liked()}
        onChange={(e) => liked.set(e.pressed)}
      >
        <Icon icon={Heart} size={14} />
        <Text>Liked</Text>
      </Toggle>
      <Toggle
        variant="outline"
        size="sm"
        pressed={unread()}
        onChange={(e) => unread.set(e.pressed)}
      >
        <Text>Unread only</Text>
      </Toggle>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{Size, ToggleElement, ToggleVariant, toggle};

fn filter(on: Signal<bool>) -> ToggleElement {
    toggle()
        .variant(ToggleVariant::Outline)
        .size(Size::Sm)
        .pressed(on)
        .on_change(move |pressed: &bool| on.set(*pressed))
}

#[component]
pub fn ToggleFilters() -> impl IntoElement {
    let starred = signal(true);
    let liked = signal(false);
    let unread = signal(false);
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            filter(starred)
                .child(icon(Lucide::Star).size(px(14.0)))
                .child("Starred"),
        )
        .child(
            filter(liked)
                .child(icon(Lucide::Heart).size(px(14.0)))
                .child("Liked"),
        )
        .child(filter(unread).child("Unread only"))
}`,
  },
};
