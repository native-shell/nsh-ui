// Generated from `../pages/dropdown-menu.tsx` and `tests/samples/dropdown_menu.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { keymap, platform, signal, Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "nsh-ui";

function AppHeader() {
  const last = signal("");
  const open = signal(platform.desktop);
  return (
    <View
      class={\`w-full justify-between gap-6 \${platform.desktop ? "min-h-[400px]" : ""}\`}
    >
      <View class="flex-row items-center gap-4 rounded-xl border border-border bg-background px-4 py-3">
        <View class="flex-row items-center gap-2">
          <View class="size-7 items-center justify-center rounded-md bg-primary">
            <Text class="text-xs font-semibold text-primary-foreground">A</Text>
          </View>
          <Text class="text-sm font-semibold text-foreground">Acme Inc</Text>
        </View>
        <View class="flex-1 flex-row items-center gap-1">
          <Button variant="ghost" size="sm">
            <Text>Overview</Text>
          </Button>
          <Button variant="ghost" size="sm">
            <Text>Deployments</Text>
          </Button>
        </View>
        <AccountMenu
          open={open()}
          onOpenChange={(o) => open.set(o)}
          onSelect={(what) => last.set(what)}
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        {last() === ""
          ? "Choose an item: the menu reports it and closes."
          : \`Chose: \${last()}\`}
      </Text>
    </View>
  );
}

function AccountMenu(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (what: string) => void;
}) {
  return (
    <DropdownMenu
      open={props.open}
      onOpenChange={(e) => props.onOpenChange(e.open)}
      align="end"
      contentClass="w-56"
      trigger={
        <Button variant="outline" size="sm" iconEnd="chevron-down">
          <Text>Sofia Davis</Text>
        </Button>
      }
    >
      <DropdownMenuLabel>
        <Text>My Account</Text>
      </DropdownMenuLabel>
      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={() => props.onSelect("Profile")}>
          <Text>Profile</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("shift+mod+p")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.onSelect("Billing")}>
          <Text>Billing</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+b")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.onSelect("Settings")}>
          <Text>Settings</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+,")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={() => props.onSelect("Team")}>
          <Text>Team</Text>
        </DropdownMenuItem>
        <DropdownMenuSub
          trigger={
            <DropdownMenuSubTrigger>
              <Text>Invite users</Text>
            </DropdownMenuSubTrigger>
          }
        >
          <DropdownMenuItem onSelect={() => props.onSelect("Invite by email")}>
            <Text>Email</Text>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => props.onSelect("Invite by message")}
          >
            <Text>Message</Text>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => props.onSelect("Invite link")}>
            <Text>Copy invite link</Text>
          </DropdownMenuItem>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={() => props.onSelect("New team")}>
          <Text>New Team</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+t")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => props.onSelect("Support")}>
        <Text>Support</Text>
      </DropdownMenuItem>
      <DropdownMenuItem disabled>
        <Text>API</Text>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => props.onSelect("Log out")}>
        <Text>Log out</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("shift+mod+q")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenu>
  );
}

export function DropdownMenuOverview() {
  return <AppHeader />;
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, DropdownMenuEvent, IconName, Size, button, dropdown_menu,
    dropdown_menu_group, dropdown_menu_item, dropdown_menu_label,
    dropdown_menu_separator, dropdown_menu_shortcut, dropdown_menu_sub,
    dropdown_menu_sub_trigger,
};

fn app_header() -> impl IntoElement {
    let last = signal("");
    let open = signal(is_desktop());
    view()
        .w_full()
        .justify_between()
        .gap_6()
        .when(is_desktop(), |header| header.min_h(px(400.0)))
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_4()
                .rounded_xl()
                .border_1()
                .border_color(move || theme().border)
                .bg(move || theme().background)
                .px_4()
                .py_3()
                .child(
                    view()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(
                            view()
                                .size_7()
                                .items_center()
                                .justify_center()
                                .rounded_md()
                                .bg(move || theme().primary)
                                .child(
                                    text("A")
                                        .text_xs()
                                        .font_weight(FontWeight::SEMIBOLD)
                                        .text_color(move || {
                                            theme().primary_foreground
                                        }),
                                ),
                        )
                        .child(
                            text("Acme Inc")
                                .text_sm()
                                .font_weight(FontWeight::SEMIBOLD)
                                .text_color(move || theme().foreground),
                        ),
                )
                .child(
                    view().flex_1().flex_row().items_center().gap_1().children(
                        ["Overview", "Deployments"].map(|page| {
                            button()
                                .variant(ButtonVariant::Ghost)
                                .size(Size::Sm)
                                .child(page)
                        }),
                    ),
                )
                .child(account_menu(open, last)),
        )
        .child(
            text(move || match last.get() {
                "" => "Choose an item: the menu reports it and closes.".into(),
                last => format!("Chose: {last}"),
            })
            .text_xs()
            .text_color(move || theme().muted_foreground),
        )
}

/// The account's menu: \`open\` is its state, \`last\` the item chosen.
fn account_menu(
    open: Signal<bool>,
    last: Signal<&'static str>,
) -> impl IntoElement {
    let item = move |label: &'static str, chose: &'static str| {
        dropdown_menu_item()
            .on_select(move || last.set(chose))
            .child(label)
    };
    let shortcut = |keys: &str| dropdown_menu_shortcut().child(key_label(keys));
    dropdown_menu()
        .open(move || Some(open.get()))
        .on_open_change(move |e: &DropdownMenuEvent| {
            if let DropdownMenuEvent::OpenChange(next, _) = e {
                open.set(*next);
            }
        })
        .align(Align::End)
        .content_style(|s| s.w_56())
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .size(Size::Sm)
                .icon_end(IconName::ChevronDown)
                .child("Sofia Davis"),
        )
        .child(dropdown_menu_label().child("My Account"))
        .child(
            dropdown_menu_group()
                .child(
                    item("Profile", "Profile").child(shortcut("shift+mod+p")),
                )
                .child(item("Billing", "Billing").child(shortcut("mod+b")))
                .child(item("Settings", "Settings").child(shortcut("mod+,"))),
        )
        .child(dropdown_menu_separator())
        .child(
            dropdown_menu_group()
                .child(item("Team", "Team"))
                .child(
                    dropdown_menu_sub()
                        .trigger(
                            dropdown_menu_sub_trigger().child("Invite users"),
                        )
                        .child(item("Email", "Invite by email"))
                        .child(item("Message", "Invite by message"))
                        .child(dropdown_menu_separator())
                        .child(item("Copy invite link", "Invite link")),
                )
                .child(item("New Team", "New team").child(shortcut("mod+t"))),
        )
        .child(dropdown_menu_separator())
        .child(item("Support", "Support"))
        .child(dropdown_menu_item().disabled(true).child("API"))
        .child(dropdown_menu_separator())
        .child(item("Log out", "Log out").child(shortcut("shift+mod+q")))
}

#[component]
pub fn DropdownMenuOverview() -> impl IntoElement {
    app_header()
}`,
  },

  overflowMenu: {
    tsx: `import { keymap, signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "nsh-ui";

const files = [
  { name: "Q3 roadmap.pdf", note: "2.4 MB · Edited 2 hours ago" },
  { name: "Brand guidelines.fig", note: "18 MB · Edited yesterday" },
  { name: "Customer interviews.docx", note: "640 KB · Edited last week" },
];

const folders = ["Design", "Planning", "Archive"];

function FileRow(props: { name: string; note: string; last: boolean }) {
  const moved = signal<string | null>(null);
  return (
    <View
      class={\`flex-row items-center gap-3 py-3 \${props.last ? "" : "border-b border-border"}\`}
    >
      <View class="flex-1 gap-0.5">
        <Text class="truncate text-sm font-medium text-foreground">
          {props.name}
        </Text>
        <Text class="text-xs text-muted-foreground">{props.note}</Text>
      </View>
      <If when={moved()}>
        <Badge variant="secondary">
          <Text>{moved()!}</Text>
        </Badge>
      </If>
      <DropdownMenu
        align="end"
        trigger={
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="ellipsis"
            accessibilityLabel={\`Actions for \${props.name}\`}
          />
        }
      >
        <DropdownMenuItem inset>
          <Text>Rename</Text>
        </DropdownMenuItem>
        <DropdownMenuItem inset>
          <Text>Duplicate</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+d")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub
          trigger={
            <DropdownMenuSubTrigger icon="arrow-right">
              <Text>Move to</Text>
            </DropdownMenuSubTrigger>
          }
        >
          {folders.map((folder) => (
            <DropdownMenuItem onSelect={() => moved.set(folder)}>
              <Text>{folder}</Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" icon="trash-2">
          <Text>Delete</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </View>
  );
}

export function DropdownMenuOverflowMenu() {
  return (
    <View class="w-full sm:max-w-[560px] self-center">
      {files.map((f, i) => (
        <FileRow name={f.name} note={f.note} last={i === files.length - 1} />
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, ButtonVariant, IconName, MenuItemVariant, Size, badge,
    button, dropdown_menu, dropdown_menu_item, dropdown_menu_separator,
    dropdown_menu_shortcut, dropdown_menu_sub, dropdown_menu_sub_trigger,
};

const FILES: [(&str, &str); 3] = [
    ("Q3 roadmap.pdf", "2.4 MB · Edited 2 hours ago"),
    ("Brand guidelines.fig", "18 MB · Edited yesterday"),
    ("Customer interviews.docx", "640 KB · Edited last week"),
];

const FOLDERS: [&str; 3] = ["Design", "Planning", "Archive"];

fn file_row(
    name: &'static str,
    note: &'static str,
    last: bool,
) -> impl IntoElement {
    let moved = signal("");
    view()
        .flex_row()
        .items_center()
        .gap_3()
        .py_3()
        .when(!last, |row| {
            row.border_b_1().border_color(move || theme().border)
        })
        .child(
            view()
                .flex_1()
                .gap_0p5()
                .child(
                    text(name)
                        .truncate()
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(note)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(when(
            move || !moved.get().is_empty(),
            move || {
                badge()
                    .variant(BadgeVariant::Secondary)
                    .child(text(move || moved.get()))
            },
        ))
        .child(
            dropdown_menu()
                .align(Align::End)
                .trigger(
                    button()
                        .variant(ButtonVariant::Ghost)
                        .size(Size::Sm)
                        .icon_only(true)
                        .icon(IconName::Ellipsis)
                        .accessibility_label(format!("Actions for {name}")),
                )
                .child(dropdown_menu_item().inset(true).child("Rename"))
                .child(
                    dropdown_menu_item().inset(true).child("Duplicate").child(
                        dropdown_menu_shortcut().child(key_label("mod+d")),
                    ),
                )
                .child(
                    dropdown_menu_sub()
                        .trigger(
                            dropdown_menu_sub_trigger()
                                .icon(IconName::ArrowRight)
                                .child("Move to"),
                        )
                        .children(FOLDERS.map(|folder| {
                            dropdown_menu_item()
                                .on_select(move || moved.set(folder))
                                .child(folder)
                        })),
                )
                .child(dropdown_menu_separator())
                .child(
                    dropdown_menu_item()
                        .variant(MenuItemVariant::Destructive)
                        .icon(IconName::Trash2)
                        .child("Delete"),
                ),
        )
}

#[component]
pub fn DropdownMenuOverflowMenu() -> impl IntoElement {
    view().w_full().max_w(px(560.0)).self_center().children(
        FILES.into_iter().enumerate().map(|(i, (name, note))| {
            file_row(name, note, i == FILES.len() - 1)
        }),
    )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function DropdownMenuSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <DropdownMenu
          size={size}
          trigger={
            <Button variant="outline" size={size} iconEnd="chevron-down">
              <Text>{size}</Text>
            </Button>
          }
        >
          <DropdownMenuItem icon="settings">
            <Text>Settings</Text>
          </DropdownMenuItem>
          <DropdownMenuItem icon="activity">
            <Text>Activity</Text>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon="log-out">
            <Text>Log out</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, Size, button, dropdown_menu, dropdown_menu_item,
    dropdown_menu_separator,
};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

#[component]
pub fn DropdownMenuSizes() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(SIZES.map(|(size, name)| {
            dropdown_menu()
                .size(size)
                .trigger(
                    button()
                        .variant(ButtonVariant::Outline)
                        .size(size)
                        .icon_end(IconName::ChevronDown)
                        .child(name),
                )
                .child(
                    dropdown_menu_item()
                        .icon(IconName::Settings)
                        .child("Settings"),
                )
                .child(
                    dropdown_menu_item()
                        .icon(IconName::Activity)
                        .child("Activity"),
                )
                .child(dropdown_menu_separator())
                .child(
                    dropdown_menu_item()
                        .icon(IconName::LogOut)
                        .child("Log out"),
                )
        }))
}`,
  },

  sides: {
    tsx: `import { Text, View } from "nsh";
import { Button, DropdownMenu, DropdownMenuItem, type Placement } from "nsh-ui";

const sides: Placement[] = ["bottom", "top", "right", "left"];

export function DropdownMenuSides() {
  return (
    <View class="flex-row flex-wrap items-center gap-3 sm:gap-6 sm:py-16">
      {sides.map((side) => (
        <DropdownMenu
          placement={side}
          align="start"
          trigger={
            <Button variant="outline">
              <Text>{side[0].toUpperCase() + side.slice(1)}</Text>
            </Button>
          }
        >
          <DropdownMenuItem>
            <Text>Copy link</Text>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Text>Share</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, dropdown_menu, dropdown_menu_item};

const SIDES: [(Placement, &str); 4] = [
    (Placement::Bottom, "Bottom"),
    (Placement::Top, "Top"),
    (Placement::Right, "Right"),
    (Placement::Left, "Left"),
];

#[component]
pub fn DropdownMenuSides() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_6()
        .py_16()
        .children(SIDES.map(|(side, name)| {
            dropdown_menu()
                .placement(side)
                .align(Align::Start)
                .trigger(button().variant(ButtonVariant::Outline).child(name))
                .child(dropdown_menu_item().child("Copy link"))
                .child(dropdown_menu_item().child("Share"))
        }))
}`,
  },

  phoneRows: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  ThemeScope,
} from "nsh-ui";

export function DropdownMenuPhoneRows() {
  return (
    <ThemeScope
      tokens={{
        "menu-item-separator": "var(--border)",
        "menu-item-check-size-md": "20px",
        "menu-item-font-weight": 500,
        "menu-item-active-opacity": 0.7,
      }}
    >
      <DropdownMenu
        trigger={
          <Button variant="outline">
            <Text>Sort by</Text>
          </Button>
        }
      >
        <DropdownMenuCheckboxItem checked>
          <Text>Name</Text>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={false}>
          <Text>Date modified</Text>
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem icon="user">
          <Text>Mine first</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, ScopeTokens, button, dropdown_menu,
    dropdown_menu_checkbox_item, dropdown_menu_item, theme_scope,
};

#[component]
pub fn DropdownMenuPhoneRows() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("menu-item-separator", "var(--border)")
                .set("menu-item-check-size-md", "20px")
                .set("menu-item-font-weight", 500)
                .set("menu-item-active-opacity", 0.7),
        )
        .child(
            dropdown_menu()
                .trigger(
                    button().variant(ButtonVariant::Outline).child("Sort by"),
                )
                .child(
                    dropdown_menu_checkbox_item().checked(true).child("Name"),
                )
                .child(dropdown_menu_checkbox_item().child("Date modified"))
                .child(
                    dropdown_menu_item()
                        .icon(IconName::User)
                        .child("Mine first"),
                ),
        )
}`,
  },

  titledSheet: {
    tsx: `import { Text } from "nsh";
