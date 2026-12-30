// Generated from `../pages/combobox.tsx` and `tests/samples/combobox.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Combobox, Label, type SelectItem } from "nsh-ui";

const frameworks: SelectItem[] = [
  { value: "next", title: "Next.js" },
  { value: "sveltekit", title: "SvelteKit" },
  { value: "nuxt", title: "Nuxt.js" },
  { value: "remix", title: "Remix" },
  { value: "astro", title: "Astro" },
  { value: "solid", title: "SolidStart" },
];

const regions: SelectItem[] = [
  { value: "iad", title: "Washington, D.C. (iad1)", group: "Americas" },
  { value: "sfo", title: "San Francisco (sfo1)", group: "Americas" },
  { value: "gru", title: "São Paulo (gru1)", group: "Americas" },
  { value: "fra", title: "Frankfurt (fra1)", group: "Europe" },
  { value: "lhr", title: "London (lhr1)", group: "Europe" },
  { value: "cdg", title: "Paris (cdg1)", group: "Europe" },
  { value: "hnd", title: "Tokyo (hnd1)", group: "Asia Pacific" },
  { value: "sin", title: "Singapore (sin1)", group: "Asia Pacific" },
  { value: "syd", title: "Sydney (syd1)", group: "Asia Pacific" },
];

export function ComboboxOverview() {
  const framework = signal<string[]>(["astro"]);
  const region = signal<string[]>([]);
  return (
    <View class="w-full sm:max-w-[380px] gap-5 rounded-xl border border-border bg-card p-6">
      <View class="gap-1">
        <Text class="text-base font-semibold text-card-foreground">
          New project
        </Text>
        <Text class="text-sm text-muted-foreground">
          Pick a framework and where it runs. Type to filter.
        </Text>
      </View>
      <View class="gap-2">
        <Label>
          <Text>Framework</Text>
        </Label>
        <Combobox
          items={frameworks}
          value={framework()}
          onChange={(e) => framework.set(e.value)}
          placeholder="Select a framework"
          cleanable
          accessibilityLabel="Framework"
        />
      </View>
      <View class="gap-2">
        <Label>
          <Text>Region</Text>
        </Label>
        <Combobox
          items={regions}
          value={region()}
          onChange={(e) => region.set(e.value)}
          placeholder="Select a region"
          accessibilityLabel="Region"
        />
      </View>
      <Button disabled={framework().length === 0 || region().length === 0}>
        <Text>Deploy</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },

  multiple: {
    tsx: `import { signal, Text, View } from "nsh";
import { Combobox, Label, type SelectItem } from "nsh-ui";

const labels: SelectItem[] = [
  { value: "bug", title: "Bug" },
  { value: "feature", title: "Feature" },
  { value: "docs", title: "Documentation" },
  { value: "perf", title: "Performance" },
  { value: "design", title: "Design" },
  { value: "security", title: "Security" },
];

export function ComboboxMultiple() {
  const picked = signal<string[]>(["bug", "perf"]);
  return (
    <View class="w-full sm:max-w-[400px] gap-2">
      <Label>
        <Text>Labels</Text>
      </Label>
      <Combobox
        multiple
        items={labels}
        value={picked()}
        onChange={(e) => picked.set(e.value)}
        accessibilityLabel="Labels"
      />
      <Text class="text-xs text-muted-foreground">{\`\${picked().length} of \${labels.length} labels\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  tags: {
    tsx: `import { signal, Text, View } from "nsh";
import { Combobox, Label, type SelectItem } from "nsh-ui";

const topics: SelectItem[] = [
  { value: "design", title: "Design" },
  { value: "engineering", title: "Engineering" },
  { value: "research", title: "Research" },
  { value: "marketing", title: "Marketing" },
  { value: "sales", title: "Sales" },
];

let made = 0;

export function ComboboxTags() {
  const items = signal<SelectItem[]>(topics);
  const tags = signal<string[]>(["design"]);
  return (
    <View class="w-full sm:max-w-[320px] gap-2">
      <Label>
        <Text>Topics</Text>
      </Label>
      <Combobox
        multiple
        creatable
        items={items()}
        value={tags()}
        onChange={(e) => tags.set(e.value)}
        onCreate={(e) => {
          const value = \`topic-\${++made}\`;
          items.set([...items(), { value, title: e.query }]);
          tags.set([...tags(), value]);
        }}
        accessibilityLabel="Topics"
      />
      <Text class="text-xs text-muted-foreground">
        Type a topic that is not listed, then Enter.
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  folder: {
    tsx: `import { signal, Text, View } from "nsh";
import { Combobox, Label, type SelectItem } from "nsh-ui";

let made = 0;

export function ComboboxFolder() {
  const folders = signal<SelectItem[]>([
    { value: "inbox", title: "Inbox" },
    { value: "receipts", title: "Receipts" },
    { value: "travel", title: "Travel" },
  ]);
  const folder = signal<string[]>(["inbox"]);
  return (
    <View class="w-full sm:max-w-[280px] gap-2">
      <Label>
        <Text>Move to</Text>
      </Label>
      <Combobox
        creatable
        items={folders()}
        value={folder()}
        onChange={(e) => folder.set(e.value)}
        onCreate={(e) => {
          const value = \`folder-\${++made}\`;
          folders.set([...folders(), { value, title: e.query }]);
          folder.set([value]);
        }}
        placeholder="Choose or name a folder"
        accessibilityLabel="Folder"
      />
      <Text class="text-xs text-muted-foreground">
        A new name makes a folder and moves it there.
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  recent: {
    tsx: `import { signal, Text, View } from "nsh";
import { Combobox, Label, type SelectItem } from "nsh-ui";

const airports: SelectItem[] = [
  ["sfo", "San Francisco (SFO)"],
  ["sjc", "San José (SJC)"],
  ["san", "San Diego (SAN)"],
  ["scl", "Santiago (SCL)"],
  ["gru", "São Paulo (GRU)"],
  ["sin", "Singapore (SIN)"],
  ["icn", "Seoul (ICN)"],
  ["syd", "Sydney (SYD)"],
  ["pvg", "Shanghai (PVG)"],
  ["hnd", "Tokyo (HND)"],
  ["ist", "İstanbul (IST)"],
  ["zrh", "Zürich (ZRH)"],
  ["lhr", "London (LHR)"],
  ["cdg", "Paris (CDG)"],
  ["fra", "Frankfurt (FRA)"],
  ["muc", "München (MUC)"],
  ["dxb", "Dubai (DXB)"],
  ["hkg", "Hong Kong (HKG)"],
  ["lax", "Los Angeles (LAX)"],
  ["jfk", "New York (JFK)"],
  ["kef", "Reykjavík (KEF)"],
  ["ams", "Amsterdam (AMS)"],
].map(([value, title]) => ({ value, title }));

function withRecent(recent: string[]): SelectItem[] {
  const first = recent
    .flatMap((v) => airports.filter((a) => a.value === v))
    .map((a) => ({ ...a, group: "Recent" }));
  const rest = airports
    .filter((a) => !recent.includes(a.value))
    .map((a) => ({ ...a, group: "All airports" }));
  return [...first, ...rest];
}

export function ComboboxRecent() {
  const typed = signal("");
  const recent = signal<string[]>(["sin", "hnd", "lhr"]);
  const airport = signal<string[]>([]);
  return (
    <View class="w-full sm:max-w-[320px] gap-2">
      <Label>
        <Text>Flying from</Text>
      </Label>
      <Combobox
        items={typed().trim() === "" ? withRecent(recent()) : airports}
        onQueryChange={(e) => typed.set(e.query)}
        value={airport()}
        onChange={(e) => {
          airport.set(e.value);
          recent.set(
            [...e.value, ...recent().filter((v) => !e.value.includes(v))].slice(
              0,
              3,
            ),
          );
        }}
        placeholder="Search airports"
        cleanable
        accessibilityLabel="Flying from"
      />
      <Text class="text-xs text-muted-foreground">
        Open it with nothing typed: the last three come first.
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Combobox, Input, type SelectItem, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const frameworks: SelectItem[] = [
  { value: "next", title: "Next.js" },
  { value: "sveltekit", title: "SvelteKit" },
  { value: "nuxt", title: "Nuxt.js" },
  { value: "remix", title: "Remix" },
  { value: "astro", title: "Astro" },
  { value: "solid", title: "SolidStart" },
];

export function ComboboxSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="w-full sm:w-52">
            <Combobox
              size={size}
              items={frameworks}
              placeholder="Framework"
              accessibilityLabel={\`Framework, \${size}\`}
            />
          </View>
          <View class="flex-1 min-w-32 sm:max-w-48">
            <Input
              size={size}
              placeholder="Project name"
              accessibilityLabel={\`Project name, \${size}\`}
            />
          </View>
          <Button size={size}>
            <Text>Create</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  grouped: {
    tsx: `import { View } from "nsh";
import { Combobox, type SelectItem } from "nsh-ui";

const regions: SelectItem[] = [
  { value: "iad", title: "Washington, D.C. (iad1)", group: "Americas" },
  { value: "sfo", title: "San Francisco (sfo1)", group: "Americas" },
  { value: "gru", title: "São Paulo (gru1)", group: "Americas" },
  { value: "fra", title: "Frankfurt (fra1)", group: "Europe" },
  { value: "lhr", title: "London (lhr1)", group: "Europe" },
  { value: "cdg", title: "Paris (cdg1)", group: "Europe" },
  { value: "hnd", title: "Tokyo (hnd1)", group: "Asia Pacific" },
  { value: "sin", title: "Singapore (sin1)", group: "Asia Pacific" },
  { value: "syd", title: "Sydney (syd1)", group: "Asia Pacific" },
];

export function ComboboxGrouped() {
  return (
    <View class="w-full sm:max-w-[280px]">
      <Combobox
        items={regions}
        placeholder="Select a region"
        accessibilityLabel="Region"
      />
    </View>
  );
}`,
    rust: ``,
  },

  long: {
    tsx: `import { View } from "nsh";
import { Combobox, type SelectItem } from "nsh-ui";

const countries: SelectItem[] = [
  "Argentina",
  "Australia",
  "Austria",
  "Belgium",
  "Brazil",
  "Canada",
  "Chile",
  "China",
  "Colombia",
  "Czechia",
  "Denmark",
  "Egypt",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "Hungary",
  "India",
  "Indonesia",
  "Ireland",
  "Israel",
  "Italy",
  "Japan",
  "Kenya",
  "Malaysia",
  "Mexico",
  "Netherlands",
  "New Zealand",
  "Nigeria",
  "Norway",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Singapore",
  "South Africa",
  "South Korea",
  "Spain",
  "Sweden",
  "Switzerland",
  "Thailand",
  "Turkey",
  "Ukraine",
  "United Kingdom",
  "United States",
  "Vietnam",
].map((c) => ({ value: c.toLowerCase().replace(/ /g, "-"), title: c }));

export function ComboboxLong() {
  return (
    <View class="w-full sm:max-w-[280px]">
      <Combobox
        items={countries}
        placeholder="Select a country"
        cleanable
        accessibilityLabel="Country"
      />
    </View>
  );
}`,
    rust: ``,
  },

  inDialog: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Combobox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  type SelectItem,
} from "nsh-ui";

const labels: SelectItem[] = [
  { value: "bug", title: "Bug" },
  { value: "feature", title: "Feature" },
  { value: "docs", title: "Documentation" },
  { value: "perf", title: "Performance" },
  { value: "design", title: "Design" },
  { value: "security", title: "Security" },
];

export function ComboboxInDialog() {
  return (
    <Dialog
      trigger={
        <Button variant="outline">
          <Text>Label the issue</Text>
        </Button>
      }
    >
      <DialogContent class="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            <Text>Label the issue</Text>
          </DialogTitle>
        </DialogHeader>
        <View class="gap-2">
          <Label>
            <Text>Labels</Text>
          </Label>
          <Combobox
            class="w-full"
            multiple
            items={labels}
            defaultValue={["bug"]}
            accessibilityLabel="Labels in a dialog"
          />
        </View>
        <DialogFooter>
          <DialogClose>
            <Text>Cancel</Text>
          </DialogClose>
          <DialogClose variant="default">
            <Text>Save</Text>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { signal, Text, View } from "nsh";
import { Combobox, Label, type SelectItem } from "nsh-ui";

const frameworks: SelectItem[] = [
  { value: "next", title: "Next.js" },
  { value: "sveltekit", title: "SvelteKit" },
  { value: "nuxt", title: "Nuxt.js" },
  { value: "remix", title: "Remix" },
  { value: "astro", title: "Astro" },
  { value: "solid", title: "SolidStart" },
];

export function ComboboxStates() {
  const owner = signal<string[]>([]);
  return (
    <View class="w-full flex-row flex-wrap gap-6">
      <View class="flex-1 min-w-44 gap-2">
        <Label>
          <Text>Owner</Text>
        </Label>
        <Combobox
          items={frameworks}
          value={owner()}
          onChange={(e) => owner.set(e.value)}
          invalid={owner().length === 0}
          placeholder="Required"
          accessibilityLabel="Owner"
        />
        <Text
          class={\`text-xs \${owner().length === 0 ? "text-destructive" : "text-muted-foreground"}\`}
        >
          {owner().length === 0
            ? "Choose one to go on."
            : "Invalid until chosen"}
        </Text>
      </View>
      <View class="flex-1 min-w-44 gap-2">
        <Label disabled>
          <Text>Locked</Text>
        </Label>
        <Combobox
          items={frameworks}
          defaultValue={["next"]}
          disabled
          accessibilityLabel="Locked"
        />
        <Text class="text-xs text-muted-foreground">Disabled</Text>
      </View>
      <View class="flex-1 min-w-44 gap-2">
        <Label>
          <Text>Search</Text>
        </Label>
        <Combobox
          items={frameworks}
          defaultQuery="Ember"
          placeholder="Type a name"
          empty={<Text>No framework by that name.</Text>}
          accessibilityLabel="Search"
        />
        <Text class="text-xs text-muted-foreground">The app's empty words</Text>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  matching: {
    tsx: `import { platform, signal, Text, View } from "nsh";
import { Combobox, Label, type SelectItem } from "nsh-ui";

const airports: SelectItem[] = [
  ["sfo", "San Francisco (SFO)"],
  ["sjc", "San José (SJC)"],
  ["san", "San Diego (SAN)"],
  ["scl", "Santiago (SCL)"],
  ["gru", "São Paulo (GRU)"],
  ["sin", "Singapore (SIN)"],
  ["icn", "Seoul (ICN)"],
  ["syd", "Sydney (SYD)"],
  ["pvg", "Shanghai (PVG)"],
  ["hnd", "Tokyo (HND)"],
  ["ist", "İstanbul (IST)"],
  ["zrh", "Zürich (ZRH)"],
  ["lhr", "London (LHR)"],
  ["cdg", "Paris (CDG)"],
  ["fra", "Frankfurt (FRA)"],
  ["muc", "München (MUC)"],
  ["dxb", "Dubai (DXB)"],
  ["hkg", "Hong Kong (HKG)"],
  ["lax", "Los Angeles (LAX)"],
  ["jfk", "New York (JFK)"],
  ["kef", "Reykjavík (KEF)"],
  ["ams", "Amsterdam (AMS)"],
].map(([value, title]) => ({ value, title }));

export function ComboboxMatching() {
  const open = signal(platform.desktop);
  const query = signal(platform.desktop ? "san" : "");
  const picked = signal<string[]>(["sin"]);
  return (
    <View
      class={\`w-full sm:max-w-[340px] gap-2 \${platform.desktop ? "min-h-[300px]" : ""}\`}
    >
      <Label>
        <Text>Destinations</Text>
      </Label>
      <Combobox
        multiple
        items={airports}
        query={query()}
        onQueryChange={(e) => query.set(e.query)}
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          if (!e.open) query.set("");
        }}
        value={picked()}
        onChange={(e) => picked.set(e.value)}
        accessibilityLabel="Destinations"
      />
    </View>
  );
}`,
    rust: ``,
  },
};
