// Generated from `../pages/date-picker.tsx` and `tests/samples/date_picker.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  DatePicker,
  type DatePickerValue,
  Input,
  Label,
  Select,
  type SelectItem,
} from "nsh-ui";

const rooms: SelectItem[] = [
  { value: "atlas", title: "Atlas (8 seats)" },
  { value: "harbor", title: "Harbor (4 seats)" },
  { value: "summit", title: "Summit (12 seats)" },
];

export function DatePickerOverview() {
  const start = signal<DatePickerValue>("2026-12-03T10:00");
  const room = signal<string | null>("harbor");
  return (
    <View class="w-full sm:max-w-[420px] gap-5">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">New meeting</Text>
        <Text class="text-sm text-muted-foreground">
          Everyone invited gets the time in their own zone.
        </Text>
      </View>
      <View class="gap-2">
        <Label>
          <Text>Title</Text>
        </Label>
        <Input defaultValue="Quarterly planning" accessibilityLabel="Title" />
      </View>
      <View class="flex-row flex-wrap gap-3">
        <View class="flex-1 min-w-52 gap-2">
          <Label>
            <Text>Starts</Text>
          </Label>
          <DatePicker
            class="w-full"
            timePrecision="minute"
            value={start()}
            onChange={(e) => start.set(e.value)}
            accessibilityLabel="Starts"
          />
        </View>
        <View class="flex-1 min-w-36 sm:max-w-44 gap-2">
          <Label>
            <Text>Room</Text>
          </Label>
          <Select
            class="w-full"
            items={rooms}
            value={room()}
            onChange={(e) => room.set(e.value)}
            accessibilityLabel="Room"
          />
        </View>
      </View>
      <View class="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost">
          <Text>Cancel</Text>
        </Button>
        <Button disabled={start() === null}>
          <Text>Send invites</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, DatePicker, Input, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function DatePickerSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <DatePicker
            class="w-full sm:w-48"
            size={size}
            defaultValue="2026-11-26"
            accessibilityLabel={\`Date, \${size}\`}
          />
          <View class="flex-1 min-w-32 sm:max-w-48">
            <Input
              size={size}
              placeholder="Title"
              accessibilityLabel={\`Title, \${size}\`}
            />
          </View>
          <Button size={size}>
            <Text>Save</Text>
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
import { DatePicker, Label } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value?: string;
  invalid?: boolean;
  disabled?: boolean;
}[] = [
  { label: "Start date", note: "Placeholder" },
  { label: "Due date", note: "With a value", value: "2026-12-15" },
  { label: "Delivery", note: "Invalid", invalid: true },
  { label: "Signed on", note: "Disabled", value: "2026-10-02", disabled: true },
];

export function DatePickerStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-6 gap-y-6">
      {states.map((s) => (
        <View class="flex-1 min-w-44 gap-2">
          <Label disabled={s.disabled}>
            <Text>{s.label}</Text>
          </Label>
          <DatePicker
            class="w-full"
            defaultValue={s.value}
            invalid={s.invalid}
            disabled={s.disabled}
            accessibilityLabel={s.label}
          />
          <Text
            class={\`text-xs \${s.invalid ? "text-destructive" : "text-muted-foreground"}\`}
          >
            {s.invalid ? "Pick a delivery day." : s.note}
          </Text>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { DatePicker, type DatePickerValue } from "nsh-ui";

export function DatePickerControlled() {
  const date = signal<DatePickerValue>("2026-12-15");
  return (
    <View class="w-full max-w-64 gap-2">
      <DatePicker
        class="w-full"
        cleanable
        value={date()}
        onChange={({ value }) => date.set(value)}
        placeholder="Pick a date"
        accessibilityLabel="Date, with a clear button"
      />
      <Text class="text-xs text-muted-foreground">{\`value: \${date() ? String(date()) : "null"}\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  range: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerRange() {
  return (
    <DatePicker
      class="w-64"
      cleanable
      confirm
      range
      defaultValue={["2026-12-14", "2026-12-16"]}
      accessibilityLabel="Period, with a clear button"
    />
  );
}`,
    rust: ``,
  },

  confirmTime: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerConfirmTime() {
  return (
    <DatePicker
      class="w-full sm:w-64"
      confirm
      timePrecision="minute"
      defaultValue="2026-11-26T14:30"
      accessibilityLabel="Publish at"
    />
  );
}`,
    rust: ``,
  },

  hourCycle12: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerHourCycle12() {
  return (
    <DatePicker
      class="w-full sm:w-64"
      timePrecision="minute"
      hourCycle="h12"
      defaultValue="2026-11-26T14:30"
      accessibilityLabel="Reminder"
    />
  );
}`,
    rust: ``,
  },

  hourCycle23: {
    tsx: `import { DatePicker } from "nsh-ui";

export function DatePickerHourCycle23() {
  return (
    <DatePicker
      class="w-full sm:w-64"
      timePrecision="second"
      hourCycle="h23"
      dateFormat="%Y-%m-%d"
      defaultValue="2026-11-26T09:05:30"
      accessibilityLabel="Log from"
    />
  );
}`,
    rust: ``,
  },

  inDialog: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "nsh-ui";

export function DatePickerInDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Move the deadline</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <Text>Move the deadline</Text>
          </DialogTitle>
        </DialogHeader>
        <DatePicker
          class="w-full"
          defaultValue="2026-11-20"
          accessibilityLabel="Deadline in a dialog"
        />
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Move</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: ``,
  },

  periodInDialog: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "nsh-ui";

