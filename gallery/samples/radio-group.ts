// Generated from `../pages/radio-group.tsx` and `tests/samples/radio_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
} from "nsh-ui";

const shipping = [
  { value: "standard", label: "Standard", note: "4 to 6 business days · Free" },
  { value: "express", label: "Express", note: "2 to 3 business days · $9" },
  { value: "overnight", label: "Overnight", note: "Next business day · $24" },
  {
    value: "pickup",
    label: "Pick up in store",
    note: "No store near this address",
    disabled: true,
  },
];

export function RadioGroupOverview() {
  const choice = signal<string | undefined>("express");
  return (
    <View class="w-full sm:max-w-[380px] gap-4">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">Delivery</Text>
        <Text class="text-sm text-muted-foreground">
          Arrives at 221B Baker Street.
        </Text>
      </View>
      <RadioGroup
        accessibilityLabel="Delivery"
        value={choice()}
        onChange={(e) => choice.set(e.value)}
        class="gap-4"
      >
        {shipping.map((s) => (
          <Field orientation="horizontal" disabled={s.disabled}>
            <RadioGroupItem value={s.value} accessibilityLabel={s.label} />
            <FieldContent>
              <FieldLabel>
                <Text>{s.label}</Text>
              </FieldLabel>
              <FieldDescription>
                <Text>{s.note}</Text>
              </FieldDescription>
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

const plans = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "lifetime", label: "Lifetime", disabled: true },
];

const states: {
  label: string;
  value?: string;
  invalid?: boolean;
  disabled?: boolean;
}[] = [
  { label: "At rest", value: "monthly" },
  { label: "Nothing checked" },
  { label: "Invalid", invalid: true },
  { label: "Disabled", disabled: true, value: "yearly" },
];

export function RadioGroupStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-10 gap-y-6">
      {states.map((s) => (
        <View class="flex-1 min-w-36 gap-3">
          <Text class="text-xs font-medium text-muted-foreground">
            {s.label}
          </Text>
          <RadioGroup
            accessibilityLabel={s.label}
            value={s.value}
            invalid={s.invalid}
            disabled={s.disabled}
          >
            {plans.map((p) => (
              <RadioGroupItem value={p.value} disabled={p.disabled}>
                <Text>{p.label}</Text>
              </RadioGroupItem>
            ))}
          </RadioGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  destructive: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

export function RadioGroupDestructive() {
  return (
    <RadioGroup accessibilityLabel="Parts" value="a" class="flex-row gap-6">
      <RadioGroupItem
        value="a"
        indicatorClass="border-destructive"
        dotClass="bg-destructive"
      >
        <Text>Delete</Text>
      </RadioGroupItem>
      <RadioGroupItem value="b">
        <Text>Keep</Text>
      </RadioGroupItem>
    </RadioGroup>
  );
}`,
    rust: ``,
  },

  muted: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

export function RadioGroupMuted() {
  return (
    <RadioGroup accessibilityLabel="Muted" value="a" class="flex-row gap-6">
      <RadioGroupItem value="a" labelClass="font-normal text-muted-foreground">
        <Text>Quiet</Text>
      </RadioGroupItem>
      <RadioGroupItem value="b" labelClass="font-normal text-muted-foreground">
        <Text>Calm</Text>
      </RadioGroupItem>
    </RadioGroup>
  );
}`,
    rust: ``,
  },

  circle: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem } from "nsh-ui";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
];

function LanguageList(props: { atEnd?: boolean }) {
  return (
    <RadioGroup
      accessibilityLabel="Language"
      value="en"
      class="w-full gap-0 sm:w-56"
    >
      {languages.map((l) => (
        <RadioGroupItem
          value={l.value}
          class={
            props.atEnd
              ? "w-full flex-row-reverse justify-between py-3"
              : "w-full py-3"
          }
          labelClass="flex-1 font-normal"
        >
          <Text>{l.label}</Text>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}

export function RadioGroupCircle() {
  return <LanguageList />;
}`,
    rust: ``,
  },

  check: {
    tsx: `import { Text } from "nsh";
import { RadioGroup, RadioGroupItem, ThemeScope } from "nsh-ui";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
];

function LanguageList(props: { atEnd?: boolean }) {
  return (
    <RadioGroup
      accessibilityLabel="Language"
      value="en"
      class="w-full gap-0 sm:w-56"
    >
      {languages.map((l) => (
        <RadioGroupItem
          value={l.value}
          class={
            props.atEnd
              ? "w-full flex-row-reverse justify-between py-3"
              : "w-full py-3"
          }
          labelClass="flex-1 font-normal"
        >
          <Text>{l.label}</Text>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}

export function RadioGroupCheck() {
  return (
    <ThemeScope tokens={{ "radio-group-item-indicator": 1 }}>
      <LanguageList atEnd />
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  sort: {
    tsx: `import { signal, Text, View } from "nsh";
import { RadioGroup, RadioGroupItem, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const sorts = [
  { value: "name", label: "Name" },
  { value: "date", label: "Date" },
  { value: "size", label: "Size" },
];

export function RadioGroupSort() {
  const sort = signal("date");
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <RadioGroup
            size={size}
            class="flex-row gap-6"
            accessibilityLabel={\`Sort by, \${size}\`}
            value={sort()}
            onChange={(e) => sort.set(e.value)}
          >
            {sorts.map((s) => (
              <RadioGroupItem value={s.value}>
                <Text>{s.label}</Text>
              </RadioGroupItem>
            ))}
          </RadioGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  tier: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, RadioGroup, RadioGroupItem } from "nsh-ui";

const tiers = [
  {
    value: "starter",
    label: "Starter",
    price: "$0",
    note: "1 project, community support",
  },
  {
    value: "pro",
    label: "Pro",
    price: "$20",
    note: "Unlimited projects, email support",
    badge: "Popular",
  },
  {
    value: "scale",
    label: "Scale",
    price: "$90",
    note: "SSO, audit logs, an uptime promise",
  },
];

export function RadioGroupTier() {
  const tier = signal("pro");
  return (
    <RadioGroup
      accessibilityLabel="Plan"
      value={tier()}
      onChange={(e) => tier.set(e.value)}
      class="w-full flex-row flex-wrap gap-3"
    >
      {tiers.map((t) => (
        <RadioGroupItem
          value={t.value}
          class={\`flex-1 min-w-44 items-start rounded-lg border p-4 \${
            tier() === t.value ? "border-primary bg-accent/40" : "border-border"
          }\`}
        >
          <View class="flex-1 gap-1.5">
            <View class="h-5 flex-row items-center gap-2">
              <Text>{t.label}</Text>
              <If when={t.badge}>
                <Badge>
                  <Text>{t.badge!}</Text>
                </Badge>
              </If>
            </View>
            <Text class="text-2xl font-semibold tabular-nums">{t.price}</Text>
            <Text class="text-xs font-normal text-muted-foreground">
              {t.note}
            </Text>
          </View>
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}`,
    rust: ``,
  },
};