import { Button, DropdownMenu, DropdownMenuItem, ThemeScope } from "nsh-ui";

export function DropdownMenuTitledSheet() {
  return (
    <ThemeScope
      tokens={{
        "menu-presentation": 2,
        "menu-sheet-header-visible": 1,
        "menu-sheet-close-button-visible": 1,
      }}
    >
      <DropdownMenu
        sheetTitle="Quarterly report"
        trigger={
          <Button variant="outline">
            <Text>Options</Text>
          </Button>
        }
      >
        <DropdownMenuItem>
          <Text>Rename</Text>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Text>Duplicate</Text>
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Text>Delete</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, MenuItemVariant, ScopeTokens, button, dropdown_menu,
    dropdown_menu_item, theme_scope,
};

#[component]
pub fn DropdownMenuTitledSheet() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("menu-presentation", 2)
                .set("menu-sheet-header-visible", 1)
                .set("menu-sheet-close-button-visible", 1),
        )
        .child(
            dropdown_menu()
                .sheet_title("Quarterly report")
                .trigger(
                    button().variant(ButtonVariant::Outline).child("Options"),
                )
                .child(dropdown_menu_item().child("Rename"))
                .child(dropdown_menu_item().child("Duplicate"))
                .child(
                    dropdown_menu_item()
                        .variant(MenuItemVariant::Destructive)
                        .child("Delete"),
                ),
        )
}`,
  },

  viewMenu: {
    tsx: `import { signal, Text } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "nsh-ui";

