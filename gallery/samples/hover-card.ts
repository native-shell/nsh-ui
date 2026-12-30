// Generated from `../pages/hover-card.tsx` and `tests/samples/hover_card.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, Button, HoverCard } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

export function HoverCardOverview() {
  return (
    <HoverCard
      trigger={
        <Button variant="link">
          <Text>@ada</Text>
        </Button>
      }
    >
      <Profile person={people.ada} />
    </HoverCard>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, avatar, button, hover_card};

#[derive(Clone, Copy)]
struct Person {
    name: &'static str,
    handle: &'static str,
    about: &'static str,
    joined: &'static str,
}

const ADA: Person = Person {
    name: "Ada Lovelace",
    handle: "@ada",
    about: "Writes the notes nobody else reads twice. Maps, engines and long \\
            footnotes.",
    joined: "Joined December 2021",
};

fn profile(person: Person) -> impl IntoElement {
    view()
        .flex_row()
        .gap_4()
        .child(avatar().name(person.name))
        .child(
            view()
                .flex_1()
                .gap_1()
                .child(
                    text(person.name)
                        .text_sm()
                        .font_weight(FontWeight::SEMIBOLD),
                )
                .child(
                    text(person.handle)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(text(person.about).text_sm())
                .child(
                    text(person.joined)
                        .pt_1()
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}

#[component]
pub fn HoverCardOverview() -> impl IntoElement {
    hover_card()
        .trigger(button().variant(ButtonVariant::Link).child(ADA.handle))
        .child(profile(ADA))
}`,
  },

  mentions: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, HoverCard } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

function Mention(props: { person: Person }) {
  return (
    <HoverCard
      trigger={
        <Text class="text-sm font-medium text-foreground underline">
          {props.person.handle}
        </Text>
      }
    >
      <Profile person={props.person} />
    </HoverCard>
  );
}

function LinkPreview() {
  return (
    <View class="gap-2">
      <View class="h-24 rounded-md bg-muted" />
      <Text class="text-sm font-semibold">Search, rebuilt: the design</Text>
      <Text class="text-sm text-muted-foreground">
        Why results come back in pages, how ranking is tuned, and what we left
        for later.
      </Text>
      <Text class="text-xs text-muted-foreground">docs.example.com</Text>
    </View>
  );
}

export function HoverCardMentions() {
  return (
    <View class="w-full sm:max-w-[560px] gap-3 rounded-lg border border-border p-4">
      <View class="flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <Text class="text-sm text-muted-foreground">Reviewed by</Text>
        <Mention person={people.ada} />
        <Mention person={people.grace} />
      </View>
      <View class="flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <Text class="text-sm text-muted-foreground">Notes</Text>
        <HoverCard
          placement="top"
          align="start"
          class="w-80"
          trigger={
            <Text class="text-sm font-medium text-foreground underline">
              Search, rebuilt: the design
            </Text>
          }
        >
          <LinkPreview />
        </HoverCard>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{avatar, hover_card};

#[derive(Clone, Copy)]
struct Person {
    name: &'static str,
    handle: &'static str,
    about: &'static str,
    joined: &'static str,
}

const ADA: Person = Person {
    name: "Ada Lovelace",
    handle: "@ada",
    about: "Writes the notes nobody else reads twice. Maps, engines and long \\
            footnotes.",
    joined: "Joined December 2021",
};

const GRACE: Person = Person {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
};

fn profile(person: Person) -> impl IntoElement {
    view()
        .flex_row()
        .gap_4()
        .child(avatar().name(person.name))
        .child(
            view()
                .flex_1()
                .gap_1()
                .child(
                    text(person.name)
                        .text_sm()
                        .font_weight(FontWeight::SEMIBOLD),
                )
                .child(
                    text(person.handle)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(text(person.about).text_sm())
                .child(
                    text(person.joined)
                        .pt_1()
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}

fn mention(person: Person) -> impl IntoElement {
    hover_card()
        .trigger(
            text(person.handle)
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(move || theme().foreground)
                .underline(),
        )
        .child(profile(person))
}

fn link_preview() -> impl IntoElement {
    view()
        .gap_2()
        .child(view().h_24().rounded_md().bg(move || theme().muted))
        .child(
            text("Search, rebuilt: the design")
                .text_sm()
                .font_weight(FontWeight::SEMIBOLD),
        )
        .child(
            text(
                "Why results come back in pages, how ranking is tuned, and \\
                 what we left for later.",
            )
            .text_sm()
            .text_color(move || theme().muted_foreground),
        )
        .child(
            text("docs.example.com")
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}

#[component]
pub fn HoverCardMentions() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(560.0))
        .gap_3()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .p_4()
        .child(
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_x_3()
                .gap_y_1()
                .child(
                    text("Reviewed by")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(mention(ADA))
                .child(mention(GRACE)),
        )
        .child(
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_x_3()
                .gap_y_1()
                .child(
                    text("Notes")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    hover_card()
                        .placement(Placement::Top)
                        .align(Align::Start)
                        .style(|s| s.w_80())
                        .trigger(
                            text("Search, rebuilt: the design")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(move || theme().foreground)
                                .underline(),
                        )
                        .child(link_preview()),
                ),
        )
}`,
  },

  sides: {
    tsx: `import { Text, View } from "nsh";
import { Button, HoverCard } from "nsh-ui";

const sides = ["top", "right", "bottom", "left"] as const;

const title = (s: string) => s[0].toUpperCase() + s.slice(1);

export function HoverCardSides() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sides.map((p) => (
        <HoverCard
          placement={p}
          class="w-44 p-3"
          trigger={
            <Button variant="outline">
              <Text>{title(p)}</Text>
            </Button>
          }
        >
          <Text class="text-sm">{\`Placed \${p}.\`}</Text>
        </HoverCard>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, hover_card};

const SIDES: [(Placement, &str, &str); 4] = [
    (Placement::Top, "Top", "Placed top."),
    (Placement::Right, "Right", "Placed right."),
    (Placement::Bottom, "Bottom", "Placed bottom."),
    (Placement::Left, "Left", "Placed left."),
];

#[component]
pub fn HoverCardSides() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(SIDES.map(|(side, title, placed)| {
            hover_card()
                .placement(side)
                .style(|s| s.w_44().p_3())
                .trigger(button().variant(ButtonVariant::Outline).child(title))
                .child(text(placed).text_sm())
        }))
}`,
  },

  delays: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, Badge, HoverCard } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

export function HoverCardDelays() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {[
        { label: "At once", open: 0, close: 300 },
        { label: "Default", open: 600, close: 300 },
        { label: "Slow, stays", open: 1000, close: Infinity },
      ].map((d) => (
        <HoverCard
          openDelay={d.open}
          closeDelay={d.close}
          trigger={
            <Badge variant="secondary">
              <Text>{d.label}</Text>
            </Badge>
          }
        >
          <Profile person={people.grace} />
        </HoverCard>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, avatar, badge, hover_card};

/// Each card's name, and its delays in milliseconds.
const DELAYS: [(&str, f64, f64); 3] = [
    ("At once", 0.0, 300.0),
    ("Default", 600.0, 300.0),
    ("Slow, stays", 1000.0, f64::INFINITY),
];

#[derive(Clone, Copy)]
struct Person {
    name: &'static str,
    handle: &'static str,
    about: &'static str,
    joined: &'static str,
}

const GRACE: Person = Person {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
};

fn profile(person: Person) -> impl IntoElement {
    view()
        .flex_row()
        .gap_4()
        .child(avatar().name(person.name))
        .child(
            view()
                .flex_1()
                .gap_1()
                .child(
                    text(person.name)
                        .text_sm()
                        .font_weight(FontWeight::SEMIBOLD),
                )
                .child(
                    text(person.handle)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(text(person.about).text_sm())
                .child(
                    text(person.joined)
                        .pt_1()
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}

#[component]
pub fn HoverCardDelays() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(DELAYS.map(|(label, open, close)| {
            hover_card()
                .open_delay(open)
                .close_delay(close)
                .trigger(badge().variant(BadgeVariant::Secondary).child(label))
                .child(profile(GRACE))
        }))
}`,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Avatar, Button, HoverCard, Switch } from "nsh-ui";

const people = {
  ada: {
    name: "Ada Lovelace",
    handle: "@ada",
    about:
      "Writes the notes nobody else reads twice. Maps, engines and long footnotes.",
    joined: "Joined December 2021",
  },
  grace: {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
  },
};

type Person = (typeof people)["ada"];

function Profile(props: { person: Person }) {
  return (
    <View class="flex-row gap-4">
      <Avatar name={props.person.name} />
      <View class="flex-1 gap-1">
        <Text class="text-sm font-semibold">{props.person.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.person.handle}</Text>
        <Text class="text-sm">{props.person.about}</Text>
        <Text class="pt-1 text-xs text-muted-foreground">
          {props.person.joined}
        </Text>
      </View>
    </View>
  );
}

export function HoverCardControlled() {
  const open = signal(false);
  const reason = signal("—");
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <HoverCard
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          reason.set(e.reason);
        }}
        trigger={
          <Button variant="link">
            <Text>@grace</Text>
          </Button>
        }
      >
        <Profile person={people.grace} />
      </HoverCard>
      <Switch checked={open()} onChange={(e) => open.set(e.checked)}>
        <Text>Open</Text>
      </Switch>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, HoverCardEvent, avatar, button, hover_card, switch,
};

#[derive(Clone, Copy)]
struct Person {
    name: &'static str,
    handle: &'static str,
    about: &'static str,
    joined: &'static str,
}

const GRACE: Person = Person {
    name: "Grace Hopper",
    handle: "@grace",
    about: "Compilers, nanoseconds and plain words for machines.",
    joined: "Joined March 2022",
};

fn profile(person: Person) -> impl IntoElement {
    view()
        .flex_row()
        .gap_4()
        .child(avatar().name(person.name))
        .child(
            view()
                .flex_1()
                .gap_1()
                .child(
                    text(person.name)
                        .text_sm()
                        .font_weight(FontWeight::SEMIBOLD),
                )
                .child(
                    text(person.handle)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(text(person.about).text_sm())
                .child(
                    text(person.joined)
                        .pt_1()
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}

#[component]
pub fn HoverCardControlled() -> impl IntoElement {
    let open = signal(false);
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_6()
        .child(
            hover_card()
                .open(move || Some(open.get()))
                .on_open_change(move |e: &HoverCardEvent| {
                    if let HoverCardEvent::OpenChange(next, _) = e {
                        open.set(*next);
                    }
                })
                .trigger(
                    button().variant(ButtonVariant::Link).child(GRACE.handle),
                )
                .child(profile(GRACE)),
        )
        .child(
            switch()
                .checked(open)
                .on_change(move |checked: &bool| open.set(*checked))
                .child("Open"),
        )
}`,
  },
};
