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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, SelectItem, button, label, select};

fn zones() -> Vec<SelectItem> {
    [
        ("est", "Eastern Time (ET)", "North America"),
        ("cst", "Central Time (CT)", "North America"),
        ("pst", "Pacific Time (PT)", "North America"),
        ("gmt", "Greenwich Mean Time (GMT)", "Europe"),
        ("cet", "Central European Time (CET)", "Europe"),
        ("eet", "Eastern European Time (EET)", "Europe"),
        ("ist", "India Standard Time (IST)", "Asia"),
        ("sgt", "Singapore Time (SGT)", "Asia"),
        ("jst", "Japan Standard Time (JST)", "Asia"),
    ]
    .map(|(value, title, group)| SelectItem::new(value, title).group(group))
    .into()
}

fn frequencies() -> Vec<SelectItem> {
    vec![
        SelectItem::new("daily", "Every day"),
        SelectItem::new("weekly", "Every week"),
        SelectItem::new("monthly", "Every month"),
        SelectItem::new("hourly", "Every hour (Enterprise)").disabled(true),
    ]
}

fn formats() -> Vec<SelectItem> {
    vec![
        SelectItem::new("pdf", "PDF"),
        SelectItem::new("csv", "CSV"),
        SelectItem::new("xlsx", "Excel"),
    ]
}

#[component]
pub fn SelectOverview() -> impl IntoElement {
    let zone = signal(Some(SharedString::from("cet")));
    let frequency = signal(Some(SharedString::from("weekly")));
    let format = signal(None::<SharedString>);
    let ready = move || {
        [zone, frequency, format]
            .iter()
            .all(|choice| choice.with(Option::is_some))
    };
    view()
        .w_full()
        .max_w(px(400.0))
        .gap_5()
        .child(
            view()
                .gap_1()
                .child(
                    text("Schedule the revenue report")
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text("Sent by email to the finance team.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            view().gap_2().child(label().child("Time zone")).child(
                select()
                    .w_full()
                    .items(zones())
                    .value(move || zone.get())
                    .on_change(move |value: &Option<SharedString>| {
                        zone.set(value.clone());
                    })
                    .accessibility_label("Time zone"),
            ),
        )
        .child(
            view()
                .flex_row()
                .gap_3()
                .child(
                    view()
                        .flex_1()
                        .gap_2()
                        .child(label().child("Frequency"))
                        .child(
                            select()
                                .w_full()
                                .items(frequencies())
                                .value(move || frequency.get())
                                .on_change(
                                    move |value: &Option<SharedString>| {
                                        frequency.set(value.clone());
                                    },
                                )
                                .accessibility_label("Frequency"),
                        ),
                )
                .child(
                    view()
                        .flex_1()
                        .gap_2()
                        .child(label().child("Format"))
                        .child(
                            select()
                                .w_full()
                                .items(formats())
                                .value(move || format.get())
                                .on_change(
                                    move |value: &Option<SharedString>| {
                                        format.set(value.clone());
                                    },
                                )
                                .placeholder("Choose…")
                                .accessibility_label("Format"),
                        ),
                ),
        )
        .child(
            view()
                .flex_row()
                .justify_end()
                .gap_2()
                .pt_1()
                .child(button().variant(ButtonVariant::Ghost).child("Cancel"))
                .child(button().disabled(move || !ready()).child("Schedule")),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, Size, button, input, select};

const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

fn formats() -> Vec<SelectItem> {
    vec![
        SelectItem::new("pdf", "PDF"),
        SelectItem::new("csv", "CSV"),
        SelectItem::new("xlsx", "Excel"),
    ]
}

#[component]
pub fn SelectSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|size| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                view().w_44().child(
                    select()
                        .w_full()
                        .size(size)
                        .items(formats())
                        .default_value("pdf")
                        .accessibility_label(format!(
                            "Format, {}",
                            size.as_str()
                        )),
                ),
            )
            .child(
                view().flex_1().min_w_32().max_w_56().child(
                    input()
                        .size(size)
                        .placeholder("File name")
                        .accessibility_label(format!(
                            "File name, {}",
                            size.as_str()
                        )),
                ),
            )
            .child(button().size(size).child("Export"))
    }))
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, label, select};

fn fruits() -> Vec<SelectItem> {
    vec![
        SelectItem::new("apple", "Apple"),
        SelectItem::new("banana", "Banana"),
        SelectItem::new("blueberry", "Blueberry"),
        SelectItem::new("grapes", "Grapes").disabled(true),
        SelectItem::new("pineapple", "Pineapple"),
    ]
}

