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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
