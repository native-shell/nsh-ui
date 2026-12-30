// Generated from `../pages/select.tsx` and `tests/samples/select.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Label, Select, type SelectItem } from "nsh-ui";

const zones: SelectItem[] = [
  { value: "est", title: "Eastern Time (ET)", group: "North America" },
  { value: "cst", title: "Central Time (CT)", group: "North America" },
  { value: "pst", title: "Pacific Time (PT)", group: "North America" },
  { value: "gmt", title: "Greenwich Mean Time (GMT)", group: "Europe" },
  { value: "cet", title: "Central European Time (CET)", group: "Europe" },
  { value: "eet", title: "Eastern European Time (EET)", group: "Europe" },
  { value: "ist", title: "India Standard Time (IST)", group: "Asia" },
  { value: "sgt", title: "Singapore Time (SGT)", group: "Asia" },
  { value: "jst", title: "Japan Standard Time (JST)", group: "Asia" },
];

const frequencies: SelectItem[] = [
  { value: "daily", title: "Every day" },
  { value: "weekly", title: "Every week" },
  { value: "monthly", title: "Every month" },
  { value: "hourly", title: "Every hour (Enterprise)", disabled: true },
];

const formats: SelectItem[] = [
  { value: "pdf", title: "PDF" },
  { value: "csv", title: "CSV" },
  { value: "xlsx", title: "Excel" },
];

