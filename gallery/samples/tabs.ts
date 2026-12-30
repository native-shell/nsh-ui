// Generated from `../pages/tabs.tsx` and `tests/samples/tabs.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-ui";

export function TabsOverview() {
  return (
    <Tabs defaultValue="account" class="w-full sm:max-w-[400px] gap-3">
      <TabsList accessibilityLabel="Settings">
        <TabsTrigger value="account">
          <Text>Account</Text>
        </TabsTrigger>
        <TabsTrigger value="password">
          <Text>Password</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Card>
          <CardHeader>
            <CardTitle>
              <Text>Account</Text>
            </CardTitle>
            <CardDescription>
              <Text>
                Make changes to your account here. Click save when you're done.
              </Text>
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-4">
            <View class="gap-2">
              <Label>
                <Text>Name</Text>
              </Label>
              <Input defaultValue="Pedro Duarte" accessibilityLabel="Name" />
            </View>
            <View class="gap-2">
              <Label>
                <Text>Username</Text>
              </Label>
              <Input defaultValue="@peduarte" accessibilityLabel="Username" />
            </View>
          </CardContent>
          <CardFooter>
            <Button>
              <Text>Save changes</Text>
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>
      <TabsContent value="password">
        <Card>
          <CardHeader>
            <CardTitle>
              <Text>Password</Text>
            </CardTitle>
            <CardDescription>
              <Text>
                Change your password here. After saving, you'll be logged out.
              </Text>
            </CardDescription>
          </CardHeader>
          <CardContent class="gap-4">
            <View class="gap-2">
              <Label>
                <Text>Current password</Text>
              </Label>
              <Input masked accessibilityLabel="Current password" />
            </View>
            <View class="gap-2">
              <Label>
                <Text>New password</Text>
              </Label>
              <Input masked accessibilityLabel="New password" />
            </View>
          </CardContent>
          <CardFooter>
            <Button>
              <Text>Save password</Text>
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    button, card, card_content, card_description, card_footer, card_header,
    card_title, input, label, tabs, tabs_content, tabs_list, tabs_trigger,
};

#[component]
pub fn TabsOverview() -> impl IntoElement {
    tabs()
        .default_value("account")
        .w_full()
        .max_w(px(400.0))
        .gap_3()
        .child(
            tabs_list()
                .accessibility_label("Settings")
                .child(tabs_trigger().value("account").child("Account"))
                .child(tabs_trigger().value("password").child("Password")),
        )
        .child(
            tabs_content().value("account").child(
                card()
                    .child(
                        card_header()
                            .child(card_title().child("Account"))
                            .child(card_description().child(
                                "Make changes to your account here. \\
                                 Click save when you're done.",
                            )),
                    )
                    .child(
                        card_content()
                            .gap_4()
                            .child(
                                view()
                                    .gap_2()
                                    .child(label().child("Name"))
                                    .child(
                                        input()
                                            .default_value("Pedro Duarte")
                                            .accessibility_label("Name"),
                                    ),
                            )
                            .child(
                                view()
                                    .gap_2()
                                    .child(label().child("Username"))
                                    .child(
                                        input()
                                            .default_value("@peduarte")
                                            .accessibility_label("Username"),
                                    ),
                            ),
                    )
                    .child(card_footer().child(button().child("Save changes"))),
            ),
        )
        .child(
            tabs_content().value("password").child(
                card()
                    .child(
                        card_header()
                            .child(card_title().child("Password"))
                            .child(card_description().child(
                                "Change your password here. \\
                                 After saving, you'll be logged out.",
                            )),
                    )
                    .child(
                        card_content()
                            .gap_4()
                            .child(
                                view()
                                    .gap_2()
                                    .child(label().child("Current password"))
                                    .child(
                                        input()
                                            .masked(true)
                                            .accessibility_label(
                                                "Current password",
                                            ),
                                    ),
                            )
                            .child(
                                view()
                                    .gap_2()
                                    .child(label().child("New password"))
                                    .child(
                                        input()
                                            .masked(true)
                                            .accessibility_label(
                                                "New password",
                                            ),
                                    ),
                            ),
                    )
                    .child(
                        card_footer().child(button().child("Save password")),
                    ),
            ),
        )
}`,
  },

  variants: {
    tsx: `import { Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger, type TabsVariant } from "nsh-ui";

const variants: TabsVariant[] = ["default", "line", "outline"];

const ranges = ["Day", "Week", "Month", "Year"];

export function TabsVariants() {
  return (
    <View class="items-center gap-6">
      {variants.map((variant) => (
        <Tabs defaultValue="week">
          <TabsList variant={variant} accessibilityLabel={\`Range, \${variant}\`}>
            {ranges.map((r) => (
              <TabsTrigger value={r.toLowerCase()}>
                <Text>{r}</Text>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{TabsVariant, tabs, tabs_list, tabs_trigger};

const VARIANTS: [(TabsVariant, &str); 3] = [
    (TabsVariant::Default, "default"),
    (TabsVariant::Line, "line"),
    (TabsVariant::Outline, "outline"),
];

const RANGES: [&str; 4] = ["Day", "Week", "Month", "Year"];

#[component]
pub fn TabsVariants() -> impl IntoElement {
    view()
        .items_center()
        .gap_6()
        .children(VARIANTS.map(|(variant, name)| {
            tabs().default_value("week").child(
                tabs_list()
                    .variant(variant)
                    .accessibility_label(format!("Range, {name}"))
                    .children(RANGES.map(|range| {
                        tabs_trigger().value(range.to_lowercase()).child(range)
                    })),
            )
        }))
}`,
  },

  fillingRow: {
    tsx: `import { Text } from "nsh";
import { Tabs, TabsList, TabsTrigger, ThemeScope } from "nsh-ui";

export function TabsFillingRow() {
  return (
    <ThemeScope tokens={{ "tabs-list-fill": 1 }}>
      <Tabs defaultValue="following">
        <TabsList accessibilityLabel="Feed, filled">
          <TabsTrigger value="following">
            <Text>Following</Text>
          </TabsTrigger>
          <TabsTrigger value="mine">
            <Text>Mine</Text>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ScopeTokens, tabs, tabs_list, tabs_trigger, theme_scope};

#[component]
pub fn TabsFillingRow() -> impl IntoElement {
    theme_scope()
        .tokens(ScopeTokens::new().set("tabs-list-fill", 1))
        .child(
            tabs().default_value("following").child(
                tabs_list()
                    .accessibility_label("Feed, filled")
                    .child(tabs_trigger().value("following").child("Following"))
                    .child(tabs_trigger().value("mine").child("Mine")),
            ),
        )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, type Size, Tabs, TabsList, TabsTrigger } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const ranges = ["Day", "Week", "Month", "Year"];

export function TabsSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <Tabs defaultValue="week">
            <TabsList size={size} accessibilityLabel={\`Range, \${size}\`}>
              {ranges.map((r) => (
                <TabsTrigger value={r.toLowerCase()}>
                  <Text>{r}</Text>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button size={size} variant="outline">
            <Text>Export</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, Size, button, tabs, tabs_list, tabs_trigger};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

const RANGES: [&str; 4] = ["Day", "Week", "Month", "Year"];

#[component]
pub fn TabsSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, name)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(
                tabs().default_value("week").child(
                    tabs_list()
                        .size(size)
                        .accessibility_label(format!("Range, {name}"))
                        .children(RANGES.map(|range| {
                            tabs_trigger()
                                .value(range.to_lowercase())
                                .child(range)
                        })),
                ),
            )
            .child(
                button()
                    .size(size)
                    .variant(ButtonVariant::Outline)
                    .child("Export"),
            )
    }))
}`,
  },

  metric: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

export function TabsMetric() {
  const queue = signal("pending");
  const queues = [
    { value: "pending", label: "Pending", count: "128" },
    { value: "today", label: "Resolved today", count: "56" },
    { value: "overdue", label: "Overdue", count: "3" },
  ];
  return (
    <View class="w-full sm:max-w-[560px] gap-3 self-center">
      <Tabs value={queue()} onChange={(e) => queue.set(e.value)}>
        <TabsList variant="metric" accessibilityLabel="Queues">
          {queues.map((q) => (
            <TabsTrigger value={q.value} count={q.count}>
              <Text>{q.label}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Text class="text-sm text-muted-foreground">
        Showing: {queues.find((q) => q.value === queue())?.label}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{TabsVariant, tabs, tabs_list, tabs_trigger};

const QUEUES: [(&str, &str, &str); 3] = [
    ("pending", "Pending", "128"),
    ("today", "Resolved today", "56"),
    ("overdue", "Overdue", "3"),
];

#[component]
pub fn TabsMetric() -> impl IntoElement {
    let queue = signal(SharedString::from("pending"));
    let shown = move || {
        let queue = queue.get();
        QUEUES.iter().find(|q| queue == q.0).map_or("", |q| q.1)
    };
    view()
        .w_full()
        .max_w(px(560.0))
        .gap_3()
        .self_center()
        .child(
            tabs()
                .value(move || Some(queue.get()))
                .on_change(move |value: &SharedString| queue.set(value.clone()))
                .child(
                    tabs_list()
                        .variant(TabsVariant::Metric)
                        .accessibility_label("Queues")
                        .children(QUEUES.map(|(value, label, count)| {
                            tabs_trigger()
                                .value(value)
                                .count(count)
                                .child(label)
                        })),
                ),
        )
        .child(
            text(move || format!("Showing: {}", shown()))
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },

  countSegmentedList: {
    tsx: `import { Text } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

export function TabsCountSegmentedList() {
  return (
    <Tabs defaultValue="all">
      <TabsList accessibilityLabel="Tickets">
        <TabsTrigger value="all" count="128">
          <Text>All</Text>
        </TabsTrigger>
        <TabsTrigger value="review" count="12">
          <Text>In review</Text>
        </TabsTrigger>
        <TabsTrigger value="approved" count="98">
          <Text>Approved</Text>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{tabs, tabs_list, tabs_trigger};

#[component]
pub fn TabsCountSegmentedList() -> impl IntoElement {
    tabs().default_value("all").child(
        tabs_list()
            .accessibility_label("Tickets")
            .child(tabs_trigger().value("all").count("128").child("All"))
            .child(
                tabs_trigger()
                    .value("review")
                    .count("12")
                    .child("In review"),
            )
            .child(
                tabs_trigger()
                    .value("approved")
                    .count("98")
                    .child("Approved"),
            ),
    )
}`,
  },

  projectTabs: {
    tsx: `import { Text, View } from "nsh";
import { Badge, Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

export function TabsProjectTabs() {
  return (
    <Tabs defaultValue="overview" class="w-full gap-4">
      <TabsList variant="line" overflow="scroll" accessibilityLabel="Project">
        <TabsTrigger value="overview" icon="layout-dashboard">
          <Text>Overview</Text>
        </TabsTrigger>
        <TabsTrigger value="activity" icon="activity">
          <Text>Activity</Text>
        </TabsTrigger>
        <TabsTrigger value="settings" icon="settings">
          <Text>Settings</Text>
        </TabsTrigger>
        <TabsTrigger value="billing" disabled>
          <Text>Billing</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <View class="gap-1">
          <Text class="text-2xl font-semibold tabular-nums text-foreground">
            99.98%
          </Text>
          <Text class="text-sm text-muted-foreground">
            Uptime over the last 30 days.
          </Text>
        </View>
      </TabsContent>
      <TabsContent value="activity">
        <View class="flex-row items-center gap-2">
          <Badge variant="secondary">
            <Text>Ready</Text>
          </Badge>
          <Text class="text-sm text-muted-foreground">
            Olivia deployed main 2 minutes ago.
          </Text>
        </View>
      </TabsContent>
      <TabsContent value="settings">
        <Text class="text-sm text-muted-foreground">
          Domains, environment variables and build settings.
        </Text>
      </TabsContent>
    </Tabs>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, IconName, TabsListOverflow, TabsVariant, badge, tabs,
    tabs_content, tabs_list, tabs_trigger,
};

#[component]
pub fn TabsProjectTabs() -> impl IntoElement {
    tabs()
        .default_value("overview")
        .w_full()
        .gap_4()
        .child(
            tabs_list()
                .variant(TabsVariant::Line)
                .overflow(TabsListOverflow::Scroll)
                .accessibility_label("Project")
                .child(
                    tabs_trigger()
                        .value("overview")
                        .icon(IconName::LayoutDashboard)
                        .child("Overview"),
                )
                .child(
                    tabs_trigger()
                        .value("activity")
                        .icon(IconName::Activity)
                        .child("Activity"),
                )
                .child(
                    tabs_trigger()
                        .value("settings")
                        .icon(IconName::Settings)
                        .child("Settings"),
                )
                .child(
                    tabs_trigger()
                        .value("billing")
                        .disabled(true)
                        .child("Billing"),
                ),
        )
        .child(
            tabs_content().value("overview").child(
                view()
                    .gap_1()
                    .child(
                        text("99.98%")
                            .text_2xl()
                            .font_weight(FontWeight::SEMIBOLD)
                            .tabular_nums()
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text("Uptime over the last 30 days.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            ),
        )
        .child(
            tabs_content().value("activity").child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(
                        badge().variant(BadgeVariant::Secondary).child("Ready"),
                    )
                    .child(
                        text("Olivia deployed main 2 minutes ago.")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    ),
            ),
        )
        .child(
            tabs_content().value("settings").child(
                text("Domains, environment variables and build settings.")
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            ),
        )
}`,
  },

  files: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Tabs,
  TabsClose,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "nsh-ui";

const files = ["Report.pdf", "Notes.md", "Budget.xlsx", "Roadmap.key"];

export function TabsFiles() {
  const open = signal(files);
  const tab = signal<string | null>(files[0]);
  const close = (name: string) => {
    const list = open();
    const at = list.indexOf(name);
    const rest = list.filter((f) => f !== name);
    open.set(rest);
    if (tab() === name) tab.set(rest[Math.min(at, rest.length - 1)] ?? null);
  };
  return (
    <View class="gap-4">
      <Tabs value={tab()} onChange={(e) => tab.set(e.value)} class="w-full">
        <TabsList
          variant="enclosed"
          overflow="scroll"
          accessibilityLabel="Open files"
          class="w-full"
        >
          {open().map((name) => (
            <TabsTrigger value={name} onClose={() => close(name)}>
              <Text>{name}</Text>
              <TabsClose accessibilityLabel={\`Close \${name}\`} />
            </TabsTrigger>
          ))}
        </TabsList>
        {open().map((name) => (
          <TabsContent value={name} class="border border-t-0 border-border p-4">
            <Text class="text-sm text-muted-foreground">{\`The contents of \${name}.\`}</Text>
          </TabsContent>
        ))}
      </Tabs>
      <View class="flex-row justify-end">
        <Button
          variant="outline"
          size="sm"
          disabled={open().length === files.length}
          onPress={() => {
            open.set(files);
            tab.set(files[0]);
          }}
        >
          <Text>Reopen all</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, TabsListOverflow, TabsVariant, button, tabs,
    tabs_close, tabs_content, tabs_list, tabs_trigger,
};

const FILES: [&str; 4] =
    ["Report.pdf", "Notes.md", "Budget.xlsx", "Roadmap.key"];

#[component]
pub fn TabsFiles() -> impl IntoElement {
    let open = signal(FILES.map(SharedString::from).to_vec());
    let tab = signal(Some(SharedString::from(FILES[0])));
    let close = move |name: &SharedString| {
        let mut rest = open.get();
        let Some(at) = rest.iter().position(|file| file == name) else {
            return;
        };
        rest.remove(at);
        if tab.get().as_ref() == Some(name) {
            tab.set(rest.get(at).or(rest.last()).cloned());
        }
        open.set(rest);
    };
    view()
        .gap_4()
        .child(
            tabs()
                .value(tab)
                .on_change(move |value: &SharedString| {
                    tab.set(Some(value.clone()))
                })
                .w_full()
                .child(
                    tabs_list()
                        .variant(TabsVariant::Enclosed)
                        .overflow(TabsListOverflow::Scroll)
                        .accessibility_label("Open files")
                        .w_full()
                        .child(each(
                            open,
                            SharedString::clone,
                            move |name, _| {
                                let name = name.get();
                                tabs_trigger()
                                    .value(name.clone())
                                    .child(name.clone())
                                    .child(tabs_close().accessibility_label(
                                        format!("Close {name}"),
                                    ))
                                    .on_close(move || close(&name))
                            },
                        )),
                )
                .child(each(open, SharedString::clone, |name, _| {
                    let name = name.get();
                    tabs_content()
                        .value(name.clone())
                        .border_1()
                        .border_t(px(0.0))
                        .border_color(move || theme().border)
                        .p_4()
                        .child(
                            text(format!("The contents of {name}."))
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        )
                })),
        )
        .child(
            view().flex_row().justify_end().child(
                button()
                    .variant(ButtonVariant::Outline)
                    .size(Size::Sm)
                    .disabled(move || open.with(Vec::len) == FILES.len())
                    .on_press(move |_: &_| {
                        open.set(FILES.map(SharedString::from).to_vec());
                        tab.set(Some(FILES[0].into()));
                    })
                    .child("Reopen all"),
            ),
        )
}`,
  },

  filter: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

const statuses = ["All", "Open", "Closed"];

const issues = [
  { title: "Crash on launch", open: true },
  { title: "Typo in settings", open: false },
  { title: "Slow search", open: true },
];

export function TabsFilter() {
  const status = signal("all");
  const shown = () =>
    issues.filter(
      (i) => status() === "all" || i.open === (status() === "open"),
    );
  return (
    <View class="gap-4">
      <Tabs
        value={status()}
        onChange={(e) => status.set(e.value)}
        class="gap-3"
      >
        <TabsList role="radiogroup" accessibilityLabel="Status">
          {statuses.map((s) => (
            <TabsTrigger value={s.toLowerCase()}>
              <Text>{s}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <View class="gap-1">
        {shown().map((i) => (
          <Text class="text-sm text-foreground">{i.title}</Text>
        ))}
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{tabs, tabs_list, tabs_trigger};

const STATUSES: [&str; 3] = ["All", "Open", "Closed"];

const ISSUES: [(&str, bool); 3] = [
    ("Crash on launch", true),
    ("Typo in settings", false),
    ("Slow search", true),
];

#[component]
pub fn TabsFilter() -> impl IntoElement {
    let status = signal(SharedString::from("all"));
    let shown = move || {
        let status = status.get();
        ISSUES
            .into_iter()
            .filter(|(_, open)| status == "all" || *open == (status == "open"))
            .map(|(title, _)| title)
            .collect::<Vec<_>>()
    };
    view()
        .gap_4()
        .child(
            tabs()
                .value(move || Some(status.get()))
                .on_change(move |value: &SharedString| {
                    status.set(value.clone())
                })
                .gap_3()
                .child(
                    tabs_list()
                        .role(AccessibilityRole::Radiogroup)
                        .accessibility_label("Status")
                        .children(STATUSES.map(|status| {
                            tabs_trigger()
                                .value(status.to_lowercase())
                                .child(status)
                        })),
                ),
        )
        .child(view().gap_1().child(each(
            shown,
            |title| *title,
            |title, _| {
                text(title.get())
                    .text_sm()
                    .text_color(move || theme().foreground)
            },
        )))
}`,
  },

  scrolling: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger } from "nsh-ui";

const sections = [
  "Overview",
  "Analytics",
  "Reports",
  "Notifications",
  "Settings",
  "Billing",
  "Members",
  "Integrations",
];

export function TabsScrolling() {
  const tab = signal("overview");
  return (
    <View class="gap-4">
      <View class="w-full max-w-md">
        <Tabs value={tab()} onChange={(e) => tab.set(e.value)}>
          <TabsList
            overflow="scroll"
            variant="outline"
            accessibilityLabel="Sections, scrolling"
          >
            {sections.map((s) => (
              <TabsTrigger value={s.toLowerCase()}>{s}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </View>
      <Text class="text-sm text-muted-foreground">{\`Selected: \${tab()}\`}</Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{TabsListOverflow, TabsVariant, tabs, tabs_list, tabs_trigger};

const SECTIONS: [&str; 8] = [
    "Overview",
    "Analytics",
    "Reports",
    "Notifications",
    "Settings",
    "Billing",
    "Members",
    "Integrations",
];

#[component]
pub fn TabsScrolling() -> impl IntoElement {
    let tab = signal(SharedString::from("overview"));
    view()
        .gap_4()
        .child(
            view().w_full().max_w(px(448.0)).child(
                tabs()
                    .value(move || Some(tab.get()))
                    .on_change(move |value: &SharedString| {
                        tab.set(value.clone())
                    })
                    .child(
                        tabs_list()
                            .overflow(TabsListOverflow::Scroll)
                            .variant(TabsVariant::Outline)
                            .accessibility_label("Sections, scrolling")
                            .children(SECTIONS.map(|section| {
                                tabs_trigger()
                                    .value(section.to_lowercase())
                                    .child(section)
                            })),
                    ),
            ),
        )
        .child(
            text(move || format!("Selected: {}", tab.get()))
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },

  overflow: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tabs, TabsList, TabsTrigger, type TabsVariant } from "nsh-ui";

const sections = [
  "Overview",
  "Analytics",
  "Reports",
  "Notifications",
  "Settings",
  "Billing",
  "Members",
  "Integrations",
];

export function TabsOverflow() {
  const tab = signal("overview");
  return (
    <View class="gap-4">
      <View class="w-full max-w-md gap-4">
        {(["line", "outline"] as TabsVariant[]).map((variant) => (
          <Tabs value={tab()} onChange={(e) => tab.set(e.value)}>
            <TabsList
              overflow="menu"
              variant={variant}
              accessibilityLabel={\`Sections, \${variant}\`}
            >
              {sections.map((s) => (
                <TabsTrigger value={s.toLowerCase()} textValue={s}>
                  {s}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ))}
      </View>
      <Text class="text-sm text-muted-foreground">{\`Selected: \${tab()}\`}</Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{TabsListOverflow, TabsVariant, tabs, tabs_list, tabs_trigger};

const VARIANTS: [(TabsVariant, &str); 2] = [
    (TabsVariant::Line, "line"),
    (TabsVariant::Outline, "outline"),
];

const SECTIONS: [&str; 8] = [
    "Overview",
    "Analytics",
    "Reports",
    "Notifications",
    "Settings",
    "Billing",
    "Members",
    "Integrations",
];

#[component]
pub fn TabsOverflow() -> impl IntoElement {
    let tab = signal(SharedString::from("overview"));
    view()
        .gap_4()
        .child(
            view()
                .w_full()
                .max_w(px(448.0))
                .gap_4()
                .children(VARIANTS.map(|(variant, name)| {
                    tabs()
                        .value(move || Some(tab.get()))
                        .on_change(move |value: &SharedString| {
                            tab.set(value.clone())
                        })
                        .child(
                            tabs_list()
                                .overflow(TabsListOverflow::Menu)
                                .variant(variant)
                                .accessibility_label(format!(
                                    "Sections, {name}"
                                ))
                                .children(SECTIONS.map(|section| {
                                    tabs_trigger()
                                        .value(section.to_lowercase())
                                        .text_value(section)
                                        .child(section)
                                })),
                        )
                })),
        )
        .child(
            text(move || format!("Selected: {}", tab.get()))
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },

  settings: {
    tsx: `import { signal, Text, View } from "nsh";
import { Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

function Setting(props: { label: string; on?: boolean }) {
  const on = signal(props.on ?? false);
  return (
    <View class="h-8 justify-center">
      <Switch checked={on()} onChange={(e) => on.set(e.checked)}>
        <Text>{props.label}</Text>
      </Switch>
    </View>
  );
}

export function TabsSettings() {
  return (
    <Tabs defaultValue="general" orientation="vertical" class="gap-6">
      <TabsList variant="line" accessibilityLabel="Settings sections">
        <TabsTrigger value="general">
          <Text>General</Text>
        </TabsTrigger>
        <TabsTrigger value="notifications">
          <Text>Notifications</Text>
        </TabsTrigger>
        <TabsTrigger value="security">
          <Text>Security</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="general" class="flex-1">
        <Setting label="Compact sidebar" />
      </TabsContent>
      <TabsContent value="notifications" class="flex-1">
        <Setting label="Email me about mentions" on />
      </TabsContent>
      <TabsContent value="security" class="flex-1">
        <Setting label="Two-factor authentication" on />
      </TabsContent>
    </Tabs>
  );
}`,
    rust: `use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{
    TabsVariant, switch, tabs, tabs_content, tabs_list, tabs_trigger,
};

fn setting(label: &'static str, on: bool) -> impl IntoElement {
    let on = signal(on);
    view().h_8().justify_center().child(
        switch()
            .checked(on)
            .on_change(move |checked: &bool| on.set(*checked))
            .child(label),
    )
}

#[component]
pub fn TabsSettings() -> impl IntoElement {
    tabs()
        .default_value("general")
        .orientation(Axis::Vertical)
        .gap_6()
        .child(
            tabs_list()
                .variant(TabsVariant::Line)
                .accessibility_label("Settings sections")
                .child(tabs_trigger().value("general").child("General"))
                .child(
                    tabs_trigger()
                        .value("notifications")
                        .child("Notifications"),
                )
                .child(tabs_trigger().value("security").child("Security")),
        )
        .child(
            tabs_content()
                .value("general")
                .flex_1()
                .child(setting("Compact sidebar", false)),
        )
        .child(
            tabs_content()
                .value("notifications")
                .flex_1()
                .child(setting("Email me about mentions", true)),
        )
        .child(
            tabs_content()
                .value("security")
                .flex_1()
                .child(setting("Two-factor authentication", true)),
        )
}`,
  },

  wizard: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "nsh-ui";

const steps = [
  {
    value: "details",
    title: "Details",
    body: "Name the project and pick its region.",
  },
  { value: "team", title: "Team", body: "Invite the people who deploy it." },
  {
    value: "deploy",
    title: "Deploy",
    body: "Connect a repository and ship the first build.",
  },
];

export function TabsWizard() {
  const step = signal(0);
  return (
    <View class="gap-4">
      <Tabs
        value={steps[step()].value}
        onChange={(e) => step.set(steps.findIndex((s) => s.value === e.value))}
        class="gap-4"
      >
        <TabsList variant="line" accessibilityLabel="Steps">
          {steps.map((s, i) => (
            <TabsTrigger value={s.value}>
              <Text>{\`\${i + 1}. \${s.title}\`}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
        {steps.map((s) => (
          <TabsContent value={s.value}>
            <Text class="text-sm text-muted-foreground">{s.body}</Text>
          </TabsContent>
        ))}
      </Tabs>
      <View class="flex-row justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={step() === 0}
          onPress={() => step.set(step() - 1)}
        >
          <Text>Back</Text>
        </Button>
        <Button
          size="sm"
          disabled={step() === steps.length - 1}
          onPress={() => step.set(step() + 1)}
        >
          <Text>Next</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, TabsVariant, button, tabs, tabs_content, tabs_list,
    tabs_trigger,
};

struct Step {
    value: &'static str,
    title: &'static str,
    body: &'static str,
}

const STEPS: [Step; 3] = [
    Step {
        value: "details",
        title: "Details",
        body: "Name the project and pick its region.",
    },
    Step {
        value: "team",
        title: "Team",
        body: "Invite the people who deploy it.",
    },
    Step {
        value: "deploy",
        title: "Deploy",
        body: "Connect a repository and ship the first build.",
    },
];

#[component]
pub fn TabsWizard() -> impl IntoElement {
    let step = signal(0);
    view()
        .gap_4()
        .child(
            tabs()
                .value(move || Some(STEPS[step.get()].value.into()))
                .on_change(move |value: &SharedString| {
                    if let Some(at) =
                        STEPS.iter().position(|s| *value == s.value)
                    {
                        step.set(at);
                    }
                })
                .gap_4()
                .child(
                    tabs_list()
                        .variant(TabsVariant::Line)
                        .accessibility_label("Steps")
                        .children(STEPS.iter().enumerate().map(|(i, s)| {
                            tabs_trigger().value(s.value).child(format!(
                                "{}. {}",
                                i + 1,
                                s.title
                            ))
                        })),
                )
                .children(STEPS.iter().map(|s| {
                    tabs_content().value(s.value).child(
                        text(s.body)
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    )
                })),
        )
        .child(
            view()
                .flex_row()
                .justify_end()
                .gap_2()
                .child(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(Size::Sm)
                        .disabled(move || step.get() == 0)
                        .on_press(move |_: &_| step.set(step.get() - 1))
                        .child("Back"),
                )
                .child(
                    button()
                        .size(Size::Sm)
                        .disabled(move || step.get() == STEPS.len() - 1)
                        .on_press(move |_: &_| step.set(step.get() + 1))
                        .child("Next"),
                ),
        )
}`,
  },
};
