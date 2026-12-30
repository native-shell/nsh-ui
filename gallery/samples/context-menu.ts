// Generated from `../pages/context-menu.tsx` and `tests/samples/context_menu.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { keymap, signal, Text, View } from "nsh";
import {
  Badge,
  ContextMenu,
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

function FileRow(props: {
  name: string;
  note: string;
  last: boolean;
  onSelect: (what: string) => void;
}) {
  const moved = signal<string | null>(null);
  const chose = (what: string) => props.onSelect(\`\${what} · \${props.name}\`);
  return (
    <ContextMenu
      contentClass="w-52"
      trigger={
        <View
          class={\`flex-row items-center gap-3 px-2 py-3 \${props.last ? "" : "border-b border-border"}\`}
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
        </View>
      }
    >
      <DropdownMenuItem icon="tag" onSelect={() => chose("Rename")}>
        <Text>Rename</Text>
      </DropdownMenuItem>
      <DropdownMenuItem icon="copy" onSelect={() => chose("Duplicate")}>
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
          <DropdownMenuItem
            onSelect={() => {
              moved.set(folder);
              chose(\`Move to \${folder}\`);
            }}
          >
            <Text>{folder}</Text>
          </DropdownMenuItem>
        ))}
      </DropdownMenuSub>
      <DropdownMenuItem icon="download" onSelect={() => chose("Download")}>
        <Text>Download</Text>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        icon="trash-2"
        onSelect={() => chose("Delete")}
      >
        <Text>Delete</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("mod+backspace")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
    </ContextMenu>
  );
}

export function ContextMenuOverview() {
  const last = signal("");
  return (
    <View class="w-full sm:max-w-[560px] self-center">
      {files.map((f, i) => (
        <FileRow
          name={f.name}
          note={f.note}
          last={i === files.length - 1}
          onSelect={last.set}
        />
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, IconName, MenuItemVariant, badge, context_menu,
    dropdown_menu_item, dropdown_menu_separator, dropdown_menu_shortcut,
    dropdown_menu_sub, dropdown_menu_sub_trigger,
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
    on_select: impl Fn(String) + Copy + 'static,
) -> impl IntoElement {
    let moved = signal(None::<&str>);
    let chose = move |what: &str| on_select(format!("{what} · {name}"));
    context_menu()
        .content_style(|s| s.w_52())
        .trigger(
            view()
                .flex_row()
                .items_center()
                .gap_3()
                .px_2()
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
                    move || moved.get().is_some(),
                    move || {
                        badge().variant(BadgeVariant::Secondary).child(text(
                            move || moved.get().unwrap_or_default(),
                        ))
                    },
                )),
        )
        .child(
            dropdown_menu_item()
                .icon(IconName::Tag)
                .on_select(move || chose("Rename"))
                .child("Rename"),
        )
        .child(
            dropdown_menu_item()
                .icon(IconName::Copy)
                .on_select(move || chose("Duplicate"))
                .child("Duplicate")
                .child(dropdown_menu_shortcut().child(key_label("mod+d"))),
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
                        .on_select(move || {
                            moved.set(Some(folder));
                            chose(&format!("Move to {folder}"));
                        })
                        .child(folder)
                })),
        )
        .child(
            dropdown_menu_item()
                .icon(IconName::Download)
                .on_select(move || chose("Download"))
                .child("Download"),
        )
        .child(dropdown_menu_separator())
        .child(
            dropdown_menu_item()
                .variant(MenuItemVariant::Destructive)
                .icon(IconName::Trash2)
                .on_select(move || chose("Delete"))
                .child("Delete")
                .child(
                    dropdown_menu_shortcut().child(key_label("mod+backspace")),
                ),
        )
}

#[component]
pub fn ContextMenuOverview() -> impl IntoElement {
    let last = signal(String::new());
    view().w_full().max_w(px(560.0)).self_center().children(
        FILES.into_iter().enumerate().map(|(i, (name, note))| {
            file_row(name, note, i == FILES.len() - 1, move |what| {
                last.set(what)
            })
        }),
    )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import {
  ContextMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function ContextMenuSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <ContextMenu
          size={size}
          trigger={
            <View class="h-16 w-28 items-center justify-center rounded-md border border-dashed border-border">
              <Text class="text-sm text-muted-foreground">{size}</Text>
            </View>
          }
        >
          <DropdownMenuItem icon="copy">
            <Text>Copy</Text>
          </DropdownMenuItem>
          <DropdownMenuItem icon="download">
            <Text>Download</Text>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" icon="trash-2">
            <Text>Delete</Text>
          </DropdownMenuItem>
        </ContextMenu>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    IconName, MenuItemVariant, Size, context_menu, dropdown_menu_item,
    dropdown_menu_separator,
};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

#[component]
pub fn ContextMenuSizes() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(SIZES.map(|(size, name)| {
            context_menu()
                .size(size)
                .trigger(
                    view()
                        .h_16()
                        .w_28()
                        .items_center()
                        .justify_center()
                        .rounded_md()
                        .border_1()
                        .border_dashed()
                        .border_color(move || theme().border)
                        .child(
                            text(name)
                                .text_sm()
                                .text_color(move || theme().muted_foreground),
                        ),
                )
                .child(dropdown_menu_item().icon(IconName::Copy).child("Copy"))
                .child(
                    dropdown_menu_item()
                        .icon(IconName::Download)
                        .child("Download"),
                )
                .child(dropdown_menu_separator())
                .child(
                    dropdown_menu_item()
                        .variant(MenuItemVariant::Destructive)
                        .icon(IconName::Trash2)
                        .child("Delete"),
                )
        }))
}`,
  },

  disabled: {
    tsx: `import { Text, View } from "nsh";
import { ContextMenu, DropdownMenuItem } from "nsh-ui";

export function ContextMenuDisabled() {
  return (
    <ContextMenu
      disabled
      trigger={
        <View class="h-16 w-56 items-center justify-center rounded-md border border-dashed border-border">
          <Text class="text-sm text-muted-foreground">No menu here</Text>
        </View>
      }
    >
      <DropdownMenuItem>
        <Text>Copy</Text>
      </DropdownMenuItem>
    </ContextMenu>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{context_menu, dropdown_menu_item};

#[component]
pub fn ContextMenuDisabled() -> impl IntoElement {
    context_menu()
        .disabled(true)
        .trigger(
            view()
                .h_16()
                .w_56()
                .items_center()
                .justify_center()
                .rounded_md()
                .border_1()
                .border_dashed()
                .border_color(move || theme().border)
                .child(
                    text("No menu here")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(dropdown_menu_item().child("Copy"))
}`,
  },

  canvas: {
    tsx: `import { platform, signal, Text, View } from "nsh";
import {
  ContextMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "nsh-ui";

export function ContextMenuCanvas() {
  const grid = signal(true);
  const rulers = signal(false);
  const zoom = signal("100");
  return (
    <ContextMenu
      contentClass="w-52"
      trigger={
        <View class="h-40 w-full sm:max-w-[480px] items-center justify-center rounded-md border border-dashed border-border">
          <Text class="text-sm text-muted-foreground">
            {platform.desktop
              ? "Right-click, or hold a finger, anywhere here"
              : "Hold a finger anywhere here"}
          </Text>
        </View>
      }
    >
      <DropdownMenuLabel>
        <Text>Show</Text>
      </DropdownMenuLabel>
      <DropdownMenuCheckboxItem
        closeOnSelect={false}
        checked={grid()}
        onChange={(e) => grid.set(e.checked)}
      >
        <Text>Grid</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        closeOnSelect={false}
        checked={rulers()}
        onChange={(e) => rulers.set(e.checked)}
      >
        <Text>Rulers</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>
        <Text>Zoom</Text>
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={zoom()}
        onChange={(e) => zoom.set(e.value)}
      >
        <DropdownMenuRadioItem closeOnSelect={false} value="50">
          <Text>50%</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem closeOnSelect={false} value="100">
          <Text>100%</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem closeOnSelect={false} value="200">
          <Text>200%</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </ContextMenu>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    context_menu, dropdown_menu_checkbox_item, dropdown_menu_label,
    dropdown_menu_radio_group, dropdown_menu_radio_item,
    dropdown_menu_separator,
};

#[component]
pub fn ContextMenuCanvas() -> impl IntoElement {
    let grid = signal(true);
    let rulers = signal(false);
    let zoom = signal(SharedString::from("100"));
    context_menu()
        .content_style(|s| s.w_52())
        .trigger(
            view()
                .h_40()
                .w_full()
                .max_w(px(480.0))
                .items_center()
                .justify_center()
                .rounded_md()
                .border_1()
                .border_dashed()
                .border_color(move || theme().border)
                .child(
                    text(if is_desktop() {
                        "Right-click, or hold a finger, anywhere here"
                    } else {
                        "Hold a finger anywhere here"
                    })
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
                ),
        )
        .child(dropdown_menu_label().child("Show"))
        .child(
            dropdown_menu_checkbox_item()
                .close_on_select(false)
                .checked(grid)
                .on_change(move |on: &bool| grid.set(*on))
                .child("Grid"),
        )
        .child(
            dropdown_menu_checkbox_item()
                .close_on_select(false)
                .checked(rulers)
                .on_change(move |on: &bool| rulers.set(*on))
                .child("Rulers"),
        )
        .child(dropdown_menu_separator())
        .child(dropdown_menu_label().child("Zoom"))
        .child(
            dropdown_menu_radio_group()
                .value(move || zoom.get())
                .on_change(move |value: &SharedString| zoom.set(value.clone()))
                .children(["50", "100", "200"].map(|value| {
                    dropdown_menu_radio_item()
                        .close_on_select(false)
                        .value(value)
                        .child(format!("{value}%"))
                })),
        )
}`,
  },
};
