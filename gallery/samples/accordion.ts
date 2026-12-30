// Generated from `../pages/accordion.tsx` and `tests/samples/accordion.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh-ui";

const faq = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    answer:
      "Standard delivery takes 5–7 business days, express 2–3. Orders over $50 ship free.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    answer:
      "Return any item within 30 days in its original packaging for a full refund.",
  },
  {
    value: "support",
    title: "How do I reach support?",
    answer:
      "Write to us from the Help menu; we answer within one business day.",
  },
];

function Faq(props: { open: string[]; disabled?: string; all?: boolean }) {
  const open = signal(props.open);
  return (
    <Accordion
      value={open()}
      onChange={({ value }) => open.set(value)}
      disabled={props.all ?? false}
    >
      {faq.map((q) => (
        <AccordionItem value={q.value} disabled={q.value === props.disabled}>
          <AccordionTrigger>
            <Text>{q.title}</Text>
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-muted-foreground">{q.answer}</Text>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionOverview() {
  return (
    <View class="w-full sm:max-w-[480px]">
      <Faq open={["shipping"]} />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

struct Question {
    value: &'static str,
    title: &'static str,
    answer: &'static str,
}

const FAQ: [Question; 3] = [
    Question {
        value: "shipping",
        title: "What are your shipping options?",
        answer: "Standard delivery takes 5–7 business days, express 2–3. \\
                 Orders over $50 ship free.",
    },
    Question {
        value: "returns",
        title: "What is your return policy?",
        answer: "Return any item within 30 days in its original packaging for \\
                 a full refund.",
    },
    Question {
        value: "support",
        title: "How do I reach support?",
        answer: "Write to us from the Help menu; we answer within one business \\
                 day.",
    },
];

#[component]
pub fn AccordionOverview() -> impl IntoElement {
    let open = signal(vec![SharedString::from("shipping")]);
    view().w_full().max_w(px(480.0)).child(
        accordion()
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .children(FAQ.map(|q| {
                accordion_item()
                    .value(q.value)
                    .child(accordion_trigger().child(q.title))
                    .child(
                        accordion_panel().child(
                            text(q.answer)
                                .text_color(move || theme().muted_foreground),
                        ),
                    )
            })),
    )
}`,
  },

  single: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh-ui";

const faq = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    answer:
      "Standard delivery takes 5–7 business days, express 2–3. Orders over $50 ship free.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    answer:
      "Return any item within 30 days in its original packaging for a full refund.",
  },
  {
    value: "support",
    title: "How do I reach support?",
    answer:
      "Write to us from the Help menu; we answer within one business day.",
  },
];

function Faq(props: { open: string[]; disabled?: string; all?: boolean }) {
  const open = signal(props.open);
  return (
    <Accordion
      value={open()}
      onChange={({ value }) => open.set(value)}
      disabled={props.all ?? false}
    >
      {faq.map((q) => (
        <AccordionItem value={q.value} disabled={q.value === props.disabled}>
          <AccordionTrigger>
            <Text>{q.title}</Text>
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-muted-foreground">{q.answer}</Text>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionSingle() {
  return (
    <View class="w-full sm:w-[320px]">
      <Faq open={["returns"]} />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

struct Question {
    value: &'static str,
    title: &'static str,
    answer: &'static str,
}

const FAQ: [Question; 3] = [
    Question {
        value: "shipping",
        title: "What are your shipping options?",
        answer: "Standard delivery takes 5–7 business days, express 2–3. \\
                 Orders over $50 ship free.",
    },
    Question {
        value: "returns",
        title: "What is your return policy?",
        answer: "Return any item within 30 days in its original packaging for \\
                 a full refund.",
    },
    Question {
        value: "support",
        title: "How do I reach support?",
        answer: "Write to us from the Help menu; we answer within one business \\
                 day.",
    },
];

#[component]
pub fn AccordionSingle() -> impl IntoElement {
    let open = signal(vec![SharedString::from("returns")]);
    view().w(px(320.0)).child(
        accordion()
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .children(FAQ.map(|q| {
                accordion_item()
                    .value(q.value)
                    .child(accordion_trigger().child(q.title))
                    .child(
                        accordion_panel().child(
                            text(q.answer)
                                .text_color(move || theme().muted_foreground),
                        ),
                    )
            })),
    )
}`,
  },

  multiple: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh-ui";

const filters = [
  {
    value: "price",
    title: "Price",
    options: ["Under $25", "$25 to $50", "Over $50"],
  },
  { value: "brand", title: "Brand", options: ["Acme", "Globex", "Initech"] },
  {
    value: "rating",
    title: "Rating",
    options: ["4 stars and up", "3 stars and up"],
  },
];

function Filters() {
  const open = signal(["price", "brand"]);
  return (
    <Accordion
      multiple
      value={open()}
      onChange={({ value }) => open.set(value)}
    >
      {filters.map((f) => (
        <AccordionItem value={f.value}>
          <AccordionTrigger>
            <Text>{f.title}</Text>
          </AccordionTrigger>
          <AccordionPanel class="gap-2">
            {f.options.map((o) => (
              <Text class="text-muted-foreground">{o}</Text>
            ))}
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionMultiple() {
  return (
    <View class="w-full sm:w-[320px]">
      <Filters />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

struct Filter {
    value: &'static str,
    title: &'static str,
    options: &'static [&'static str],
}

const FILTERS: [Filter; 3] = [
    Filter {
        value: "price",
        title: "Price",
        options: &["Under $25", "$25 to $50", "Over $50"],
    },
    Filter {
        value: "brand",
        title: "Brand",
        options: &["Acme", "Globex", "Initech"],
    },
    Filter {
        value: "rating",
        title: "Rating",
        options: &["4 stars and up", "3 stars and up"],
    },
];

#[component]
pub fn AccordionMultiple() -> impl IntoElement {
    let open = signal(vec![SharedString::from("price"), "brand".into()]);
    view().w(px(320.0)).child(
        accordion()
            .multiple(true)
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .children(FILTERS.map(|f| {
                accordion_item()
                    .value(f.value)
                    .child(accordion_trigger().child(f.title))
                    .child(accordion_panel().style(|s| s.gap_2()).children(
                        f.options.iter().map(|option| {
                            text(*option)
                                .text_color(move || theme().muted_foreground)
                        }),
                    ))
            })),
    )
}`,
  },

  disabledItem: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh-ui";

const faq = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    answer:
      "Standard delivery takes 5–7 business days, express 2–3. Orders over $50 ship free.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    answer:
      "Return any item within 30 days in its original packaging for a full refund.",
  },
  {
    value: "support",
    title: "How do I reach support?",
    answer:
      "Write to us from the Help menu; we answer within one business day.",
  },
];

function Faq(props: { open: string[]; disabled?: string; all?: boolean }) {
  const open = signal(props.open);
  return (
    <Accordion
      value={open()}
      onChange={({ value }) => open.set(value)}
      disabled={props.all ?? false}
    >
      {faq.map((q) => (
        <AccordionItem value={q.value} disabled={q.value === props.disabled}>
          <AccordionTrigger>
            <Text>{q.title}</Text>
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-muted-foreground">{q.answer}</Text>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionDisabledItem() {
  return (
    <View class="w-full sm:w-[320px]">
      <Faq open={[]} disabled="support" />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

struct Question {
    value: &'static str,
    title: &'static str,
    answer: &'static str,
}

const FAQ: [Question; 3] = [
    Question {
        value: "shipping",
        title: "What are your shipping options?",
        answer: "Standard delivery takes 5–7 business days, express 2–3. \\
                 Orders over $50 ship free.",
    },
    Question {
        value: "returns",
        title: "What is your return policy?",
        answer: "Return any item within 30 days in its original packaging for \\
                 a full refund.",
    },
    Question {
        value: "support",
        title: "How do I reach support?",
        answer: "Write to us from the Help menu; we answer within one business \\
                 day.",
    },
];

#[component]
pub fn AccordionDisabledItem() -> impl IntoElement {
    let open = signal(Vec::<SharedString>::new());
    view().w(px(320.0)).child(
        accordion()
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .children(FAQ.map(|q| {
                accordion_item()
                    .value(q.value)
                    .disabled(q.value == "support")
                    .child(accordion_trigger().child(q.title))
                    .child(
                        accordion_panel().child(
                            text(q.answer)
                                .text_color(move || theme().muted_foreground),
                        ),
                    )
            })),
    )
}`,
  },

  disabled: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh-ui";

const faq = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    answer:
      "Standard delivery takes 5–7 business days, express 2–3. Orders over $50 ship free.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    answer:
      "Return any item within 30 days in its original packaging for a full refund.",
  },
  {
    value: "support",
    title: "How do I reach support?",
    answer:
      "Write to us from the Help menu; we answer within one business day.",
  },
];

function Faq(props: { open: string[]; disabled?: string; all?: boolean }) {
  const open = signal(props.open);
  return (
    <Accordion
      value={open()}
      onChange={({ value }) => open.set(value)}
      disabled={props.all ?? false}
    >
      {faq.map((q) => (
        <AccordionItem value={q.value} disabled={q.value === props.disabled}>
          <AccordionTrigger>
            <Text>{q.title}</Text>
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-muted-foreground">{q.answer}</Text>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionDisabled() {
  return (
    <View class="w-full sm:w-[320px]">
      <Faq open={["shipping"]} all />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

struct Question {
    value: &'static str,
    title: &'static str,
    answer: &'static str,
}

const FAQ: [Question; 3] = [
    Question {
        value: "shipping",
        title: "What are your shipping options?",
        answer: "Standard delivery takes 5–7 business days, express 2–3. \\
                 Orders over $50 ship free.",
    },
    Question {
        value: "returns",
        title: "What is your return policy?",
        answer: "Return any item within 30 days in its original packaging for \\
                 a full refund.",
    },
    Question {
        value: "support",
        title: "How do I reach support?",
        answer: "Write to us from the Help menu; we answer within one business \\
                 day.",
    },
];

#[component]
pub fn AccordionDisabled() -> impl IntoElement {
    let open = signal(vec![SharedString::from("shipping")]);
    view().w(px(320.0)).child(
        accordion()
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .disabled(true)
            .children(FAQ.map(|q| {
                accordion_item()
                    .value(q.value)
                    .child(accordion_trigger().child(q.title))
                    .child(
                        accordion_panel().child(
                            text(q.answer)
                                .text_color(move || theme().muted_foreground),
                        ),
                    )
            })),
    )
}`,
  },

  richContent: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Badge,
  Button,
  Switch,
} from "nsh-ui";

function Settings() {
  const open = signal(["notifications"]);
  const email = signal(true);
  const push = signal(false);
  return (
    <Accordion value={open()} onChange={({ value }) => open.set(value)}>
      <AccordionItem value="notifications">
        <AccordionTrigger>
          <Text>Notifications</Text>
        </AccordionTrigger>
        <AccordionPanel class="gap-4">
          <View class="flex-row items-center justify-between gap-4">
            <View class="flex-1 gap-0.5">
              <Text class="font-medium">Email</Text>
              <Text class="text-muted-foreground">
                A summary of the day's activity.
              </Text>
            </View>
            <Switch
              checked={email()}
              onChange={(e) => email.set(e.checked)}
              accessibilityLabel="Email"
            />
          </View>
          <View class="flex-row items-center justify-between gap-4">
            <View class="flex-1 gap-0.5">
              <Text class="font-medium">Push</Text>
              <Text class="text-muted-foreground">
                Mentions and replies, as they come.
              </Text>
            </View>
            <Switch
              checked={push()}
              onChange={(e) => push.set(e.checked)}
              accessibilityLabel="Push"
            />
          </View>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing">
        <AccordionTrigger>
          <Text>Billing</Text>
          <Badge variant="secondary">
            <Text>Pro</Text>
          </Badge>
        </AccordionTrigger>
        <AccordionPanel class="items-start gap-3">
          <Text class="text-muted-foreground">
            Your plan renews on 1 January. Change it or the card it is paid with
            at any time.
          </Text>
          <Button size="sm" variant="outline">
            <Text>Manage plan</Text>
          </Button>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

export function AccordionRichContent() {
  return (
    <View class="w-full sm:max-w-[480px]">
      <Settings />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, ButtonVariant, Size, accordion, accordion_item,
    accordion_panel, accordion_trigger, badge, button, switch,
};

fn setting(
    title: &'static str,
    description: &'static str,
    on: Signal<bool>,
) -> impl IntoElement {
    view()
        .flex_row()
        .items_center()
        .justify_between()
        .gap_4()
        .child(
            view()
                .flex_1()
                .gap_0p5()
                .child(text(title).font_weight(FontWeight::MEDIUM))
                .child(
                    text(description)
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            switch()
                .checked(on)
                .on_change(move |checked: &bool| on.set(*checked))
                .accessibility_label(title),
        )
}

#[component]
pub fn AccordionRichContent() -> impl IntoElement {
    let open = signal(vec![SharedString::from("notifications")]);
    let email = signal(true);
    let push = signal(false);
    view().w_full().max_w(px(480.0)).child(
        accordion()
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .child(
                accordion_item()
                    .value("notifications")
                    .child(accordion_trigger().child("Notifications"))
                    .child(
                        accordion_panel()
                            .style(|s| s.gap_4())
                            .child(setting(
                                "Email",
                                "A summary of the day's activity.",
                                email,
                            ))
                            .child(setting(
                                "Push",
                                "Mentions and replies, as they come.",
                                push,
                            )),
                    ),
            )
            .child(
                accordion_item()
                    .value("billing")
                    .child(accordion_trigger().child("Billing").child(
                        badge().variant(BadgeVariant::Secondary).child("Pro"),
                    ))
                    .child(
                        accordion_panel()
                            .style(|s| s.items_start().gap_3())
                            .child(
                                text(
                                    "Your plan renews on 1 January. Change it \\
                                     or the card it is paid with at any time.",
                                )
                                .text_color(move || theme().muted_foreground),
                            )
                            .child(
                                button()
                                    .size(Size::Sm)
                                    .variant(ButtonVariant::Outline)
                                    .child("Manage plan"),
                            ),
                    ),
            ),
    )
}`,
  },

  cards: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "nsh-ui";

const faq = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    answer:
      "Standard delivery takes 5–7 business days, express 2–3. Orders over $50 ship free.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    answer:
      "Return any item within 30 days in its original packaging for a full refund.",
  },
  {
    value: "support",
    title: "How do I reach support?",
    answer:
      "Write to us from the Help menu; we answer within one business day.",
  },
];

function Carded() {
  const open = signal(["shipping"]);
  return (
    <Accordion
      value={open()}
      onChange={({ value }) => open.set(value)}
      class="gap-2"
    >
      {faq.map((q) => (
        <AccordionItem
          value={q.value}
          class="rounded-lg border border-border px-4 last:border-b"
        >
          <AccordionTrigger>
            <Text>{q.title}</Text>
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-muted-foreground">{q.answer}</Text>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionCards() {
  return (
    <View class="w-full sm:w-[320px]">
      <Carded />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{accordion, accordion_item, accordion_panel, accordion_trigger};

struct Question {
    value: &'static str,
    title: &'static str,
    answer: &'static str,
}

const FAQ: [Question; 3] = [
    Question {
        value: "shipping",
        title: "What are your shipping options?",
        answer: "Standard delivery takes 5–7 business days, express 2–3. \\
                 Orders over $50 ship free.",
    },
    Question {
        value: "returns",
        title: "What is your return policy?",
        answer: "Return any item within 30 days in its original packaging for \\
                 a full refund.",
    },
    Question {
        value: "support",
        title: "How do I reach support?",
        answer: "Write to us from the Help menu; we answer within one business \\
                 day.",
    },
];

#[component]
pub fn AccordionCards() -> impl IntoElement {
    let open = signal(vec![SharedString::from("shipping")]);
    view().w(px(320.0)).child(
        accordion()
            .value(open)
            .on_change(move |value: &Vec<SharedString>| open.set(value.clone()))
            .gap_2()
            .children(FAQ.map(|q| {
                accordion_item()
                    .value(q.value)
                    .rounded_lg()
                    .border_1()
                    .border_color(move || theme().border)
                    .px_4()
                    // The last item has no edge below it but by class.
                    .app_class(Some("last:border-b".into()))
                    .child(accordion_trigger().child(q.title))
                    .child(
                        accordion_panel().child(
                            text(q.answer)
                                .text_color(move || theme().muted_foreground),
                        ),
                    )
            })),
    )
}`,
  },

  tokens: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  ThemeScope,
} from "nsh-ui";

const faq = [
  {
    value: "shipping",
    title: "What are your shipping options?",
    answer:
      "Standard delivery takes 5–7 business days, express 2–3. Orders over $50 ship free.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    answer:
      "Return any item within 30 days in its original packaging for a full refund.",
  },
  {
    value: "support",
    title: "How do I reach support?",
    answer:
      "Write to us from the Help menu; we answer within one business day.",
  },
];

function Faq(props: { open: string[]; disabled?: string; all?: boolean }) {
  const open = signal(props.open);
  return (
    <Accordion
      value={open()}
      onChange={({ value }) => open.set(value)}
      disabled={props.all ?? false}
    >
      {faq.map((q) => (
        <AccordionItem value={q.value} disabled={q.value === props.disabled}>
          <AccordionTrigger>
            <Text>{q.title}</Text>
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-muted-foreground">{q.answer}</Text>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function AccordionTokens() {
  return (
    <ThemeScope
      tokens={{
        "accordion-trigger-padding-y": "10px",
        "accordion-trigger-icon-foreground": "#2563eb",
      }}
    >
      <View class="w-full sm:w-[320px]">
        <Faq open={["shipping"]} />
      </View>
    </ThemeScope>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ScopeTokens, accordion, accordion_item, accordion_panel, accordion_trigger,
    theme_scope,
};

struct Question {
    value: &'static str,
    title: &'static str,
    answer: &'static str,
}

const FAQ: [Question; 3] = [
    Question {
        value: "shipping",
        title: "What are your shipping options?",
        answer: "Standard delivery takes 5–7 business days, express 2–3. \\
                 Orders over $50 ship free.",
    },
    Question {
        value: "returns",
        title: "What is your return policy?",
        answer: "Return any item within 30 days in its original packaging for \\
                 a full refund.",
    },
    Question {
        value: "support",
        title: "How do I reach support?",
        answer: "Write to us from the Help menu; we answer within one business \\
                 day.",
    },
];

#[component]
pub fn AccordionTokens() -> impl IntoElement {
    let open = signal(vec![SharedString::from("shipping")]);
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("accordion-trigger-padding-y", "10px")
                .set("accordion-trigger-icon-foreground", "#2563eb"),
        )
        .child(
            view().w(px(320.0)).child(
                accordion()
                    .value(open)
                    .on_change(move |value: &Vec<SharedString>| {
                        open.set(value.clone())
                    })
                    .children(FAQ.map(|q| {
                        accordion_item()
                            .value(q.value)
                            .child(accordion_trigger().child(q.title))
                            .child(accordion_panel().child(
                                text(q.answer).text_color(move || {
                                    theme().muted_foreground
                                }),
                            ))
                    })),
            ),
        )
}`,
  },
};