export function DropdownMenuViewMenu() {
  const statusBar = signal(true);
  const activityBar = signal(false);
  const minimap = signal(true);
  const position = signal("bottom");
  return (
    <DropdownMenu
      contentClass="w-56"
      trigger={
        <Button variant="outline" iconEnd="chevron-down">
          <Text>View</Text>
        </Button>
      }
    >
      <DropdownMenuLabel>
        <Text>Appearance</Text>
      </DropdownMenuLabel>
      <DropdownMenuCheckboxItem
        checked={statusBar()}
        onChange={(e) => statusBar.set(e.checked)}
      >
        <Text>Status Bar</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={activityBar()}
        onChange={(e) => activityBar.set(e.checked)}
      >
        <Text>Activity Bar</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={minimap()}
        onChange={(e) => minimap.set(e.checked)}
      >
        <Text>Minimap</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>
        <Text>Panel Position</Text>
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={position()}
        onChange={(e) => position.set(e.value)}
      >
        <DropdownMenuRadioItem value="top">
          <Text>Top</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="bottom">
          <Text>Bottom</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="right">
          <Text>Right</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, button, dropdown_menu,
    dropdown_menu_checkbox_item, dropdown_menu_label,
    dropdown_menu_radio_group, dropdown_menu_radio_item,
    dropdown_menu_separator,
};

#[component]
pub fn DropdownMenuViewMenu() -> impl IntoElement {
    let status_bar = signal(true);
    let activity_bar = signal(false);
    let minimap = signal(true);
    let position = signal(SharedString::from("bottom"));
    dropdown_menu()
        .content_style(|s| s.w_56())
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .icon_end(IconName::ChevronDown)
                .child("View"),
        )
        .child(dropdown_menu_label().child("Appearance"))
        .children(
            [
                ("Status Bar", status_bar),
                ("Activity Bar", activity_bar),
                ("Minimap", minimap),
            ]
            .map(|(label, shown)| {
                dropdown_menu_checkbox_item()
                    .checked(shown)
                    .on_change(move |checked: &bool| shown.set(*checked))
                    .child(label)
            }),
        )
        .child(dropdown_menu_separator())
        .child(dropdown_menu_label().child("Panel Position"))
        .child(
            dropdown_menu_radio_group()
                .value(move || Some(position.get()))
                .on_change(move |value: &SharedString| {
                    position.set(value.clone());
                })
                .child(dropdown_menu_radio_item().value("top").child("Top"))
                .child(
                    dropdown_menu_radio_item().value("bottom").child("Bottom"),
                )
                .child(
                    dropdown_menu_radio_item().value("right").child("Right"),
                ),
        )
}`,
  },

  ownRows: {
    tsx: `import { keymap, signal, Text } from "nsh";
