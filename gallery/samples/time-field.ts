// Generated from `../pages/time-field.tsx` and `tests/samples/time_field.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Field, FieldDescription, FieldLabel, TimeField } from "nsh-ui";

export function TimeFieldOverview() {
  const time = signal("08:30");
  return (
    <View class="w-full sm:max-w-80 gap-4">
      <Field>
        <FieldLabel>
          <Text>Daily reminder</Text>
        </FieldLabel>
        <TimeField
          value={time()}
          onChange={({ value }) => time.set(value)}
          accessibilityLabel="Daily reminder"
        />
        <FieldDescription>
          <Text>{\`Every day at \${time()}.\`}</Text>
        </FieldDescription>
      </Field>
      <View class="flex-row gap-2">
        <Button>
          <Text>Save</Text>
        </Button>
        <Button variant="outline" onPress={() => time.set("08:30")}>
          <Text>Reset</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input, type Size, TimeField } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function TimeFieldSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <TimeField
            size={size}
            defaultValue="09:30"
            hourCycle="h23"
            accessibilityLabel={\`Time, \${size}\`}
          />
          <View class="flex-1 min-w-32 max-w-48">
            <Input
              size={size}
              placeholder="Title"
              accessibilityLabel={\`Title, \${size}\`}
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

  hourCycle23: {
    tsx: `import { TimeField } from "nsh-ui";

export function TimeFieldHourCycle23() {
  return (
    <TimeField
      defaultValue="18:45"
      hourCycle="h23"
      accessibilityLabel="24-hour"
    />
  );
}`,
    rust: ``,
  },

  hourCycle12: {
    tsx: `import { TimeField } from "nsh-ui";

export function TimeFieldHourCycle12() {
  return (
    <TimeField
      defaultValue="18:45"
      hourCycle="h12"
      accessibilityLabel="12-hour"
    />
  );
}`,
    rust: ``,
  },

  seconds: {
    tsx: `import { TimeField } from "nsh-ui";

export function TimeFieldSeconds() {
  return (
    <TimeField
      defaultValue="00:05:30"
      precision="second"
      hourCycle="h23"
      accessibilityLabel="Interval"
    />
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { Label, TimeField } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value: string;
  invalid?: boolean;
  disabled?: boolean;
}[] = [
  { label: "Starts", note: "At rest", value: "09:30" },
  { label: "Ends", note: "Invalid", value: "08:15", invalid: true },
  { label: "Lunch", note: "Disabled", value: "12:00", disabled: true },
];

export function TimeFieldStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      {states.map((s) => (
        <View class="min-w-40 gap-2">
          <Label disabled={s.disabled}>
            <Text>{s.label}</Text>
          </Label>
          <TimeField
            defaultValue={s.value}
            hourCycle="h23"
            invalid={s.invalid}
            disabled={s.disabled}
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

  range: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  TimeField,
} from "nsh-ui";

export function TimeFieldRange() {
  const opens = signal("07:30");
  return (
    <View class="w-full sm:max-w-80">
      <Field invalid={opens() < "08:00"}>
        <FieldLabel>
          <Text>Opens at</Text>
        </FieldLabel>
        <TimeField
          value={opens()}
          min="06:00"
          max="12:00"
          hourCycle="h23"
          onChange={({ value }) => opens.set(value)}
          accessibilityLabel="Opens at"
        />
        <FieldDescription>
          <Text>Between 6 and 12 in the morning.</Text>
        </FieldDescription>
        <FieldError>
          {opens() < "08:00" ? <Text>Not before 8.</Text> : null}
        </FieldError>
      </Field>
    </View>
  );
}`,
    rust: ``,
  },

  light: {
    tsx: `import { View } from "nsh";
import { ThemeScope, TimeField } from "nsh-ui";

function Sample() {
  return (
    <View class="flex-row flex-wrap gap-3">
      <TimeField
        defaultValue="09:30"
        hourCycle="h12"
        accessibilityLabel="Sample"
      />
      <TimeField
        defaultValue="21:05"
        hourCycle="h23"
        invalid
        accessibilityLabel="Sample, invalid"
      />
      <TimeField
        defaultValue="12:00"
        hourCycle="h23"
        disabled
        accessibilityLabel="Sample, disabled"
      />
    </View>
  );
}

export function TimeFieldLight() {
  return (
    <ThemeScope appearance="light" surface class="rounded-lg p-6 gap-3">
      <Sample />
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  dark: {
    tsx: `import { View } from "nsh";
import { ThemeScope, TimeField } from "nsh-ui";

function Sample() {
  return (
    <View class="flex-row flex-wrap gap-3">
      <TimeField
        defaultValue="09:30"
        hourCycle="h12"
        accessibilityLabel="Sample"
      />
      <TimeField
        defaultValue="21:05"
        hourCycle="h23"
        invalid
        accessibilityLabel="Sample, invalid"
      />
      <TimeField
        defaultValue="12:00"
        hourCycle="h23"
        disabled
        accessibilityLabel="Sample, disabled"
      />
    </View>
  );
}

export function TimeFieldDark() {
  return (
    <ThemeScope appearance="dark" surface class="rounded-lg p-6 gap-3">
      <Sample />
    </ThemeScope>
  );
}`,
    rust: ``,
  },
};
