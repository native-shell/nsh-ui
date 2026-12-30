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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