import { Icon } from "nsh-icon";
import { Bookmark, FileText, Star } from "nsh-icon-lucide";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "nsh-ui";

export function DropdownMenuOwnRows() {
  const plan = signal("team");
  return (
    <DropdownMenu
      contentClass="w-64"
      trigger={
        <Button variant="outline" iconEnd="chevron-down">
          <Text>Document</Text>
        </Button>
      }
    >
      <DropdownMenuItem>
        <Icon icon={FileText} />
        <Text>Open as text</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("mod+o")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Icon icon={Bookmark} />
        <Text>Bookmark</Text>
        <Badge variant="secondary">
          <Text>New</Text>
        </Badge>
      </DropdownMenuItem>
      <DropdownMenuItem description="Shown first on the home page">
        <Icon icon={Star} />
        <Text>Feature</Text>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>
        <Text>Plan</Text>
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={plan()}
        onChange={(e) => plan.set(e.value)}
      >
        <DropdownMenuRadioItem
          value="personal"
          description="One person, every feature"
        >
          <Text>Personal</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem
          value="team"
          description="Shared spaces and roles"
        >
          <Text>Team</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_icon::icon;
use nsh_icon_lucide::Lucide;
use nsh_ui::{
    BadgeVariant, ButtonVariant, IconName, badge, button, dropdown_menu,
    dropdown_menu_item, dropdown_menu_label, dropdown_menu_radio_group,
    dropdown_menu_radio_item, dropdown_menu_separator, dropdown_menu_shortcut,
};

#[component]
pub fn DropdownMenuOwnRows() -> impl IntoElement {
    let plan = signal(SharedString::from("team"));
    dropdown_menu()
        .content_style(|s| s.w_64())
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .icon_end(IconName::ChevronDown)
                .child("Document"),
        )
        .child(
            dropdown_menu_item()
                .child(icon(Lucide::FileText))
                .child("Open as text")
                .child(dropdown_menu_shortcut().child(key_label("mod+o"))),
        )
        .child(
            dropdown_menu_item()
                .child(icon(Lucide::Bookmark))
                .child("Bookmark")
                .child(badge().variant(BadgeVariant::Secondary).child("New")),
        )
        .child(
            dropdown_menu_item()
                .description("Shown first on the home page")
                .child(icon(Lucide::Star))
                .child("Feature"),
        )
        .child(dropdown_menu_separator())
        .child(dropdown_menu_label().child("Plan"))
        .child(
            dropdown_menu_radio_group()
                .value(move || Some(plan.get()))
                .on_change(move |value: &SharedString| plan.set(value.clone()))
                .child(
                    dropdown_menu_radio_item()
                        .value("personal")
                        .description("One person, every feature")
                        .child("Personal"),
                )
                .child(
                    dropdown_menu_radio_item()
                        .value("team")
                        .description("Shared spaces and roles")
                        .child("Team"),
                ),
        )
}`,
  },

  speedMenu: {
    tsx: `import { keymap, signal, Text } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "nsh-ui";

export function DropdownMenuSpeedMenu() {
  const speed = signal("balanced");
  const stream = signal(true);
  return (
    <DropdownMenu
      contentClass="w-56"
      trigger={
        <Button variant="outline" iconEnd="chevron-down">
          <Text>Speed</Text>
        </Button>
      }
    >
      <DropdownMenuRadioGroup
        value={speed()}
        onChange={(e) => speed.set(e.value)}
      >
        <DropdownMenuRadioItem icon="activity" value="fast">
          <Text>Fast</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem icon="layout-dashboard" value="balanced">
          <Text>Balanced</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem icon="search" value="thorough">
          <Text>Thorough</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem
        icon="download"
        checked={stream()}
        onChange={(e) => stream.set(e.checked)}
      >
        <Text>Streaming</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("mod+shift+s")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuCheckboxItem>
      <DropdownMenuSub
        contentClass="w-64"
        trigger={
          <DropdownMenuSubTrigger icon="settings">
            <Text>More options</Text>
          </DropdownMenuSubTrigger>
        }
      >
        <DropdownMenuItem>
          <Text>Reset to the defaults</Text>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Text>Open the settings</Text>
        </DropdownMenuItem>
      </DropdownMenuSub>
    </DropdownMenu>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, IconName, button, dropdown_menu,
    dropdown_menu_checkbox_item, dropdown_menu_item, dropdown_menu_radio_group,
    dropdown_menu_radio_item, dropdown_menu_separator, dropdown_menu_shortcut,
    dropdown_menu_sub, dropdown_menu_sub_trigger,
};

#[component]
pub fn DropdownMenuSpeedMenu() -> impl IntoElement {
    let speed = signal(SharedString::from("balanced"));
    let stream = signal(true);
    dropdown_menu()
        .content_style(|s| s.w_56())
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .icon_end(IconName::ChevronDown)
                .child("Speed"),
        )
        .child(
            dropdown_menu_radio_group()
                .value(move || Some(speed.get()))
                .on_change(move |value: &SharedString| speed.set(value.clone()))
                .child(
                    dropdown_menu_radio_item()
                        .icon(IconName::Activity)
                        .value("fast")
                        .child("Fast"),
                )
                .child(
                    dropdown_menu_radio_item()
                        .icon(IconName::LayoutDashboard)
                        .value("balanced")
                        .child("Balanced"),
                )
                .child(
                    dropdown_menu_radio_item()
                        .icon(IconName::Search)
                        .value("thorough")
                        .child("Thorough"),
                ),
        )
        .child(dropdown_menu_separator())
        .child(
            dropdown_menu_checkbox_item()
                .icon(IconName::Download)
                .checked(stream)
                .on_change(move |checked: &bool| stream.set(*checked))
                .child("Streaming")
                .child(
                    dropdown_menu_shortcut().child(key_label("mod+shift+s")),
                ),
        )
        .child(
            dropdown_menu_sub()
                .content_style(|s| s.w_64())
                .trigger(
                    dropdown_menu_sub_trigger()
                        .icon(IconName::Settings)
                        .child("More options"),
                )
                .child(dropdown_menu_item().child("Reset to the defaults"))
                .child(dropdown_menu_item().child("Open the settings")),
        )
}`,
  },
};
