// Generated from `../pages/card.tsx` and `tests/samples/card.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  type InputRef,
  Label,
} from "nsh-ui";

export function CardOverview() {
  const email = signal<InputRef>();
  const password = signal<InputRef>();
  const remember = signal(true);
  return (
    <Card class="w-full sm:max-w-[380px]">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Enter your email below to sign in to your account.
        </CardDescription>
        <CardAction>
          {/* The button is taller than the title's line: centered on it, not below it. */}
          <Button variant="link" size="sm" class="-my-1.5 px-0">
            Sign up
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent class="gap-4">
        <View class="gap-2">
          <Label htmlFor={email()}>
            <Text>Email</Text>
          </Label>
          <Input
            ref={email}
            placeholder="m@example.com"
            accessibilityLabel="Email"
            autoComplete="email"
          />
        </View>
        <View class="gap-2">
          <View class="flex-row items-center justify-between">
            <Label htmlFor={password()}>
              <Text>Password</Text>
            </Label>
            <Button variant="link" size="xs" class="px-0">
              Forgot your password?
            </Button>
          </View>
          <Input
            ref={password}
            masked
            defaultValue="hunter22"
            accessibilityLabel="Password"
          />
        </View>
        <Checkbox
          checked={remember()}
          onChange={(e) => remember.set(e.checked)}
        >
          Remember me for 30 days
        </Checkbox>
      </CardContent>
      <CardFooter class="flex-col items-stretch gap-2">
        <Button>Sign in</Button>
        <Button variant="outline">Sign in with GitHub</Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: `use nsh_core::{AutoFill, prelude::*};
use nsh_ui::{
    ButtonVariant, Input, Size, button, card, card_action, card_content,
    card_description, card_footer, card_header, card_title, checkbox, input,
    label,
};

#[component]
pub fn CardOverview() -> impl IntoElement {
    let email = component_ref::<Input>();
    let password = component_ref::<Input>();
    let remember = signal(true);
    card()
        .w_full()
        .max_w(px(380.0))
        .child(
            card_header()
                .child(card_title().child("Sign in"))
                .child(card_description().child(
                    "Enter your email below to sign in to your account.",
                ))
                .child(
                    card_action().child(
                        // The button is taller than the title's line: centered
                        // on it, not below it.
                        button()
                            .variant(ButtonVariant::Link)
                            .size(Size::Sm)
                            .my(px(-6.0))
                            .px_0()
                            .child("Sign up"),
                    ),
                ),
        )
        .child(
            card_content()
                .gap_4()
                .child(
                    view()
                        .gap_2()
                        .child(label().html_for(email).child("Email"))
                        .child(
                            input()
                                .component_ref(&email)
                                .placeholder("m@example.com")
                                .accessibility_label("Email")
                                .auto_complete(AutoFill::Email),
                        ),
                )
                .child(
                    view()
                        .gap_2()
                        .child(
                            view()
                                .flex_row()
                                .items_center()
                                .justify_between()
                                .child(
                                    label()
                                        .html_for(password)
                                        .child("Password"),
                                )
                                .child(
                                    button()
                                        .variant(ButtonVariant::Link)
                                        .size(Size::Xs)
                                        .px_0()
                                        .child("Forgot your password?"),
                                ),
                        )
                        .child(
                            input()
                                .component_ref(&password)
                                .masked(true)
                                .default_value("hunter22")
                                .accessibility_label("Password"),
                        ),
                )
                .child(
                    checkbox()
                        .checked(remember)
                        .on_change(move |checked: &bool| remember.set(*checked))
                        .child("Remember me for 30 days"),
                ),
        )
        .child(
            card_footer()
                .flex_col()
                .items_stretch()
                .gap_2()
                .child(button().child("Sign in"))
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .child("Sign in with GitHub"),
                ),
        )
}`,
  },

  figures: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "nsh-ui";

const stats = [
  {
    title: "Total revenue",
    value: "$15,231.89",
    note: "+20.1% from last month",
    trend: "+20.1%",
  },
  {
    title: "Subscriptions",
    value: "+2,350",
    note: "+180.1% from last month",
    trend: "+180%",
  },
];

export function CardFigures() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {stats.map((s) => (
        <Card class="w-full sm:w-[260px]">
          <CardHeader>
            <CardDescription>
              <Text>{s.title}</Text>
            </CardDescription>
            <CardTitle class="text-2xl leading-none tabular-nums">
              <Text>{s.value}</Text>
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <Text>{s.trend}</Text>
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter>
            <Text class="text-xs text-muted-foreground">{s.note}</Text>
          </CardFooter>
        </Card>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{LineHeight, prelude::*};
use nsh_ui::{
    BadgeVariant, badge, card, card_action, card_description, card_footer,
    card_header, card_title,
};

struct Stat {
    title: &'static str,
    value: &'static str,
    note: &'static str,
    trend: &'static str,
}

const STATS: [Stat; 2] = [
    Stat {
        title: "Total revenue",
        value: "$15,231.89",
        note: "+20.1% from last month",
        trend: "+20.1%",
    },
    Stat {
        title: "Subscriptions",
        value: "+2,350",
        note: "+180.1% from last month",
        trend: "+180%",
    },
];

#[component]
pub fn CardFigures() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_4()
        .children(STATS.map(|stat| {
            card()
                .w(px(260.0))
                .child(
                    card_header()
                        .child(card_description().child(stat.title))
                        .child(
                            card_title()
                                .text_2xl()
                                .line_height(LineHeight::Multiple(1.0))
                                .tabular_nums()
                                .child(stat.value),
                        )
                        .child(
                            card_action().child(
                                badge()
                                    .variant(BadgeVariant::Outline)
                                    .child(stat.trend),
                            ),
                        ),
                )
                .child(
                    card_footer().child(
                        text(stat.note)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
                )
        }))
}`,
  },

  dividers: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Switch,
} from "nsh-ui";

const messages = [
  { title: "Your call has been confirmed.", time: "1 hour ago" },
  { title: "You have a new message.", time: "1 hour ago" },
  { title: "Your subscription is expiring soon.", time: "2 hours ago" },
];

export function CardDividers() {
  const push = signal(false);
  return (
    <Card class="w-full sm:max-w-[380px]">
      <CardHeader class="border-b border-border pb-6">
        <CardTitle>
          <Text>Notifications</Text>
        </CardTitle>
        <CardDescription>
          <Text>You have 3 unread messages.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-4">
        <View class="flex-row items-center gap-4 rounded-md border border-border p-4">
          <View class="flex-1 gap-1">
            <Text class="text-sm font-medium text-card-foreground">
              Push notifications
            </Text>
            <Text class="text-sm text-muted-foreground">
              Send notifications to this device.
            </Text>
          </View>
          <Switch
            checked={push()}
            onChange={(e) => push.set(e.checked)}
            accessibilityLabel="Push notifications"
          />
        </View>
        {messages.map((m) => (
          <View class="flex-row items-start gap-3">
            <View class="mt-1.5 size-2 rounded-full bg-primary" />
            <View class="flex-1 gap-1">
              <Text class="text-sm font-medium text-card-foreground">
                {m.title}
              </Text>
              <Text class="text-sm text-muted-foreground">{m.time}</Text>
            </View>
          </View>
        ))}
      </CardContent>
      <CardFooter class="border-t border-border pt-6">
        <Button class="flex-1" icon="check">
          <Text>Mark all as read</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    IconName, button, card, card_content, card_description, card_footer,
    card_header, card_title, switch,
};

const MESSAGES: [(&str, &str); 3] = [
    ("Your call has been confirmed.", "1 hour ago"),
    ("You have a new message.", "1 hour ago"),
    ("Your subscription is expiring soon.", "2 hours ago"),
];

fn lines(title: &'static str, note: &'static str) -> impl IntoElement {
    view()
        .flex_1()
        .gap_1()
        .child(
            text(title)
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(move || theme().card_foreground),
        )
        .child(
            text(note)
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
}

#[component]
pub fn CardDividers() -> impl IntoElement {
    let push = signal(false);
    card()
        .w_full()
        .max_w(px(380.0))
        .child(
            card_header()
                .border_b_1()
                .border_color(move || theme().border)
                .pb_6()
                .child(card_title().child("Notifications"))
                .child(card_description().child("You have 3 unread messages.")),
        )
        .child(
            card_content()
                .gap_4()
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_4()
                        .rounded_md()
                        .border_1()
                        .border_color(move || theme().border)
                        .p_4()
                        .child(lines(
                            "Push notifications",
                            "Send notifications to this device.",
                        ))
                        .child(
                            switch()
                                .checked(push)
                                .on_change(move |checked: &bool| {
                                    push.set(*checked)
                                })
                                .accessibility_label("Push notifications"),
                        ),
                )
                .children(MESSAGES.map(|(title, time)| {
                    view()
                        .flex_row()
                        .items_start()
                        .gap_3()
                        .child(
                            view()
                                .mt_1p5()
                                .size_2()
                                .rounded_full()
                                .bg(move || theme().primary),
                        )
                        .child(lines(title, time))
                })),
        )
        .child(
            card_footer()
                .border_t_1()
                .border_color(move || theme().border)
                .pt_6()
                .child(
                    button()
                        .flex_1()
                        .icon(IconName::Check)
                        .child("Mark all as read"),
                ),
        )
}`,
  },

  plain: {
    tsx: `import { Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "nsh-ui";

const projects = [
  { name: "acme-web", note: "Deployed 2 minutes ago" },
  { name: "acme-api", note: "Deployed yesterday" },
];

export function CardPlain() {
  return (
    <Card class="w-full sm:w-[260px]">
      <CardHeader>
        <CardTitle>
          <Text>Projects</Text>
        </CardTitle>
        <CardDescription>
          <Text>Two active.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-3">
        {projects.map((p) => (
          <View class="gap-0.5">
            <Text class="font-mono text-sm text-card-foreground">{p.name}</Text>
            <Text class="text-xs text-muted-foreground">{p.note}</Text>
          </View>
        ))}
      </CardContent>
    </Card>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{card, card_content, card_description, card_header, card_title};

const PROJECTS: [(&str, &str); 2] = [
    ("acme-web", "Deployed 2 minutes ago"),
    ("acme-api", "Deployed yesterday"),
];

#[component]
pub fn CardPlain() -> impl IntoElement {
    card()
        .w(px(260.0))
        .child(
            card_header()
                .child(card_title().child("Projects"))
                .child(card_description().child("Two active.")),
        )
        .child(
            card_content()
                .gap_3()
                .children(PROJECTS.map(|(name, note)| {
                    view()
                        .gap_0p5()
                        .child(
                            text(name)
                                .font_family(move || {
                                    theme()
                                        .font_mono
                                        .clone()
                                        .unwrap_or("monospace".into())
                                })
                                .text_sm()
                                .text_color(move || theme().card_foreground),
                        )
                        .child(
                            text(note)
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        )
                })),
        )
}`,
  },

  dense: {
    tsx: `import { Text, View } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ThemeScope,
} from "nsh-ui";

const projects = [
  { name: "acme-web", note: "Deployed 2 minutes ago" },
  { name: "acme-api", note: "Deployed yesterday" },
];

function ProjectsCard() {
  return (
    <Card class="w-full sm:w-[260px]">
      <CardHeader>
        <CardTitle>
          <Text>Projects</Text>
        </CardTitle>
        <CardDescription>
          <Text>Two active.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-3">
        {projects.map((p) => (
          <View class="gap-0.5">
            <Text class="font-mono text-sm text-card-foreground">{p.name}</Text>
            <Text class="text-xs text-muted-foreground">{p.note}</Text>
          </View>
        ))}
      </CardContent>
    </Card>
  );
}

export function CardDense() {
  return (
    <ThemeScope
      tokens={{ "card-shadow": 0, "card-padding": "16px", "card-gap": "12px" }}
    >
      <ProjectsCard />
    </ThemeScope>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ScopeTokens, card, card_content, card_description, card_header, card_title,
    theme_scope,
};

const PROJECTS: [(&str, &str); 2] = [
    ("acme-web", "Deployed 2 minutes ago"),
    ("acme-api", "Deployed yesterday"),
];

fn projects_card() -> impl IntoElement {
    card()
        .w(px(260.0))
        .child(
            card_header()
                .child(card_title().child("Projects"))
                .child(card_description().child("Two active.")),
        )
        .child(
            card_content()
                .gap_3()
                .children(PROJECTS.map(|(name, note)| {
                    view()
                        .gap_0p5()
                        .child(
                            text(name)
                                .font_family(move || {
                                    theme()
                                        .font_mono
                                        .clone()
                                        .unwrap_or("monospace".into())
                                })
                                .text_sm()
                                .text_color(move || theme().card_foreground),
                        )
                        .child(
                            text(note)
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        )
                })),
        )
}

#[component]
pub fn CardDense() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("card-shadow", 0)
                .set("card-padding", "16px")
                .set("card-gap", "12px"),
        )
        .child(projects_card())
}`,
  },
};
