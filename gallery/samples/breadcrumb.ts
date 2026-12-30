// Generated from `../pages/breadcrumb.tsx` and `tests/samples/breadcrumb.rs` by `website/scripts/samples.ts`.

export default {
  slash: {
    tsx: `import { Text } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "nsh-ui";

export function BreadcrumbSlash() {
  return (
    <Breadcrumb accessibilityLabel="Docs, with slashes">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">
            <Text>Home</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Text>/</Text>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs">
            <Text>Docs</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Text>/</Text>
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>
            <Text>Themes</Text>
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    breadcrumb, breadcrumb_item, breadcrumb_link, breadcrumb_list,
    breadcrumb_page, breadcrumb_separator,
};

#[component]
pub fn BreadcrumbSlash() -> impl IntoElement {
    breadcrumb()
        .accessibility_label("Docs, with slashes")
        .child(
            breadcrumb_list()
                .child(
                    breadcrumb_item()
                        .child(breadcrumb_link().href("/").child("Home")),
                )
                .child(breadcrumb_separator().child("/"))
                .child(
                    breadcrumb_item()
                        .child(breadcrumb_link().href("/docs").child("Docs")),
                )
                .child(breadcrumb_separator().child("/"))
                .child(
                    breadcrumb_item().child(breadcrumb_page().child("Themes")),
                ),
        )
}`,
  },

  icon: {
    tsx: `import { Text } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Icon,
} from "nsh-ui";

export function BreadcrumbIcon() {
  return (
    <Breadcrumb accessibilityLabel="Dashboard, with an icon">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/" accessibilityLabel="Dashboard">
            <Icon name="layout-dashboard" />
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/team">
            <Icon name="user" />
            <Text>Team</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>
            <Text>Settings</Text>
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, breadcrumb, breadcrumb_item, breadcrumb_link, breadcrumb_list,
    breadcrumb_page, breadcrumb_separator, icon,
};

#[component]
pub fn BreadcrumbIcon() -> impl IntoElement {
    breadcrumb()
        .accessibility_label("Dashboard, with an icon")
        .child(
            breadcrumb_list()
                .child(
                    breadcrumb_item().child(
                        breadcrumb_link()
                            .href("/")
                            .accessibility_label("Dashboard")
                            .child(icon().name(IconName::LayoutDashboard)),
                    ),
                )
                .child(breadcrumb_separator())
                .child(
                    breadcrumb_item().child(
                        breadcrumb_link()
                            .href("/team")
                            .child(icon().name(IconName::User))
                            .child("Team"),
                    ),
                )
                .child(breadcrumb_separator())
                .child(
                    breadcrumb_item()
                        .child(breadcrumb_page().child("Settings")),
                ),
        )
}`,
  },

  longTrail: {
    tsx: `import { Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "nsh-ui";

export function BreadcrumbLongTrail() {
  return (
    <View class="w-full sm:max-w-[300px] self-center">
      <Breadcrumb accessibilityLabel="A long trail">
        <BreadcrumbList>
          {[
            "Organization",
            "Engineering",
            "Platform",
            "Design system",
            "Components",
          ].flatMap((level, i) => [
            <BreadcrumbItem>
              <BreadcrumbLink href={\`/\${i}\`}>
                <Text>{level}</Text>
              </BreadcrumbLink>
            </BreadcrumbItem>,
            <BreadcrumbSeparator />,
          ])}
          <BreadcrumbItem>
            <BreadcrumbPage>
              <Text>Breadcrumb</Text>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    breadcrumb, breadcrumb_item, breadcrumb_link, breadcrumb_list,
    breadcrumb_page, breadcrumb_separator,
};

const LEVELS: [&str; 5] = [
    "Organization",
    "Engineering",
    "Platform",
    "Design system",
    "Components",
];

#[component]
pub fn BreadcrumbLongTrail() -> impl IntoElement {
    view().w_full().max_w(px(300.0)).self_center().child(
        breadcrumb().accessibility_label("A long trail").child(
            breadcrumb_list()
                .children(LEVELS.into_iter().enumerate().flat_map(
                    |(i, level)| {
                        [
                            breadcrumb_item()
                                .child(
                                    breadcrumb_link()
                                        .href(format!("/{i}"))
                                        .child(level),
                                )
                                .into_element(),
                            breadcrumb_separator().into_element(),
                        ]
                    },
                ))
                .child(
                    breadcrumb_item()
                        .child(breadcrumb_page().child("Breadcrumb")),
                ),
        ),
    )
}`,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from "nsh-ui";

const folders = ["Home", "Projects", "Website", "Assets", "Icons"];

const pathOf = (depth: number) =>
  "/" +
  folders
    .slice(1, depth + 1)
    .map((f) => f.toLowerCase())
    .join("/");

export function BreadcrumbOverview() {
  const depth = signal(folders.length - 1);
  return (
    <View class="w-full sm:max-w-[520px] self-center gap-4">
      <Breadcrumb accessibilityLabel="Folders">
        <BreadcrumbList>
          {folders.slice(0, depth() + 1).flatMap((folder, i) =>
            i < depth()
              ? [
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href={pathOf(i)}
                      onOpen={() => depth.set(i)}
                    >
                      <Text>{folder}</Text>
                    </BreadcrumbLink>
                  </BreadcrumbItem>,
                  <BreadcrumbSeparator />,
                ]
              : [
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      <Text>{folder}</Text>
                    </BreadcrumbPage>
                  </BreadcrumbItem>,
                ],
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <View class="gap-1 rounded-lg border border-border px-4 py-3">
        <Text class="text-sm font-medium text-foreground">
          {folders[depth()]}
        </Text>
        <Text class="text-xs text-muted-foreground">{pathOf(depth())}</Text>
      </View>
      <Button
        variant="outline"
        size="sm"
        class="self-start"
        onPress={() => depth.set(folders.length - 1)}
      >
        <Text>Back to Icons</Text>
      </Button>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, breadcrumb, breadcrumb_item, breadcrumb_link,
    breadcrumb_list, breadcrumb_page, breadcrumb_separator, button,
};

const FOLDERS: [&str; 5] = ["Home", "Projects", "Website", "Assets", "Icons"];

const DEEPEST: usize = FOLDERS.len() - 1;

fn path_of(depth: usize) -> String {
    format!("/{}", FOLDERS[1..=depth].join("/").to_lowercase())
}

#[component]
pub fn BreadcrumbOverview() -> impl IntoElement {
    let depth = signal(DEEPEST);
    let trail = move || {
        let current = depth.get();
        let mut trail = Vec::new();
        for (i, folder) in FOLDERS.into_iter().enumerate().take(current) {
            let link = breadcrumb_link()
                .href(path_of(i))
                .on_open(move |_: &_| depth.set(i))
                .child(folder);
            trail.push(breadcrumb_item().child(link).into_element());
            trail.push(breadcrumb_separator().into_element());
        }
        let page = breadcrumb_page().child(FOLDERS[current]);
        trail.push(breadcrumb_item().child(page).into_element());
        trail
    };
    view()
        .w_full()
        .max_w(px(520.0))
        .self_center()
        .gap_4()
        .child(
            breadcrumb()
                .accessibility_label("Folders")
                .child(breadcrumb_list().child(dynamic(trail))),
        )
        .child(
            view()
                .gap_1()
                .rounded_lg()
                .border_1()
                .border_color(move || theme().border)
                .px_4()
                .py_3()
                .child(
                    text(move || FOLDERS[depth.get()])
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || path_of(depth.get()))
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .size(Size::Sm)
                .self_start()
                .on_press(move |_: &_| depth.set(DEEPEST))
                .child("Back to Icons"),
        )
}`,
  },

  collapsed: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-ui";

export function BreadcrumbCollapsed() {
  const opened = signal("");
  return (
    <View class="w-full sm:max-w-[520px] self-center gap-3">
      <Breadcrumb accessibilityLabel="Docs">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" onOpen={({ href }) => opened.set(href)}>
              <Text>Home</Text>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <DropdownMenu
              trigger={
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  accessibilityLabel="Show more levels"
                >
                  <BreadcrumbEllipsis />
                </Button>
              }
            >
              <DropdownMenuItem onSelect={() => opened.set("/docs")}>
                <Text>Documentation</Text>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => opened.set("/docs/themes")}>
                <Text>Themes</Text>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => opened.set("/docs/github")}>
                <Text>GitHub</Text>
              </DropdownMenuItem>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/docs/components"
              onOpen={({ href }) => opened.set(href)}
            >
              <Text>Components</Text>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              <Text>Breadcrumb</Text>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Text class="text-xs text-muted-foreground">
        {opened()
          ? \`Opened \${opened()}\`
          : "Press a link or a level in the menu."}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, breadcrumb, breadcrumb_ellipsis, breadcrumb_item,
    breadcrumb_link, breadcrumb_list, breadcrumb_page, breadcrumb_separator,
    button, dropdown_menu, dropdown_menu_item,
};

const HIDDEN: [(&str, &str); 3] = [
    ("Documentation", "/docs"),
    ("Themes", "/docs/themes"),
    ("GitHub", "/docs/github"),
];

#[component]
pub fn BreadcrumbCollapsed() -> impl IntoElement {
    let opened = signal(None::<SharedString>);
    view()
        .w_full()
        .max_w(px(520.0))
        .self_center()
        .gap_3()
        .child(
            breadcrumb().accessibility_label("Docs").child(
                breadcrumb_list()
                    .child(
                        breadcrumb_item().child(
                            breadcrumb_link()
                                .href("/")
                                .on_open(move |href: &SharedString| {
                                    opened.set(Some(href.clone()));
                                })
                                .child("Home"),
                        ),
                    )
                    .child(breadcrumb_separator())
                    .child(
                        breadcrumb_item().child(
                            dropdown_menu()
                                .trigger(
                                    button()
                                        .variant(ButtonVariant::Ghost)
                                        .size(Size::Xs)
                                        .icon_only(true)
                                        .accessibility_label("Show more levels")
                                        .child(breadcrumb_ellipsis()),
                                )
                                .children(HIDDEN.map(|(title, href)| {
                                    dropdown_menu_item()
                                        .on_select(move || {
                                            opened.set(Some(href.into()));
                                        })
                                        .child(title)
                                })),
                        ),
                    )
                    .child(breadcrumb_separator())
                    .child(
                        breadcrumb_item().child(
                            breadcrumb_link()
                                .href("/docs/components")
                                .on_open(move |href: &SharedString| {
                                    opened.set(Some(href.clone()));
                                })
                                .child("Components"),
                        ),
                    )
                    .child(breadcrumb_separator())
                    .child(
                        breadcrumb_item()
                            .child(breadcrumb_page().child("Breadcrumb")),
                    ),
            ),
        )
        .child(
            text(move || match opened.get() {
                Some(href) => format!("Opened {href}"),
                None => "Press a link or a level in the menu.".to_owned(),
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}`,
  },

  menu: {
    tsx: `import { signal } from "nsh";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
} from "nsh-ui";

export function BreadcrumbMenu() {
  const section = signal("Components");
  return (
    <Breadcrumb accessibilityLabel="Docs, with a menu">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu
            trigger={
              <BreadcrumbLink>
                {section()}
                <Icon name="chevron-down" />
              </BreadcrumbLink>
            }
          >
            {["Components", "Themes", "Guides"].map((name) => (
              <DropdownMenuItem onSelect={() => section.set(name)}>
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Overview</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, breadcrumb, breadcrumb_item, breadcrumb_link, breadcrumb_list,
    breadcrumb_page, breadcrumb_separator, dropdown_menu, dropdown_menu_item,
    icon,
};

#[component]
pub fn BreadcrumbMenu() -> impl IntoElement {
    let section = signal("Components");
    breadcrumb().accessibility_label("Docs, with a menu").child(
        breadcrumb_list()
            .child(
                breadcrumb_item()
                    .child(breadcrumb_link().href("/").child("Home")),
            )
            .child(breadcrumb_separator())
            .child(
                breadcrumb_item().child(
                    dropdown_menu()
                        .trigger(
                            breadcrumb_link()
                                .child(text(move || section.get()))
                                .child(icon().name(IconName::ChevronDown)),
                        )
                        .children(["Components", "Themes", "Guides"].map(
                            |name| {
                                dropdown_menu_item()
                                    .on_select(move || section.set(name))
                                    .child(name)
                            },
                        )),
                ),
            )
            .child(breadcrumb_separator())
            .child(
                breadcrumb_item().child(breadcrumb_page().child("Overview")),
            ),
    )
}`,
  },
};