export function DatePickerPeriodInDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Filter by period</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <Text>Filter by period</Text>
          </DialogTitle>
        </DialogHeader>
        <DatePicker
          class="w-full"
          range
          confirm
          defaultValue={["2026-11-02", "2026-11-08"]}
          accessibilityLabel="Period in a dialog"
        />
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Filter</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: ``,
  },

  sheet: {
    tsx: `import { DatePicker, ThemeScope } from "nsh-ui";

export function DatePickerSheet() {
  return (
    <ThemeScope
      tokens={{
        "menu-list-presentation": 2,
        "menu-sheet-header-visible": 1,
        "menu-sheet-close-button-visible": 1,
        "menu-sheet-grabber-visible": 1,
        "menu-sheet-title-font-size": "24px",
        "menu-sheet-title-font-weight": 600,
      }}
    >
      <DatePicker
        class="w-full sm:w-48"
        defaultValue="2026-11-26"
        sheetTitle="Delivery date"
        accessibilityLabel="Delivery"
      />
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  sheetApply: {
    tsx: `import { DatePicker, ThemeScope } from "nsh-ui";

export function DatePickerSheetApply() {
  return (
    <ThemeScope
      tokens={{
        "menu-list-presentation": 2,
        "menu-sheet-header-visible": 1,
        "menu-sheet-close-button-visible": 1,
      }}
    >
      <DatePicker
        class="w-full sm:w-64"
        range
        confirm
        defaultValue={["2026-11-02", "2026-11-08"]}
        accessibilityLabel="Stay"
      />
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  period: {
    tsx: `import { signal } from "nsh";
import { DatePicker, type DatePickerValue, type DateRangePreset } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDate(new Date(y, m - 1, d + n));
}

export function DatePickerPeriod() {
  const today = isoDate(new Date());
  const period = signal<DatePickerValue>([
    addDays(today, 7),
    addDays(today, 20),
  ]);
  const presets: DateRangePreset[] = [
    { label: "Today", value: today },
    { label: "Next 7 days", value: [today, addDays(today, 6)] },
    { label: "Next 14 days", value: [today, addDays(today, 13)] },
    { label: "Next 30 days", value: [today, addDays(today, 29)] },
  ];
  return (
    <DatePicker
      class="w-full sm:w-[300px]"
      range
      numberOfMonths={2}
      value={period()}
      onChange={(e) => period.set(e.value)}
      presets={presets}
      disabledMatcher={{ before: today }}
      accessibilityLabel="Report period"
    />
  );
}`,
    rust: ``,
  },

  analytics: {
    tsx: `import { signal, Text, View } from "nsh";
import { DatePicker, type DatePickerValue, type DateRangePreset } from "nsh-ui";

function isoDate(d: Date): string {
  return \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;
}

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDate(new Date(y, m - 1, d + n));
}

function monthOf(iso: string, n: number): [string, string] {
  const [y, m] = iso.split("-").map(Number);
  return [isoDate(new Date(y, m - 1 + n, 1)), isoDate(new Date(y, m + n, 0))];
}

export function DatePickerAnalytics() {
  const today = isoDate(new Date());
  const period = signal<DatePickerValue>([addDays(today, -29), today]);
  const reloads = signal(0);
  const presets: DateRangePreset[] = [
    { label: "Today", value: [today, today] },
    { label: "Last 7 days", value: [addDays(today, -6), today] },
    { label: "Last 30 days", value: [addDays(today, -29), today] },
    { label: "Last month", value: monthOf(today, -1) },
    { label: "This month", value: [monthOf(today, 0)[0], today] },
    { label: "Year to date", value: [\`\${today.slice(0, 4)}-01-01\`, today] },
  ];
  return (
    <View class="w-full sm:max-w-[560px] gap-4 rounded-xl border border-border bg-card p-5">
      <View class="flex-row items-start justify-between gap-4 flex-wrap">
        <View class="gap-1">
          <Text class="text-sm text-muted-foreground">Revenue</Text>
          <Text class="text-2xl font-semibold text-foreground">$48,210.00</Text>
        </View>
        <DatePicker
          class="w-full sm:w-[260px]"
          range
          confirm
          numberOfMonths={2}
          value={period()}
          onChange={(e) => {
            period.set(e.value);
            reloads.set(reloads() + 1);
          }}
          presets={presets}
          disabledMatcher={{ after: today }}
          accessibilityLabel="Report period"
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        {Array.isArray(period())
          ? \`Showing \${(period() as string[]).join(" to ")}\`
          : "No period"}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  toolbar: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, DatePicker, type DatePickerValue } from "nsh-ui";

export function DatePickerToolbar() {
  const day = signal<DatePickerValue>("2026-11-26");
  return (
    <View class="flex-row items-center gap-1 rounded-lg border border-border p-1">
      <Button variant="ghost" size="sm">
        <Text>Today</Text>
      </Button>
      <DatePicker
        value={day()}
        onChange={(e) => day.set(e.value)}
        accessibilityLabel="Jump to date"
        trigger={
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="calendar"
            accessibilityLabel="Jump to date"
          />
        }
      />
      <Text class="px-2 text-sm text-foreground">
        {typeof day() === "string" ? (day() as string) : ""}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },
};
