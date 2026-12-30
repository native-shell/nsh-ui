// Generated from `../pages/scroll-area.tsx` and `tests/samples/scroll_area.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea, Separator } from "nsh-ui";

const tags = Array.from({ length: 50 }, (_, i) => \`v1.2.0-beta.\${50 - i}\`);

export function ScrollAreaOverview() {
  return (
    <ScrollArea class="h-72 w-full sm:w-48 rounded-md border border-border">
      <View class="p-4">
        <Text class="mb-4 text-sm font-medium leading-none text-foreground">
          Tags
        </Text>
        {tags.map((tag, i) => (
          <View>
            <If when={i > 0}>
              <Separator class="my-2" />
            </If>
            <Text class="text-sm text-foreground">{tag}</Text>
          </View>
        ))}
      </View>
    </ScrollArea>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{LineHeight, prelude::*};
use nsh_ui::{scroll_area, separator};

#[component]
pub fn ScrollAreaOverview() -> impl IntoElement {
    let tags = (1..=50).rev().map(|n| format!("v1.2.0-beta.{n}"));
    scroll_area()
        .h_72()
        .w_48()
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(
            view()
                .p_4()
                .child(
                    text("Tags")
                        .mb_4()
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .line_height(LineHeight::Multiple(1.0))
                        .text_color(move || theme().foreground),
                )
                .children(tags.enumerate().map(|(i, tag)| {
                    view().child((i > 0).then(|| separator().my_2())).child(
                        text(tag)
                            .text_sm()
                            .text_color(move || theme().foreground),
                    )
                })),
        )
}`,
  },

  horizontal: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea } from "nsh-ui";

const works = [
  { title: "Ornella Binni", place: "Lake Como", tint: "bg-chart-1" },
  { title: "Tom Byrom", place: "Snowdonia", tint: "bg-chart-2" },
  { title: "Vladimir Malyav", place: "Lofoten", tint: "bg-chart-3" },
  { title: "Ana Pérez", place: "Atacama", tint: "bg-chart-4" },
  { title: "Kenji Mori", place: "Hokkaido", tint: "bg-chart-5" },
  { title: "Lea Novak", place: "Dolomites", tint: "bg-chart-1" },
];