export function SelectOverview() {
  const zone = signal<string | null>("cet");
  const frequency = signal<string | null>("weekly");
  const format = signal<string | null>(null);
  const ready = () =>
    zone() !== null && frequency() !== null && format() !== null;
  return (
    <View class="w-full sm:max-w-[400px] gap-5">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">
          Schedule the revenue report
        </Text>
        <Text class="text-sm text-muted-foreground">
          Sent by email to the finance team.
        </Text>
      </View>
      <View class="gap-2">
        <Label>
          <Text>Time zone</Text>
        </Label>
        <Select
          class="w-full"
          items={zones}
          value={zone()}
          onChange={(e) => zone.set(e.value)}
          accessibilityLabel="Time zone"
        />
      </View>
      <View class="flex-row gap-3">
        <View class="flex-1 gap-2">
          <Label>
            <Text>Frequency</Text>
          </Label>
          <Select
            class="w-full"
            items={frequencies}
            value={frequency()}
            onChange={(e) => frequency.set(e.value)}
            accessibilityLabel="Frequency"
          />
        </View>
        <View class="flex-1 gap-2">
          <Label>
            <Text>Format</Text>
          </Label>
          <Select
            class="w-full"
            items={formats}
            value={format()}
            onChange={(e) => format.set(e.value)}
            placeholder="Choose…"
            accessibilityLabel="Format"
          />
        </View>
      </View>
      <View class="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost">
          <Text>Cancel</Text>
        </Button>
        <Button disabled={!ready()}>
          <Text>Schedule</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input, Select, type SelectItem, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const formats: SelectItem[] = [
  { value: "pdf", title: "PDF" },
  { value: "csv", title: "CSV" },
  { value: "xlsx", title: "Excel" },
];

export function SelectSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="w-full sm:w-44">
            <Select
              class="w-full"
              size={size}
              items={formats}
              defaultValue="pdf"
              accessibilityLabel={\`Format, \${size}\`}
            />
          </View>
          <View class="flex-1 min-w-32 sm:max-w-56">
            <Input
              size={size}
              placeholder="File name"
              accessibilityLabel={\`File name, \${size}\`}
            />
          </View>
          <Button size={size}>
            <Text>Export</Text>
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
import { Label, Select, type SelectItem } from "nsh-ui";

const fruits: SelectItem[] = [
  { value: "apple", title: "Apple" },
  { value: "banana", title: "Banana" },
  { value: "blueberry", title: "Blueberry" },
  { value: "grapes", title: "Grapes", disabled: true },
  { value: "pineapple", title: "Pineapple" },
];

const states: {
  label: string;
  note: string;
  value?: string;
  invalid?: boolean;
  disabled?: boolean;
  cleanable?: boolean;
}[] = [
  { label: "Fruit", note: "Placeholder" },
  {
    label: "Favorite",
    note: "With a value, cleanable",
    value: "banana",
    cleanable: true,
  },
  { label: "Snack", note: "Invalid", invalid: true },
  {
    label: "Dessert",
    note: "Disabled, cleanable",
    value: "apple",
    disabled: true,
    cleanable: true,
  },
];

export function SelectStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-6 gap-y-6">
      {states.map((s) => (
        <View class="flex-1 min-w-36 gap-2">
          <Label disabled={s.disabled}>
            <Text>{s.label}</Text>
          </Label>
          <Select
            class="w-full"
            items={fruits}
            defaultValue={s.value}
            placeholder="Select a fruit"
            invalid={s.invalid}
            disabled={s.disabled}
            cleanable={s.cleanable}
            accessibilityLabel={s.label}
          />
          <Text
            class={\`text-xs \${s.invalid ? "text-destructive" : "text-muted-foreground"}\`}
          >
            {s.invalid ? "Choose a fruit to go on." : s.note}
          </Text>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  groups: {
    tsx: `import { View } from "nsh";
import { Select, type SelectItem } from "nsh-ui";

const zones: SelectItem[] = [
  { value: "est", title: "Eastern Time (ET)", group: "North America" },
  { value: "cst", title: "Central Time (CT)", group: "North America" },
  { value: "pst", title: "Pacific Time (PT)", group: "North America" },
  { value: "gmt", title: "Greenwich Mean Time (GMT)", group: "Europe" },
  { value: "cet", title: "Central European Time (CET)", group: "Europe" },
  { value: "eet", title: "Eastern European Time (EET)", group: "Europe" },
  { value: "ist", title: "India Standard Time (IST)", group: "Asia" },
  { value: "sgt", title: "Singapore Time (SGT)", group: "Asia" },
  { value: "jst", title: "Japan Standard Time (JST)", group: "Asia" },
];

export function SelectGroups() {
  return (
    <View class="w-full sm:w-64">
      <Select
        class="w-full"
        items={zones}
        placeholder="Select a time zone"
        accessibilityLabel="Time zone"
      />
    </View>
  );
}`,
    rust: ``,
  },

  long: {
    tsx: `import { View } from "nsh";
import { Select, type SelectItem } from "nsh-ui";

const years: SelectItem[] = Array.from({ length: 120 }, (_, i) => {
  const year = String(2026 - i);
  return { value: year, title: year };
});

export function SelectLong() {
  return (
    <View class="w-full sm:w-40">
      <Select
        class="w-full"
        items={years}
        defaultValue="1990"
        accessibilityLabel="Year of birth"
      />
    </View>
  );
}`,
    rust: ``,
  },

  search: {
    tsx: `import { signal, Text, View } from "nsh";
import { Select, type SelectItem } from "nsh-ui";

const regions: Record<string, string[]> = {
  Africa: [
    "Algeria",
    "Egypt",
    "Ethiopia",
    "Ghana",
    "Kenya",
    "Morocco",
    "Nigeria",
    "Rwanda",
    "Senegal",
    "South Africa",
    "Tanzania",
    "Tunisia",
    "Uganda",
  ],
  Americas: [
    "Argentina",
    "Brazil",
    "Canada",
    "Chile",
    "Colombia",
    "Costa Rica",
    "Ecuador",
    "Mexico",
    "Panama",
    "Peru",
    "United States",
    "Uruguay",
  ],
  Asia: [
    "China",
    "India",
    "Indonesia",
    "Israel",
    "Japan",
    "Malaysia",
    "Nepal",
    "Philippines",
    "Saudi Arabia",
    "Singapore",
    "South Korea",
    "Thailand",
    "Turkey",
    "United Arab Emirates",
    "Vietnam",
  ],
  Europe: [
    "Austria",
    "Belgium",
    "Denmark",
    "Finland",
    "France",
    "Germany",
    "Greece",
    "Iceland",
    "Ireland",
    "Italy",
    "Netherlands",
    "Norway",
    "Poland",
    "Portugal",
    "Spain",
    "Sweden",
    "Switzerland",
    "United Kingdom",
  ],
  Oceania: ["Australia", "Fiji", "New Zealand", "Papua New Guinea", "Samoa"],
};

const countries: SelectItem[] = Object.entries(regions).flatMap(
  ([region, names]) =>
    names.map((name) => ({
      value: name.toLowerCase().replaceAll(" ", "-"),
      title: name,
      group: region,
    })),
);

export function SelectSearch() {
  const country = signal<string | null>("japan");
  return (
    <View class="w-full sm:w-64 gap-2">
      <Select
        class="w-full"
        items={countries}
        value={country()}
        onChange={(e) => country.set(e.value)}
        searchable
        searchPlaceholder="Search countries"
        empty={<Text>No country matches.</Text>}
        placeholder="Select a country"
        accessibilityLabel="Country"
      />
      <Text class="text-xs text-muted-foreground">{\`country: \${country() ?? "none"}\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  thousands: {
    tsx: `import { View } from "nsh";
import { Select, type SelectItem } from "nsh-ui";

const many: SelectItem[] = Array.from({ length: 10000 }, (_, i) => ({
  value: String(i + 1),
  title: \`Item \${i + 1}\`,
}));

export function SelectThousands() {
  return (
    <View class="w-full sm:w-56">
      <Select
        class="w-full"
        items={many}
        searchable
        searchPlaceholder="Search items"
        placeholder="Select an item"
        accessibilityLabel="Item"
      />
    </View>
  );
}`,
    rust: ``,
  },

  cover: {
    tsx: `import { View } from "nsh";
import { Select, type SelectItem } from "nsh-ui";

const fruits: SelectItem[] = [
  { value: "apple", title: "Apple" },
  { value: "banana", title: "Banana" },
  { value: "blueberry", title: "Blueberry" },
  { value: "grapes", title: "Grapes", disabled: true },
  { value: "pineapple", title: "Pineapple" },
];

export function SelectCover() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Select
        class="w-full sm:w-48"
        items={fruits}
        defaultValue="blueberry"
        cover
        accessibilityLabel="Covering"
      />
      <Select
        class="w-full sm:w-48"
        items={fruits}
        defaultValue="blueberry"
        cover={false}
        accessibilityLabel="Below"
      />
    </View>
  );
}`,
    rust: ``,
  },

  dialog: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Select,
  type SelectItem,
} from "nsh-ui";

const zones: SelectItem[] = [
  { value: "est", title: "Eastern Time (ET)", group: "North America" },
  { value: "cst", title: "Central Time (CT)", group: "North America" },
  { value: "pst", title: "Pacific Time (PT)", group: "North America" },
  { value: "gmt", title: "Greenwich Mean Time (GMT)", group: "Europe" },
  { value: "cet", title: "Central European Time (CET)", group: "Europe" },
  { value: "eet", title: "Eastern European Time (EET)", group: "Europe" },
  { value: "ist", title: "India Standard Time (IST)", group: "Asia" },
  { value: "sgt", title: "Singapore Time (SGT)", group: "Asia" },
  { value: "jst", title: "Japan Standard Time (JST)", group: "Asia" },
];

export function SelectDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Export the report</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <Text>Export the report</Text>
          </DialogTitle>
        </DialogHeader>
        <View class="gap-2">
          <Label>
            <Text>Time zone</Text>
          </Label>
          <Select
            class="w-full"
            items={zones}
            defaultValue="cet"
            accessibilityLabel="Time zone in a dialog"
          />
        </View>
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Export</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: ``,
  },

  filters: {
    tsx: `import { signal, Text, View } from "nsh";
import { Select, type SelectItem } from "nsh-ui";

const people: SelectItem[] = [
  { value: "ada", title: "Ada Lovelace" },
  { value: "alan", title: "Alan Turing" },
  { value: "barbara", title: "Barbara Liskov" },
  { value: "edsger", title: "Edsger Dijkstra" },
  { value: "grace", title: "Grace Hopper" },
  { value: "ken", title: "Ken Thompson" },
  { value: "margaret", title: "Margaret Hamilton" },
  { value: "radia", title: "Radia Perlman" },
];

const issueStatuses: SelectItem[] = [
  { value: "backlog", title: "Backlog" },
  { value: "todo", title: "Todo" },
  { value: "progress", title: "In progress" },
  { value: "done", title: "Done" },
  { value: "canceled", title: "Canceled" },
];

const priorities: SelectItem[] = [
  { value: "urgent", title: "Urgent" },
  { value: "high", title: "High" },
  { value: "medium", title: "Medium" },
  { value: "low", title: "Low" },
];

export function SelectFilters() {
  const owner = signal<string | null>("grace");
  const status = signal<string | null>(null);
  const priority = signal<string | null>("high");
  const shown = () =>
    [owner(), status(), priority()].filter((v) => v !== null).length === 0
      ? "Showing all issues"
      : \`Filtered by \${[owner() && "owner", status() && "status", priority() && "priority"].filter(Boolean).join(", ")}\`;
  return (
    <View class="w-full gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Select
          class="w-full sm:w-44"
          size="sm"
          items={people}
          value={owner()}
          onChange={(e) => owner.set(e.value)}
          searchable
          searchPlaceholder="Search people"
          cleanable
          placeholder="Owner"
          accessibilityLabel="Owner"
        />
        <Select
          class="flex-1 min-w-32 sm:flex-none sm:w-36"
          size="sm"
          items={issueStatuses}
          value={status()}
          onChange={(e) => status.set(e.value)}
          cleanable
          placeholder="Status"
          accessibilityLabel="Status"
        />
        <Select
          class="flex-1 min-w-32 sm:flex-none sm:w-36"
          size="sm"
          items={priorities}
          value={priority()}
          onChange={(e) => priority.set(e.value)}
          cleanable
          placeholder="Priority"
          accessibilityLabel="Priority"
        />
      </View>
      <Text class="text-xs text-muted-foreground">{shown()}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  status: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, type BadgeVariant, Select, type SelectItem } from "nsh-ui";

const statuses: {
  value: string;
  title: string;
  variant: BadgeVariant;
  note: string;
}[] = [
  {
    value: "backlog",
    title: "Backlog",
    variant: "outline",
    note: "Not planned yet",
  },
  {
    value: "todo",
    title: "Todo",
    variant: "secondary",
    note: "Planned for this cycle",
  },
  {
    value: "progress",
    title: "In progress",
    variant: "default",
    note: "Someone is on it",
  },
  {
    value: "canceled",
    title: "Canceled",
    variant: "destructive",
    note: "Will not be done",
  },
];

export function SelectStatus() {
  const status = signal<string | null>("progress");
  const items: SelectItem[] = statuses.map((s) => ({
    value: s.value,
    title: s.title,
  }));
  return (
    <View class="w-full sm:w-80">
      <Select
        class="w-full"
        items={items}
        value={status()}
        onChange={(e) => status.set(e.value)}
        accessibilityLabel="Status"
        renderItem={(entry) => {
          const s = statuses.find((x) => x.value === entry.value)!;
          return (
            <View class="flex-row items-center gap-2">
              <Badge variant={s.variant}>
                <Text>{s.title}</Text>
              </Badge>
              <Text class="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                {s.note}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}`,
    rust: ``,
  },
};
