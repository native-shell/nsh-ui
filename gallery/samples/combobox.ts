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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, button, combobox, label};

fn frameworks() -> [SelectItem; 6] {
    [
        ("next", "Next.js"),
        ("sveltekit", "SvelteKit"),
        ("nuxt", "Nuxt.js"),
        ("remix", "Remix"),
        ("astro", "Astro"),
        ("solid", "SolidStart"),
    ]
    .map(|(value, title)| SelectItem::new(value, title))
}

fn regions() -> [SelectItem; 9] {
    [
        ("iad", "Washington, D.C. (iad1)", "Americas"),
        ("sfo", "San Francisco (sfo1)", "Americas"),
        ("gru", "São Paulo (gru1)", "Americas"),
        ("fra", "Frankfurt (fra1)", "Europe"),
        ("lhr", "London (lhr1)", "Europe"),
        ("cdg", "Paris (cdg1)", "Europe"),
        ("hnd", "Tokyo (hnd1)", "Asia Pacific"),
        ("sin", "Singapore (sin1)", "Asia Pacific"),
        ("syd", "Sydney (syd1)", "Asia Pacific"),
    ]
    .map(|(value, title, group)| SelectItem::new(value, title).group(group))
}

#[component]
pub fn ComboboxOverview() -> impl IntoElement {
    let framework = signal(vec![SharedString::from("astro")]);
    let region = signal(Vec::<SharedString>::new());
    view()
        .w_full()
        .max_w(px(380.0))
        .gap_5()
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .p_6()
        .child(
            view()
                .gap_1()
                .child(
                    text("New project")
                        .text_base()
                        .font_weight(FontWeight::SEMIBOLD)
                        .text_color(move || theme().card_foreground),
                )
                .child(
                    text("Pick a framework and where it runs. Type to filter.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            view().gap_2().child(label().child("Framework")).child(
                combobox()
                    .items(frameworks())
                    .value(move || Some(framework.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        framework.set(value.clone());
                    })
                    .placeholder("Select a framework")
                    .cleanable(true)
                    .accessibility_label("Framework"),
            ),
        )
        .child(
            view().gap_2().child(label().child("Region")).child(
                combobox()
                    .items(regions())
                    .value(move || Some(region.get()))
                    .on_change(move |value: &Vec<SharedString>| {
                        region.set(value.clone());
                    })
                    .placeholder("Select a region")
                    .accessibility_label("Region"),
            ),
        )
        .child(
            button()
                .disabled(move || {
                    framework.with(Vec::is_empty) || region.with(Vec::is_empty)
                })
                .child("Deploy"),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox, label};

const LABELS: [(&str, &str); 6] = [
    ("bug", "Bug"),
    ("feature", "Feature"),
    ("docs", "Documentation"),
    ("perf", "Performance"),
    ("design", "Design"),
    ("security", "Security"),
];

#[component]
pub fn ComboboxMultiple() -> impl IntoElement {
    let picked = signal(vec![SharedString::from("bug"), "perf".into()]);
    view()
        .w_full()
        .max_w(px(400.0))
        .gap_2()
        .child(label().child("Labels"))
        .child(
            combobox()
                .multiple(true)
                .items(
                    LABELS.map(|(value, title)| SelectItem::new(value, title)),
                )
                .value(move || Some(picked.get()))
                .on_change(move |value: &Vec<SharedString>| {
                    picked.set(value.clone());
                })
                .accessibility_label("Labels"),
        )
        .child(
            text(move || {
                format!("{} of {} labels", picked.with(Vec::len), LABELS.len())
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox, label};

#[component]
pub fn ComboboxTags() -> impl IntoElement {
    let items = signal(vec![
        SelectItem::new("design", "Design"),
        SelectItem::new("engineering", "Engineering"),
        SelectItem::new("research", "Research"),
        SelectItem::new("marketing", "Marketing"),
        SelectItem::new("sales", "Sales"),
    ]);
    let tags = signal(vec![SharedString::from("design")]);
    let made = stored(0);
    view()
        .w_full()
        .max_w(px(320.0))
        .gap_2()
        .child(label().child("Topics"))
        .child(
            combobox()
                .multiple(true)
                .creatable(true)
                .items(items)
                .value(move || Some(tags.get()))
                .on_change(move |value: &Vec<SharedString>| {
                    tags.set(value.clone())
                })
                .on_create(move |query: &SharedString| {
                    made.with(|n| *n += 1);
                    let value =
                        SharedString::from(format!("topic-{}", made.get()));
                    items.update(|items| {
                        items.push(SelectItem::new(
                            value.clone(),
                            query.clone(),
                        ));
                    });
                    tags.update(|tags| tags.push(value));
                })
                .accessibility_label("Topics"),
        )
        .child(
            text("Type a topic that is not listed, then Enter.")
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox, label};

#[component]
pub fn ComboboxFolder() -> impl IntoElement {
    let folders = signal(vec![
        SelectItem::new("inbox", "Inbox"),
        SelectItem::new("receipts", "Receipts"),
        SelectItem::new("travel", "Travel"),
    ]);
    let folder = signal(vec![SharedString::from("inbox")]);
    let made = stored(0);
    view()
        .w_full()
        .max_w(px(280.0))
        .gap_2()
        .child(label().child("Move to"))
        .child(
            combobox()
                .creatable(true)
                .items(folders)
                .value(move || Some(folder.get()))
                .on_change(move |value: &Vec<SharedString>| {
                    folder.set(value.clone());
                })
                .on_create(move |query: &SharedString| {
                    made.with(|n| *n += 1);
                    let value =
                        SharedString::from(format!("folder-{}", made.get()));
                    folders.update(|folders| {
                        folders.push(SelectItem::new(
                            value.clone(),
                            query.clone(),
                        ));
                    });
                    folder.set(vec![value]);
                })
                .placeholder("Choose or name a folder")
                .accessibility_label("Folder"),
        )
        .child(
            text("A new name makes a folder and moves it there.")
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox, label};

fn airports() -> Vec<SelectItem> {
    [
        ("sfo", "San Francisco (SFO)"),
        ("sjc", "San José (SJC)"),
        ("san", "San Diego (SAN)"),
        ("scl", "Santiago (SCL)"),
        ("gru", "São Paulo (GRU)"),
        ("sin", "Singapore (SIN)"),
        ("icn", "Seoul (ICN)"),
        ("syd", "Sydney (SYD)"),
        ("pvg", "Shanghai (PVG)"),
        ("hnd", "Tokyo (HND)"),
        ("ist", "İstanbul (IST)"),
        ("zrh", "Zürich (ZRH)"),
        ("lhr", "London (LHR)"),
        ("cdg", "Paris (CDG)"),
        ("fra", "Frankfurt (FRA)"),
        ("muc", "München (MUC)"),
        ("dxb", "Dubai (DXB)"),
        ("hkg", "Hong Kong (HKG)"),
        ("lax", "Los Angeles (LAX)"),
        ("jfk", "New York (JFK)"),
        ("kef", "Reykjavík (KEF)"),
        ("ams", "Amsterdam (AMS)"),
    ]
    .map(|(value, title)| SelectItem::new(value, title))
    .into()
}

fn with_recent(recent: &[SharedString]) -> Vec<SelectItem> {
    let place = |a: &SelectItem| recent.iter().position(|v| *v == a.value);
    let (mut first, rest): (Vec<_>, Vec<_>) =
        airports().into_iter().partition(|a| place(a).is_some());
    first.sort_by_key(place);
    first
        .into_iter()
        .map(|a| a.group("Recent"))
        .chain(rest.into_iter().map(|a| a.group("All airports")))
        .collect()
}

#[component]
pub fn ComboboxRecent() -> impl IntoElement {
    let typed = signal(SharedString::default());
    let recent = signal(["sin", "hnd", "lhr"].map(SharedString::from).to_vec());
    let airport = signal(Vec::<SharedString>::new());
    view()
        .w_full()
        .max_w(px(320.0))
        .gap_2()
        .child(label().child("Flying from"))
        .child(
            combobox()
                .items(move || {
                    if typed.with(|t| t.trim().is_empty()) {
                        recent.with(|r| with_recent(r))
                    } else {
                        airports()
                    }
                })
                .on_query_change(move |query: &SharedString| {
                    typed.set(query.clone());
                })
                .value(move || Some(airport.get()))
                .on_change(move |value: &Vec<SharedString>| {
                    airport.set(value.clone());
                    recent.update(|recent| {
                        recent.retain(|v| !value.contains(v));
                        recent.splice(0..0, value.iter().cloned());
                        recent.truncate(3);
                    });
                })
                .placeholder("Search airports")
                .cleanable(true)
                .accessibility_label("Flying from"),
        )
        .child(
            text("Open it with nothing typed: the last three come first.")
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, Size, button, combobox, input};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

fn frameworks() -> [SelectItem; 6] {
    [
        ("next", "Next.js"),
        ("sveltekit", "SvelteKit"),
        ("nuxt", "Nuxt.js"),
        ("remix", "Remix"),
        ("astro", "Astro"),
        ("solid", "SolidStart"),
    ]
    .map(|(value, title)| SelectItem::new(value, title))
}

#[component]
pub fn ComboboxSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, name)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                view().w_52().child(
                    combobox()
                        .size(size)
                        .items(frameworks())
                        .placeholder("Framework")
                        .accessibility_label(format!("Framework, {name}")),
                ),
            )
            .child(
                view().flex_1().min_w_32().max_w_48().child(
                    input()
                        .size(size)
                        .placeholder("Project name")
                        .accessibility_label(format!("Project name, {name}")),
                ),
            )
            .child(button().size(size).child("Create"))
    }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox};

fn regions() -> [SelectItem; 9] {
    [
        ("iad", "Washington, D.C. (iad1)", "Americas"),
        ("sfo", "San Francisco (sfo1)", "Americas"),
        ("gru", "São Paulo (gru1)", "Americas"),
        ("fra", "Frankfurt (fra1)", "Europe"),
        ("lhr", "London (lhr1)", "Europe"),
        ("cdg", "Paris (cdg1)", "Europe"),
        ("hnd", "Tokyo (hnd1)", "Asia Pacific"),
        ("sin", "Singapore (sin1)", "Asia Pacific"),
        ("syd", "Sydney (syd1)", "Asia Pacific"),
    ]
    .map(|(value, title, group)| SelectItem::new(value, title).group(group))
}

#[component]
pub fn ComboboxGrouped() -> impl IntoElement {
    view().w_full().max_w(px(280.0)).child(
        combobox()
            .items(regions())
            .placeholder("Select a region")
            .accessibility_label("Region"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox};

const COUNTRIES: [&str; 46] = [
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
];

#[component]
pub fn ComboboxLong() -> impl IntoElement {
    view().w_full().max_w(px(280.0)).child(
        combobox()
            .items(COUNTRIES.map(|country| {
                SelectItem::new(
                    country.to_lowercase().replace(' ', "-"),
                    country,
                )
            }))
            .placeholder("Select a country")
            .cleanable(true)
            .accessibility_label("Country"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, SelectItem, button, combobox, dialog, dialog_close,
    dialog_content, dialog_footer, dialog_header, dialog_title, label,
};

fn labels() -> [SelectItem; 6] {
    [
        ("bug", "Bug"),
        ("feature", "Feature"),
        ("docs", "Documentation"),
        ("perf", "Performance"),
        ("design", "Design"),
        ("security", "Security"),
    ]
    .map(|(value, title)| SelectItem::new(value, title))
}

#[component]
pub fn ComboboxInDialog() -> impl IntoElement {
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Label the issue"),
        )
        .child(
            dialog_content()
                .style(|s| s.max_w_96())
                .child(
                    dialog_header()
                        .child(dialog_title().child("Label the issue")),
                )
                .child(
                    view().gap_2().child(label().child("Labels")).child(
                        combobox()
                            .w_full()
                            .multiple(true)
                            .items(labels())
                            .default_value(["bug".into()])
                            .accessibility_label("Labels in a dialog"),
                    ),
                )
                .child(
                    dialog_footer()
                        .child(dialog_close().child("Cancel"))
                        .child(
                            dialog_close()
                                .variant(ButtonVariant::Default)
                                .child("Save"),
                        ),
                ),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, combobox, label};

fn frameworks() -> [SelectItem; 6] {
    [
        ("next", "Next.js"),
        ("sveltekit", "SvelteKit"),
        ("nuxt", "Nuxt.js"),
        ("remix", "Remix"),
        ("astro", "Astro"),
        ("solid", "SolidStart"),
    ]
    .map(|(value, title)| SelectItem::new(value, title))
}

#[component]
pub fn ComboboxStates() -> impl IntoElement {
    let owner = signal(Vec::<SharedString>::new());
    let missing = move || owner.with(Vec::is_empty);
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_6()
        .child(
            view()
                .flex_1()
                .min_w_44()
                .gap_2()
                .child(label().child("Owner"))
                .child(
                    combobox()
                        .items(frameworks())
                        .value(move || Some(owner.get()))
                        .on_change(move |value: &Vec<SharedString>| {
                            owner.set(value.clone());
                        })
                        .invalid(missing)
                        .placeholder("Required")
                        .accessibility_label("Owner"),
                )
                .child(
                    text(move || {
                        if missing() {
                            "Choose one to go on."
                        } else {
                            "Invalid until chosen"
                        }
                    })
                    .text_xs()
                    .text_color(move || {
                        if missing() {
                            theme().destructive
                        } else {
                            theme().muted_foreground
                        }
                    }),
                ),
        )
        .child(
            view()
                .flex_1()
                .min_w_44()
                .gap_2()
                .child(label().disabled(true).child("Locked"))
                .child(
                    combobox()
                        .items(frameworks())
                        .default_value(["next".into()])
                        .disabled(true)
                        .accessibility_label("Locked"),
                )
                .child(
                    text("Disabled")
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            view()
                .flex_1()
                .min_w_44()
                .gap_2()
                .child(label().child("Search"))
                .child(
                    combobox()
                        .items(frameworks())
                        .default_query("Ember")
                        .placeholder("Type a name")
                        .empty(text("No framework by that name."))
                        .accessibility_label("Search"),
                )
                .child(
                    text("The app's empty words")
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ComboboxEvent, SelectItem, combobox, label};

fn airports() -> [SelectItem; 22] {
    [
        ("sfo", "San Francisco (SFO)"),
        ("sjc", "San José (SJC)"),
        ("san", "San Diego (SAN)"),
        ("scl", "Santiago (SCL)"),
        ("gru", "São Paulo (GRU)"),
        ("sin", "Singapore (SIN)"),
        ("icn", "Seoul (ICN)"),
        ("syd", "Sydney (SYD)"),
        ("pvg", "Shanghai (PVG)"),
        ("hnd", "Tokyo (HND)"),
        ("ist", "İstanbul (IST)"),
        ("zrh", "Zürich (ZRH)"),
        ("lhr", "London (LHR)"),
        ("cdg", "Paris (CDG)"),
        ("fra", "Frankfurt (FRA)"),
        ("muc", "München (MUC)"),
        ("dxb", "Dubai (DXB)"),
        ("hkg", "Hong Kong (HKG)"),
        ("lax", "Los Angeles (LAX)"),
        ("jfk", "New York (JFK)"),
        ("kef", "Reykjavík (KEF)"),
        ("ams", "Amsterdam (AMS)"),
    ]
    .map(|(value, title)| SelectItem::new(value, title))
}

#[component]
pub fn ComboboxMatching() -> impl IntoElement {
    let desktop = is_desktop();
    let open = signal(desktop);
    let query = signal(SharedString::from(if desktop { "san" } else { "" }));
    let picked = signal(vec![SharedString::from("sin")]);
    view()
        .w_full()
        .max_w(px(340.0))
        .gap_2()
        .when(desktop, |v| v.min_h(px(300.0)))
        .child(label().child("Destinations"))
        .child(
            combobox()
                .multiple(true)
                .items(airports())
                .query(move || Some(query.get()))
                .on_query_change(move |text: &SharedString| {
                    query.set(text.clone())
                })
                .open(move || Some(open.get()))
                .on_open_change(move |e: &ComboboxEvent| {
                    if let ComboboxEvent::OpenChange(next, _) = e {
                        open.set(*next);
                        if !next {
                            query.set("".into());
                        }
                    }
                })
                .value(move || Some(picked.get()))
                .on_change(move |value: &Vec<SharedString>| {
                    picked.set(value.clone());
                })
                .accessibility_label("Destinations"),
        )
}`,
  },
};