export function ScrollAreaHorizontal() {
  return (
    <ScrollArea
      orientation="horizontal"
      class="w-full max-w-[384px] rounded-md border border-border"
    >
      <View class="flex-row gap-4 p-4">
        {works.map((w) => (
          <View class="w-[150px] gap-2">
            <View class={\`h-[200px] rounded-md \${w.tint}\`} />
            <Text class="text-xs text-muted-foreground">
              <Text class="font-semibold text-foreground">{w.title}</Text>
              {\` · \${w.place}\`}
            </Text>
          </View>
        ))}
      </View>
    </ScrollArea>
  );
}`,
    rust: `use nsh_base::{Theme, theme};
use nsh_core::prelude::*;
use nsh_ui::{ScrollAreaOrientation, scroll_area};

struct Work {
    title: &'static str,
    place: &'static str,
    tint: fn(&Theme) -> AdaptiveColor,
}

const WORKS: [Work; 6] = [
    Work {
        title: "Ornella Binni",
        place: "Lake Como",
        tint: |theme| theme.chart_1,
    },
    Work {
        title: "Tom Byrom",
        place: "Snowdonia",
        tint: |theme| theme.chart_2,
    },
    Work {
        title: "Vladimir Malyav",
        place: "Lofoten",
        tint: |theme| theme.chart_3,
    },
    Work {
        title: "Ana Pérez",
        place: "Atacama",
        tint: |theme| theme.chart_4,
    },
    Work {
        title: "Kenji Mori",
        place: "Hokkaido",
        tint: |theme| theme.chart_5,
    },
    Work {
        title: "Lea Novak",
        place: "Dolomites",
        tint: |theme| theme.chart_1,
    },
];

#[component]
pub fn ScrollAreaHorizontal() -> impl IntoElement {
    scroll_area()
        .orientation(ScrollAreaOrientation::Horizontal)
        .w_full()
        .max_w(px(384.0))
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(view().flex_row().gap_4().p_4().children(WORKS.map(|w| {
            view()
                .w(px(150.0))
                .gap_2()
                .child(
                    view()
                        .h(px(200.0))
                        .rounded_md()
                        .bg(move || (w.tint)(&theme())),
                )
                .child(
                    text("")
                        .text_xs()
                        .text_color(move || theme().muted_foreground)
                        .child(
                            text(w.title)
                                .font_weight(FontWeight::SEMIBOLD)
                                .text_color(move || theme().foreground),
                        )
                        .child(format!(" · {}", w.place)),
                )
        })))
}`,
  },

  both: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea } from "nsh-ui";

const columns = [
  "Symbol",
  "Name",
  "Sector",
  "Region",
  "Currency",
  "Exchange",
  "Lot",
  "Listed",
];

const rows = Array.from({ length: 30 }, (_, i) => [
  \`SYM\${String(i + 1).padStart(2, "0")}\`,
  \`Company \${i + 1}\`,
  ["Energy", "Health", "Software", "Retail", "Banking"][i % 5],
  ["Europe", "Americas", "Asia"][i % 3],
  ["EUR", "USD", "JPY"][i % 3],
  ["XAMS", "XNYS", "XTKS"][i % 3],
  String(((i % 4) + 1) * 100),
  \`20\${10 + (i % 15)}\`,
]);

export function ScrollAreaBoth() {
  return (
    <ScrollArea
      orientation="both"
      mode="always"
      class="h-64 w-full max-w-[384px] rounded-md border border-border"
    >
      <View class="w-[800px]">
        <View class="flex-row border-b border-border bg-muted/50">
          {columns.map((c) => (
            <Text class="w-[100px] px-3 py-2 text-xs font-medium text-muted-foreground">
              {c}
            </Text>
          ))}
        </View>
        {rows.map((r) => (
          <View class="flex-row border-b border-border">
            {r.map((cell) => (
              <Text class="w-[100px] px-3 py-2 text-sm text-foreground">
                {cell}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </ScrollArea>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ScrollAreaOrientation, ScrollbarMode, scroll_area};

const COLUMNS: [&str; 8] = [
    "Symbol", "Name", "Sector", "Region", "Currency", "Exchange", "Lot",
    "Listed",
];

const SECTORS: [&str; 5] =
    ["Energy", "Health", "Software", "Retail", "Banking"];

const MARKETS: [(&str, &str, &str); 3] = [
    ("Europe", "EUR", "XAMS"),
    ("Americas", "USD", "XNYS"),
    ("Asia", "JPY", "XTKS"),
];

fn row(i: usize) -> [String; 8] {
    let (region, currency, exchange) = MARKETS[i % 3];
    [
        format!("SYM{:02}", i + 1),
        format!("Company {}", i + 1),
        SECTORS[i % 5].into(),
        region.into(),
        currency.into(),
        exchange.into(),
        ((i % 4 + 1) * 100).to_string(),
        format!("20{}", 10 + i % 15),
    ]
}

#[component]
pub fn ScrollAreaBoth() -> impl IntoElement {
    scroll_area()
        .orientation(ScrollAreaOrientation::Both)
        .mode(ScrollbarMode::Always)
        .h_64()
        .w_full()
        .max_w(px(384.0))
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(
            view()
                .w(px(800.0))
                .child(
                    view()
                        .flex_row()
                        .border_b_1()
                        .border_color(move || theme().border)
                        .bg(move || theme().muted.opacity(0.5))
                        .children(COLUMNS.map(|column| {
                            text(column)
                                .w(px(100.0))
                                .px_3()
                                .py_2()
                                .text_xs()
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(move || theme().muted_foreground)
                        })),
                )
                .children((0..30).map(|i| {
                    view()
                        .flex_row()
                        .border_b_1()
                        .border_color(move || theme().border)
                        .children(row(i).map(|cell| {
                            text(cell)
                                .w(px(100.0))
                                .px_3()
                                .py_2()
                                .text_sm()
                                .text_color(move || theme().foreground)
                        }))
                })),
        )
}`,
  },

  scrolling: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea } from "nsh-ui";

const notes = Array.from(
  { length: 12 },
  (_, i) =>
    \`Release \${12 - i}: faster start, smaller downloads, and fixes for scrolling inside dialogs.\`,
);

function Notes(props: { mode: "hover" | "scrolling" | "always" }) {
  return (
    <ScrollArea
      mode={props.mode}
      class="h-40 w-full max-w-[220px] rounded-md border border-border"
    >
      <View class="gap-3 p-4">
        {notes.map((n) => (
          <Text class="text-sm text-foreground">{n}</Text>
        ))}
      </View>
    </ScrollArea>
  );
}

export function ScrollAreaScrolling() {
  return <Notes mode="scrolling" />;
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ScrollbarMode, scroll_area};

#[component]
pub fn ScrollAreaScrolling() -> impl IntoElement {
    scroll_area()
        .mode(ScrollbarMode::Scrolling)
        .h_40()
        .w_full()
        .max_w(px(220.0))
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(view().gap_3().p_4().children((1..=12).rev().map(|n| {
            text(format!(
                "Release {n}: faster start, smaller downloads, and fixes for \\
                 scrolling inside dialogs."
            ))
            .text_sm()
            .text_color(move || theme().foreground)
        })))
}`,
  },

  hover: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea } from "nsh-ui";

const notes = Array.from(
  { length: 12 },
  (_, i) =>
    \`Release \${12 - i}: faster start, smaller downloads, and fixes for scrolling inside dialogs.\`,
);

function Notes(props: { mode: "hover" | "scrolling" | "always" }) {
  return (
    <ScrollArea
      mode={props.mode}
      class="h-40 w-full max-w-[220px] rounded-md border border-border"
    >
      <View class="gap-3 p-4">
        {notes.map((n) => (
          <Text class="text-sm text-foreground">{n}</Text>
        ))}
      </View>
    </ScrollArea>
  );
}

export function ScrollAreaHover() {
  return <Notes mode="hover" />;
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ScrollbarMode, scroll_area};

#[component]
pub fn ScrollAreaHover() -> impl IntoElement {
    scroll_area()
        .mode(ScrollbarMode::Hover)
        .h_40()
        .w_full()
        .max_w(px(220.0))
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(view().gap_3().p_4().children((1..=12).rev().map(|n| {
            text(format!(
                "Release {n}: faster start, smaller downloads, and fixes for \\
                 scrolling inside dialogs."
            ))
            .text_sm()
            .text_color(move || theme().foreground)
        })))
}`,
  },

  always: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea } from "nsh-ui";

const notes = Array.from(
  { length: 12 },
  (_, i) =>
    \`Release \${12 - i}: faster start, smaller downloads, and fixes for scrolling inside dialogs.\`,
);

function Notes(props: { mode: "hover" | "scrolling" | "always" }) {
  return (
    <ScrollArea
      mode={props.mode}
      class="h-40 w-full max-w-[220px] rounded-md border border-border"
    >
      <View class="gap-3 p-4">
        {notes.map((n) => (
          <Text class="text-sm text-foreground">{n}</Text>
        ))}
      </View>
    </ScrollArea>
  );
}

export function ScrollAreaAlways() {
  return <Notes mode="always" />;
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ScrollbarMode, scroll_area};

#[component]
pub fn ScrollAreaAlways() -> impl IntoElement {
    scroll_area()
        .mode(ScrollbarMode::Always)
        .h_40()
        .w_full()
        .max_w(px(220.0))
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(view().gap_3().p_4().children((1..=12).rev().map(|n| {
            text(format!(
                "Release {n}: faster start, smaller downloads, and fixes for \\
                 scrolling inside dialogs."
            ))
            .text_sm()
            .text_color(move || theme().foreground)
        })))
}`,
  },

  ownLook: {
    tsx: `import { Text, View } from "nsh";
import { ScrollArea } from "nsh-ui";

const notes = Array.from(
  { length: 12 },
  (_, i) =>
    \`Release \${12 - i}: faster start, smaller downloads, and fixes for scrolling inside dialogs.\`,
);

export function ScrollAreaOwnLook() {
  return (
    <ScrollArea
      mode="always"
      scrollbarClass="w-3 bg-muted"
      thumbClass="bg-primary/50 hover:bg-primary/70 active:bg-primary"
      class="h-48 w-full max-w-[320px] rounded-md border border-border"
    >
      {/* Room at the end for the filled bar (w-3) and more: a line can be drawn a little wider than it was measured. */}
      <View class="gap-3 p-4 pe-10">
        {notes.map((n) => (
          <Text class="text-sm text-foreground">{n}</Text>
        ))}
      </View>
    </ScrollArea>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ScrollbarMode, scroll_area};

#[component]
pub fn ScrollAreaOwnLook() -> impl IntoElement {
    scroll_area()
        .mode(ScrollbarMode::Always)
        // The bar's own look is made of classes, which only classes change.
        .scrollbar_class(Some("w-3 bg-muted".into()))
        .thumb_class(Some(
            "bg-primary/50 hover:bg-primary/70 active:bg-primary".into(),
        ))
        .h_48()
        .w_full()
        .max_w(px(320.0))
        .rounded_md()
        .border_1()
        .border_color(move || theme().border)
        .child(
            // Room at the end for the filled bar (\`w_3\`) and more: a line can
            // be drawn a little wider than it was measured.
            view()
                .gap_3()
                .p_4()
                .pe_10()
                .children((1..=12).rev().map(|n| {
                    text(format!(
                    "Release {n}: faster start, smaller downloads, and fixes \\
                     for scrolling inside dialogs."
                ))
                .text_sm()
                .text_color(move || theme().foreground)
                })),
        )
}`,
  },
};