#[derive(Clone, Copy)]
struct State {
    label: &'static str,
    note: &'static str,
    value: Option<&'static str>,
    invalid: bool,
    disabled: bool,
    cleanable: bool,
}

const STATES: [State; 4] = [
    State {
        label: "Fruit",
        note: "Placeholder",
        value: None,
        invalid: false,
        disabled: false,
        cleanable: false,
    },
    State {
        label: "Favorite",
        note: "With a value, cleanable",
        value: Some("banana"),
        invalid: false,
        disabled: false,
        cleanable: true,
    },
    State {
        label: "Snack",
        note: "Invalid",
        value: None,
        invalid: true,
        disabled: false,
        cleanable: false,
    },
    State {
        label: "Dessert",
        note: "Disabled, cleanable",
        value: Some("apple"),
        invalid: false,
        disabled: true,
        cleanable: true,
    },
];

#[component]
pub fn SelectStates() -> impl IntoElement {
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_x_6()
        .gap_y_6()
        .children(STATES.map(|s| {
            view()
                .flex_1()
                .min_w_36()
                .gap_2()
                .child(label().disabled(s.disabled).child(s.label))
                .child(
                    select()
                        .w_full()
                        .items(fruits())
                        .default_value(s.value.map(SharedString::from))
                        .placeholder("Select a fruit")
                        .invalid(s.invalid)
                        .disabled(s.disabled)
                        .cleanable(s.cleanable)
                        .accessibility_label(s.label),
                )
                .child(if s.invalid {
                    text("Choose a fruit to go on.")
                        .text_xs()
                        .text_color(move || theme().destructive)
                } else {
                    text(s.note)
                        .text_xs()
                        .text_color(move || theme().muted_foreground)
                })
        }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, select};

fn zones() -> Vec<SelectItem> {
    [
        ("est", "Eastern Time (ET)", "North America"),
        ("cst", "Central Time (CT)", "North America"),
        ("pst", "Pacific Time (PT)", "North America"),
        ("gmt", "Greenwich Mean Time (GMT)", "Europe"),
        ("cet", "Central European Time (CET)", "Europe"),
        ("eet", "Eastern European Time (EET)", "Europe"),
        ("ist", "India Standard Time (IST)", "Asia"),
        ("sgt", "Singapore Time (SGT)", "Asia"),
        ("jst", "Japan Standard Time (JST)", "Asia"),
    ]
    .map(|(value, title, group)| SelectItem::new(value, title).group(group))
    .into()
}

#[component]
pub fn SelectGroups() -> impl IntoElement {
    view().w_64().child(
        select()
            .w_full()
            .items(zones())
            .placeholder("Select a time zone")
            .accessibility_label("Time zone"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, select};

fn years() -> Vec<SelectItem> {
    (1907..=2026)
        .rev()
        .map(|year| SelectItem::new(year.to_string(), year.to_string()))
        .collect()
}

#[component]
pub fn SelectLong() -> impl IntoElement {
    view().w_40().child(
        select()
            .w_full()
            .items(years())
            .default_value("1990")
            .accessibility_label("Year of birth"),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectItem, select};

const REGIONS: [(&str, &[&str]); 5] = [
    (
        "Africa",
        &[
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
    ),
    (
        "Americas",
        &[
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
    ),
    (
        "Asia",
        &[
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
    ),
    (
        "Europe",
        &[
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
    ),
    (
        "Oceania",
        &[
            "Australia",
            "Fiji",
            "New Zealand",
            "Papua New Guinea",
            "Samoa",
        ],
    ),
];

fn countries() -> Vec<SelectItem> {
    REGIONS
        .iter()
        .flat_map(|(region, names)| {
            names.iter().map(|name| {
                let value = name.to_lowercase().replace(' ', "-");
                SelectItem::new(value, *name).group(*region)
            })
        })
        .collect()
}

#[component]
pub fn SelectSearch() -> impl IntoElement {
    let country = signal(Some(SharedString::from("japan")));
    view()
        .w_64()
        .gap_2()
        .child(
            select()
                .w_full()
                .items(countries())
                .value(move || country.get())
                .on_change(move |value: &Option<SharedString>| {
                    country.set(value.clone());
                })
                .searchable(true)
                .search_placeholder("Search countries")
                .empty(text("No country matches."))
                .placeholder("Select a country")
                .accessibility_label("Country"),
        )
        .child(
            text(move || {
                let country = country.get().unwrap_or("none".into());
                format!("country: {country}")
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, select};

#[component]
pub fn SelectThousands() -> impl IntoElement {
    let many: Vec<_> = (1..=10_000)
        .map(|n| SelectItem::new(n.to_string(), format!("Item {n}")))
        .collect();
    view().w_56().child(
        select()
            .w_full()
            .items(many)
            .searchable(true)
            .search_placeholder("Search items")
            .placeholder("Select an item")
            .accessibility_label("Item"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{SelectItem, select};

fn fruits() -> Vec<SelectItem> {
    vec![
        SelectItem::new("apple", "Apple"),
        SelectItem::new("banana", "Banana"),
        SelectItem::new("blueberry", "Blueberry"),
        SelectItem::new("grapes", "Grapes").disabled(true),
        SelectItem::new("pineapple", "Pineapple"),
    ]
}

#[component]
pub fn SelectCover() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            select()
                .w_48()
                .items(fruits())
                .default_value("blueberry")
                .cover(true)
                .accessibility_label("Covering"),
        )
        .child(
            select()
                .w_48()
                .items(fruits())
                .default_value("blueberry")
                .cover(false)
                .accessibility_label("Below"),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, SelectItem, button, dialog, dialog_close, dialog_content,
    dialog_footer, dialog_header, dialog_title, label, select,
};

fn zones() -> Vec<SelectItem> {
    [
        ("est", "Eastern Time (ET)", "North America"),
        ("cst", "Central Time (CT)", "North America"),
        ("pst", "Pacific Time (PT)", "North America"),
        ("gmt", "Greenwich Mean Time (GMT)", "Europe"),
        ("cet", "Central European Time (CET)", "Europe"),
        ("eet", "Eastern European Time (EET)", "Europe"),
        ("ist", "India Standard Time (IST)", "Asia"),
        ("sgt", "Singapore Time (SGT)", "Asia"),
        ("jst", "Japan Standard Time (JST)", "Asia"),
    ]
    .map(|(value, title, group)| SelectItem::new(value, title).group(group))
    .into()
}

#[component]
pub fn SelectDialog() -> impl IntoElement {
    dialog()
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Export the report"),
        )
        .child(
            dialog_content()
                .style(|s| s.max_w_96())
                .child(
                    dialog_header()
                        .child(dialog_title().child("Export the report")),
                )
                .child(
                    view().gap_2().child(label().child("Time zone")).child(
                        select()
                            .w_full()
                            .items(zones())
                            .default_value("cet")
                            .accessibility_label("Time zone in a dialog"),
                    ),
                )
                .child(
                    dialog_footer()
                        .child(dialog_close().child("Cancel"))
                        .child(
                            dialog_close()
                                .variant(ButtonVariant::Default)
                                .child("Export"),
                        ),
                ),
        )
}`,
  },

  sheet: {
    tsx: `import { Select, type SelectItem, ThemeScope } from "nsh-ui";

const fruits: SelectItem[] = [
  { value: "apple", title: "Apple" },
  { value: "banana", title: "Banana" },
  { value: "blueberry", title: "Blueberry" },
  { value: "grapes", title: "Grapes", disabled: true },
  { value: "pineapple", title: "Pineapple" },
];

export function SelectSheet() {
  return (
    <ThemeScope
      tokens={{
        "menu-list-presentation": 2,
        "menu-sheet-header-visible": 1,
        "menu-sheet-close-button-visible": 1,
      }}
    >
      <Select
        class="w-full sm:w-48"
        items={fruits}
        defaultValue="blueberry"
        sheetTitle="Choose a fruit"
        accessibilityLabel="Fruit"
      />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ScopeTokens, SelectItem, select, theme_scope};

fn fruits() -> Vec<SelectItem> {
    vec![
        SelectItem::new("apple", "Apple"),
        SelectItem::new("banana", "Banana"),
        SelectItem::new("blueberry", "Blueberry"),
        SelectItem::new("grapes", "Grapes").disabled(true),
        SelectItem::new("pineapple", "Pineapple"),
    ]
}

#[component]
pub fn SelectSheet() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("menu-list-presentation", 2)
                .set("menu-sheet-header-visible", 1)
                .set("menu-sheet-close-button-visible", 1),
        )
        .child(
            select()
                .w_48()
                .items(fruits())
                .default_value("blueberry")
                .sheet_title("Choose a fruit")
                .accessibility_label("Fruit"),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{SelectElement, SelectItem, Size, select};

fn people() -> Vec<SelectItem> {
    vec![
        SelectItem::new("ada", "Ada Lovelace"),
        SelectItem::new("alan", "Alan Turing"),
        SelectItem::new("barbara", "Barbara Liskov"),
        SelectItem::new("edsger", "Edsger Dijkstra"),
        SelectItem::new("grace", "Grace Hopper"),
        SelectItem::new("ken", "Ken Thompson"),
        SelectItem::new("margaret", "Margaret Hamilton"),
        SelectItem::new("radia", "Radia Perlman"),
    ]
}

fn statuses() -> Vec<SelectItem> {
    vec![
        SelectItem::new("backlog", "Backlog"),
        SelectItem::new("todo", "Todo"),
        SelectItem::new("progress", "In progress"),
        SelectItem::new("done", "Done"),
        SelectItem::new("canceled", "Canceled"),
    ]
}

fn priorities() -> Vec<SelectItem> {
    vec![
        SelectItem::new("urgent", "Urgent"),
        SelectItem::new("high", "High"),
        SelectItem::new("medium", "Medium"),
        SelectItem::new("low", "Low"),
    ]
}

fn filter(
    name: &'static str,
    items: Vec<SelectItem>,
    chosen: Signal<Option<SharedString>>,
) -> SelectElement {
    select()
        .size(Size::Sm)
        .items(items)
        .value(move || chosen.get())
        .on_change(move |value: &Option<SharedString>| {
            chosen.set(value.clone())
        })
        .cleanable(true)
        .placeholder(name)
        .accessibility_label(name)
}

#[component]
pub fn SelectFilters() -> impl IntoElement {
    let owner = signal(Some(SharedString::from("grace")));
    let status = signal(None);
    let priority = signal(Some(SharedString::from("high")));
    let shown = move || {
        let filters =
            [("owner", owner), ("status", status), ("priority", priority)];
        let set: Vec<_> = filters
            .into_iter()
            .filter(|(_, chosen)| chosen.with(Option::is_some))
            .map(|(name, _)| name)
            .collect();
        if set.is_empty() {
            "Showing all issues".to_owned()
        } else {
            format!("Filtered by {}", set.join(", "))
        }
    };
    view()
        .w_full()
        .gap_3()
        .child(
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_2()
                .child(
                    filter("Owner", people(), owner)
                        .w_44()
                        .searchable(true)
                        .search_placeholder("Search people"),
                )
                .child(
                    filter("Status", statuses(), status)
                        .flex_none()
                        .min_w_32()
                        .w_36(),
                )
                .child(
                    filter("Priority", priorities(), priority)
                        .flex_none()
                        .min_w_32()
                        .w_36(),
                ),
        )
        .child(
            text(shown)
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{BadgeVariant, SelectEntry, SelectItem, badge, select};

struct Status {
    value: &'static str,
    title: &'static str,
    variant: BadgeVariant,
    note: &'static str,
}

const STATUSES: [Status; 4] = [
    Status {
        value: "backlog",
        title: "Backlog",
        variant: BadgeVariant::Outline,
        note: "Not planned yet",
    },
    Status {
        value: "todo",
        title: "Todo",
        variant: BadgeVariant::Secondary,
        note: "Planned for this cycle",
    },
    Status {
        value: "progress",
        title: "In progress",
        variant: BadgeVariant::Default,
        note: "Someone is on it",
    },
    Status {
        value: "canceled",
        title: "Canceled",
        variant: BadgeVariant::Destructive,
        note: "Will not be done",
    },
];

#[component]
pub fn SelectStatus() -> impl IntoElement {
    let status = signal(Some(SharedString::from("progress")));
    view().w_80().child(
        select()
            .w_full()
            .items(Vec::from(
                STATUSES.map(|s| SelectItem::new(s.value, s.title)),
            ))
            .value(move || status.get())
            .on_change(move |value: &Option<SharedString>| {
                status.set(value.clone());
            })
            .accessibility_label("Status")
            .render_item(|entry: &SelectEntry| {
                let s = &STATUSES[entry.index as usize];
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(badge().variant(s.variant).child(s.title))
                    .child(
                        text(s.note)
                            .min_w_0()
                            .flex_1()
                            .truncate()
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
            }),
    )
}`,
  },
};
