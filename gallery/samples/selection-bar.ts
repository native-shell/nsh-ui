// Generated from `../pages/selection-bar.tsx` and `tests/samples/selection_bar.rs` by `website/scripts/samples.ts`.

export default {
  sizes: {
    tsx: `import { View } from "nsh";
import {
  SelectionBar,
  SelectionBarAction,
  SelectionBarSeparator,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["sm", "md", "lg"];

export function SelectionBarSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="h-20 flex-1">
            <SelectionBar
              placement="container"
              size={size}
              count={3}
              onClear={() => {}}
            >
              <SelectionBarAction icon="tag" label="Tags" />
              <SelectionBarAction icon="archive" label="Archive" />
              <SelectionBarSeparator />
              <SelectionBarAction
                icon="trash-2"
                iconOnly
                variant="destructive"
                label="Delete"
              />
            </SelectionBar>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, SelectionBarActionVariant, SelectionBarPlacement, Size,
    selection_bar, selection_bar_action, selection_bar_separator,
};

#[component]
pub fn SelectionBarSizes() -> impl IntoElement {
    view()
        .gap_4()
        .children([Size::Sm, Size::Md, Size::Lg].map(|size| {
            view().flex_row().flex_wrap().items_center().gap_3().child(
                view().h_20().flex_1().child(
                    selection_bar()
                        .placement(SelectionBarPlacement::Container)
                        .size(size)
                        .count(3)
                        .on_clear(|| {})
                        .child(
                            selection_bar_action()
                                .icon(IconName::Tag)
                                .label("Tags"),
                        )
                        .child(
                            selection_bar_action()
                                .icon(IconName::Archive)
                                .label("Archive"),
                        )
                        .child(selection_bar_separator())
                        .child(
                            selection_bar_action()
                                .icon(IconName::Trash2)
                                .icon_only(true)
                                .variant(SelectionBarActionVariant::Destructive)
                                .label("Delete"),
                        ),
                ),
            )
        }))
}`,
  },

  darkBar: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuItem,
  SelectionBar,
  SelectionBarAction,
  toast,
} from "nsh-ui";

export function SelectionBarDarkBar() {
  return (
    <View class="h-[120px] w-full">
      <SelectionBar
        placement="container"
        appearance="dark"
        count={2}
        label="2 contacts selected"
        onClear={() => {}}
      >
        <DropdownMenu
          placement="top"
          align="start"
          trigger={
            <SelectionBarAction iconEnd="chevron-down" label="Add to group" />
          }
        >
          <DropdownMenuItem>
            <Text>Customers</Text>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Text>Partners</Text>
          </DropdownMenuItem>
        </DropdownMenu>
        <SelectionBarAction icon="archive" label="Archive" />
        <Button size="md" onPress={() => toast("2 contacts merged")}>
          <Text>Merge</Text>
        </Button>
      </SelectionBar>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, SelectionBarPlacement, Size, ThemeAppearance, button,
    dropdown_menu, dropdown_menu_item, selection_bar, selection_bar_action,
    toast,
};

#[component]
pub fn SelectionBarDarkBar() -> impl IntoElement {
    view().h(px(120.0)).w_full().child(
        selection_bar()
            .placement(SelectionBarPlacement::Container)
            .appearance(ThemeAppearance::Dark)
            .count(2)
            .label("2 contacts selected")
            .on_clear(|| {})
            .child(
                dropdown_menu()
                    .placement(Placement::Top)
                    .align(Align::Start)
                    .trigger(
                        selection_bar_action()
                            .icon_end(IconName::ChevronDown)
                            .label("Add to group"),
                    )
                    .child(dropdown_menu_item().child("Customers"))
                    .child(dropdown_menu_item().child("Partners")),
            )
            .child(
                selection_bar_action()
                    .icon(IconName::Archive)
                    .label("Archive"),
            )
            .child(
                button()
                    .size(Size::Md)
                    .on_press(|_: &_| {
                        toast("2 contacts merged").show();
                    })
                    .child("Merge"),
            ),
    )
}`,
  },

  shortRoom: {
    tsx: `import { Text, View } from "nsh";
import {
  SelectionBar,
  SelectionBarAction,
  SelectionBarSeparator,
} from "nsh-ui";

function Panel(props: { width: number; caption: string }) {
  return (
    <View class="items-center gap-2">
      <View
        class="h-[120px] rounded-lg border border-border bg-muted"
        style={{ width: props.width }}
      >
        <SelectionBar placement="container" count={12} onClear={() => {}}>
          <SelectionBarAction icon="tag" label="Tags" />
          <SelectionBarAction icon="user" label="Assign" />
          <SelectionBarAction icon="copy" label="Duplicate" />
          <SelectionBarAction icon="download" label="Export" />
          <SelectionBarSeparator />
          <SelectionBarAction
            icon="trash-2"
            variant="destructive"
            label="Delete"
          />
        </SelectionBar>
      </View>
      <Text class="text-xs text-muted-foreground">{props.caption}</Text>
    </View>
  );
}

export function SelectionBarShortRoom() {
  return (
    <View class="items-center gap-6">
      <Panel width={440} caption="440 points: icons alone" />
      <Panel width={340} caption="340 points: the number alone" />
      <Panel width={260} caption="260 points: the actions scroll" />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    IconName, SelectionBarActionVariant, SelectionBarPlacement, selection_bar,
    selection_bar_action, selection_bar_separator,
};

fn panel(width: f32, caption: &'static str) -> impl IntoElement {
    view()
        .items_center()
        .gap_2()
        .child(
            view()
                .h(px(120.0))
                .w(px(width))
                .rounded_lg()
                .border_1()
                .border_color(move || theme().border)
                .bg(move || theme().muted)
                .child(
                    selection_bar()
                        .placement(SelectionBarPlacement::Container)
                        .count(12)
                        .on_clear(|| {})
                        .child(
                            selection_bar_action()
                                .icon(IconName::Tag)
                                .label("Tags"),
                        )
                        .child(
                            selection_bar_action()
                                .icon(IconName::User)
                                .label("Assign"),
                        )
                        .child(
                            selection_bar_action()
                                .icon(IconName::Copy)
                                .label("Duplicate"),
                        )
                        .child(
                            selection_bar_action()
                                .icon(IconName::Download)
                                .label("Export"),
                        )
                        .child(selection_bar_separator())
                        .child(
                            selection_bar_action()
                                .icon(IconName::Trash2)
                                .variant(SelectionBarActionVariant::Destructive)
                                .label("Delete"),
                        ),
                ),
        )
        .child(
            text(caption)
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}

#[component]
pub fn SelectionBarShortRoom() -> impl IntoElement {
    view()
        .items_center()
        .gap_6()
        .child(panel(440.0, "440 points: icons alone"))
        .child(panel(340.0, "340 points: the number alone"))
        .child(panel(260.0, "260 points: the actions scroll"))
}`,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  DataTable,
  type DataTableColumn,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  SelectionBar,
  SelectionBarAction,
  SelectionBarSeparator,
  toast,
} from "nsh-ui";

type Task = {
  id: string;
  title: string;
  status: string;
  assignee: string;
  due: string;
};

const allTasks: Task[] = [
  {
    id: "t1",
    title: "Draft the release notes",
    status: "In progress",
    assignee: "Ava",
    due: "Mon",
  },
  {
    id: "t2",
    title: "Review the onboarding copy",
    status: "To do",
    assignee: "Noah",
    due: "Tue",
  },
  {
    id: "t3",
    title: "Fix the export of empty reports",
    status: "In review",
    assignee: "Mia",
    due: "Tue",
  },
  {
    id: "t4",
    title: "Plan the next sprint",
    status: "To do",
    assignee: "Leo",
    due: "Wed",
  },
  {
    id: "t5",
    title: "Update the pricing page",
    status: "In progress",
    assignee: "Ava",
    due: "Thu",
  },
  {
    id: "t6",
    title: "Answer the support backlog",
    status: "To do",
    assignee: "Zoe",
    due: "Thu",
  },
  {
    id: "t7",
    title: "Profile the search index",
    status: "In review",
    assignee: "Noah",
    due: "Fri",
  },
  {
    id: "t8",
    title: "Archive last quarter's files",
    status: "Done",
    assignee: "Mia",
    due: "Fri",
  },
  {
    id: "t9",
    title: "Write the migration guide",
    status: "To do",
    assignee: "Eli",
    due: "Mon",
  },
  {
    id: "t10",
    title: "Test the new sign-in flow",
    status: "In progress",
    assignee: "Zoe",
    due: "Mon",
  },
  {
    id: "t11",
    title: "Clean up unused feature flags",
    status: "To do",
    assignee: "Leo",
    due: "Tue",
  },
  {
    id: "t12",
    title: "Translate the settings screens",
    status: "In review",
    assignee: "Ivy",
    due: "Wed",
  },
  {
    id: "t13",
    title: "Refresh the help center screenshots",
    status: "To do",
    assignee: "Ava",
    due: "Wed",
  },
  {
    id: "t14",
    title: "Measure the dashboard's load time",
    status: "In progress",
    assignee: "Eli",
    due: "Thu",
  },
  {
    id: "t15",
    title: "Prepare the quarterly review",
    status: "To do",
    assignee: "Noah",
    due: "Fri",
  },
  {
    id: "t16",
    title: "Renew the design tool licenses",
    status: "Done",
    assignee: "Ivy",
    due: "Fri",
  },
];

const columns: DataTableColumn[] = [
  { key: "title", title: "Task", grow: 1, minWidth: 200 },
  { key: "status", title: "Status", width: 112 },
  { key: "assignee", title: "Assignee", width: 96 },
  { key: "due", title: "Due", width: 64 },
];

export function SelectionBarOverview() {
  const tasks = signal<Task[]>(allTasks);
  const picked = signal<string[]>([]);
  const inset = signal(0);
  const count = () => picked().length;
  const noun = (n: number) => (n === 1 ? "task" : "tasks");
  const remove = (verb: string) => {
    const n = count();
    tasks.set(tasks().filter((t) => !picked().includes(t.id)));
    picked.set([]);
    toast(\`\${n} \${noun(n)} \${verb}\`);
  };
  return (
    <View class="h-[340px] w-full sm:max-w-[720px] self-center">
      {/* Escape in the bar is the bar's; in the table, the page's own. */}
      <View
        class="flex-1"
        style={{ marginBottom: inset() }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && picked().length > 0) picked.set([]);
        }}
      >
        <DataTable
          class="flex-1"
          accessibilityLabel="Tasks"
          columns={columns}
          data={tasks()}
          rowSelectable={false}
          checkboxColumn
          checkedRows={tasks().map((t) => picked().includes(t.id))}
          onCheckedChange={({ row, checked }) => {
            const id = tasks()[row].id;
            picked.set(
              checked ? [...picked(), id] : picked().filter((x) => x !== id),
            );
          }}
          onCheckedAllChange={({ checked }) =>
            picked.set(checked ? tasks().map((t) => t.id) : [])
          }
          empty={
            <View class="items-center gap-3">
              <Text class="text-sm text-muted-foreground">No tasks left.</Text>
              <Button
                variant="outline"
                size="sm"
                onPress={() => tasks.set(allTasks)}
              >
                <Text>Bring them back</Text>
              </Button>
            </View>
          }
        />
      </View>
      <SelectionBar
        placement="container"
        count={count()}
        label={\`\${count()} \${noun(count())} selected\`}
        onClear={() => picked.set([])}
        onInsetChange={(e) => inset.set(e.inset)}
      >
        <SelectionBarAction
          icon="tag"
          label="Tags"
          onPress={() => toast(\`Tagging \${count()} \${noun(count())}\`)}
        />
        <SelectionBarAction
          icon="user"
          label="Assign"
          onPress={() => toast(\`Assigning \${count()} \${noun(count())}\`)}
        />
        <SelectionBarAction
          icon="archive"
          label="Archive"
          onPress={() => remove("archived")}
        />
        <SelectionBarSeparator />
        <SelectionBarAction
          icon="trash-2"
          iconOnly
          variant="destructive"
          label="Delete"
          onPress={() => remove("deleted")}
        />
        <DropdownMenu
          placement="top"
          align="end"
          trigger={<SelectionBarAction icon="ellipsis" iconOnly label="More" />}
        >
          <DropdownMenuItem
            icon="copy"
            onSelect={() => toast(\`\${count()} \${noun(count())} duplicated\`)}
          >
            <Text>Duplicate</Text>
          </DropdownMenuItem>
          <DropdownMenuItem
            icon="download"
            onSelect={() => toast("Exported as CSV")}
          >
            <Text>Export as CSV</Text>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            icon="trash-2"
            onSelect={() => remove("deleted")}
          >
            <Text>Delete</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      </SelectionBar>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, DataTableColumn, DataTableEvent, DataTableRows, IconName,
    MenuItemVariant, SelectionBarActionVariant, SelectionBarPlacement, Size,
    button, data_table, dropdown_menu, dropdown_menu_item,
    dropdown_menu_separator, selection_bar, selection_bar_action,
    selection_bar_separator, toast,
};

#[derive(Clone, Copy, PartialEq)]
struct Task {
    id: &'static str,
    title: &'static str,
    status: &'static str,
    assignee: &'static str,
    due: &'static str,
}

const TASKS: [Task; 16] = [
    Task {
        id: "t1",
        title: "Draft the release notes",
        status: "In progress",
        assignee: "Ava",
        due: "Mon",
    },
    Task {
        id: "t2",
        title: "Review the onboarding copy",
        status: "To do",
        assignee: "Noah",
        due: "Tue",
    },
    Task {
        id: "t3",
        title: "Fix the export of empty reports",
        status: "In review",
        assignee: "Mia",
        due: "Tue",
    },
    Task {
        id: "t4",
        title: "Plan the next sprint",
        status: "To do",
        assignee: "Leo",
        due: "Wed",
    },
    Task {
        id: "t5",
        title: "Update the pricing page",
        status: "In progress",
        assignee: "Ava",
        due: "Thu",
    },
    Task {
        id: "t6",
        title: "Answer the support backlog",
        status: "To do",
        assignee: "Zoe",
        due: "Thu",
    },
    Task {
        id: "t7",
        title: "Profile the search index",
        status: "In review",
        assignee: "Noah",
        due: "Fri",
    },
    Task {
        id: "t8",
        title: "Archive last quarter's files",
        status: "Done",
        assignee: "Mia",
        due: "Fri",
    },
    Task {
        id: "t9",
        title: "Write the migration guide",
        status: "To do",
        assignee: "Eli",
        due: "Mon",
    },
    Task {
        id: "t10",
        title: "Test the new sign-in flow",
        status: "In progress",
        assignee: "Zoe",
        due: "Mon",
    },
    Task {
        id: "t11",
        title: "Clean up unused feature flags",
        status: "To do",
        assignee: "Leo",
        due: "Tue",
    },
    Task {
        id: "t12",
        title: "Translate the settings screens",
        status: "In review",
        assignee: "Ivy",
        due: "Wed",
    },
    Task {
        id: "t13",
        title: "Refresh the help center screenshots",
        status: "To do",
        assignee: "Ava",
        due: "Wed",
    },
    Task {
        id: "t14",
        title: "Measure the dashboard's load time",
        status: "In progress",
        assignee: "Eli",
        due: "Thu",
    },
    Task {
        id: "t15",
        title: "Prepare the quarterly review",
        status: "To do",
        assignee: "Noah",
        due: "Fri",
    },
    Task {
        id: "t16",
        title: "Renew the design tool licenses",
        status: "Done",
        assignee: "Ivy",
        due: "Fri",
    },
];

// \`DataTableColumn\` may get more fields: it is made from its default.
fn column(
    key: &'static str,
    title: &'static str,
    width: f32,
) -> DataTableColumn {
    let mut column = DataTableColumn::default();
    column.key = key.into();
    column.title = Some(title.into());
    column.width = Some(px(width));
    column
}

fn columns() -> Vec<DataTableColumn> {
    let mut title = column("title", "Task", 120.0);
    title.grow = Some(1.0);
    title.min_width = Some(px(200.0));
    vec![
        title,
        column("status", "Status", 112.0),
        column("assignee", "Assignee", 96.0),
        column("due", "Due", 64.0),
    ]
}

fn table_rows(tasks: &[Task]) -> DataTableRows {
    DataTableRows::new(tasks.len())
        .texts("title", tasks.iter().map(|t| t.title))
        .texts("status", tasks.iter().map(|t| t.status))
        .texts("assignee", tasks.iter().map(|t| t.assignee))
        .texts("due", tasks.iter().map(|t| t.due))
}

fn counted(n: usize) -> String {
    format!("{n} {}", if n == 1 { "task" } else { "tasks" })
}

#[component]
pub fn SelectionBarOverview() -> impl IntoElement {
    let tasks = signal(Vec::from(TASKS));
    let picked = signal(Vec::<&str>::new());
    let inset = signal(0.0);
    let count = move || picked.with(Vec::len);
    let remove = move |verb: &str| {
        let removed = picked.get();
        tasks.update(|tasks| tasks.retain(|t| !removed.contains(&t.id)));
        picked.set(Vec::new());
        toast(format!("{} {verb}", counted(removed.len()))).show();
    };
    view()
        .h(px(340.0))
        .w_full()
        .max_w(px(720.0))
        .self_center()
        .child(
            // Escape in the bar is the bar's; in the table, the page's own.
            view()
                .flex_1()
                .mb(move || px(inset.get()))
                .on_key_down(move |event: &KeyEvent| {
                    if event.key == "Escape" && count() > 0 {
                        picked.set(Vec::new());
                    }
                })
                .child(
                    data_table()
                        .flex_1()
                        .accessibility_label("Tasks")
                        .columns(columns())
                        .data(move || tasks.with(|tasks| table_rows(tasks)))
                        .row_selectable(false)
                        .checkbox_column(true)
                        .checked_rows(move || {
                            let picked = picked.get();
                            tasks.with(|tasks| {
                                tasks
                                    .iter()
                                    .map(|t| picked.contains(&t.id))
                                    .collect::<Vec<_>>()
                            })
                        })
                        .on_checked_change(move |event: &DataTableEvent| {
                            if let DataTableEvent::CheckedChange(row, checked) =
                                event
                            {
                                let id =
                                    tasks.with(|tasks| tasks[*row as usize].id);
                                picked.update(|picked| {
                                    if *checked {
                                        picked.push(id);
                                    } else {
                                        picked.retain(|x| *x != id);
                                    }
                                });
                            }
                        })
                        .on_checked_all_change(move |checked: &bool| {
                            picked.set(if *checked {
                                tasks.with(|tasks| {
                                    tasks.iter().map(|t| t.id).collect()
                                })
                            } else {
                                Vec::new()
                            });
                        })
                        .empty(
                            view()
                                .items_center()
                                .gap_3()
                                .child(
                                    text("No tasks left.")
                                        .text_sm()
                                        .text_color(move || {
                                            theme().muted_foreground
                                        }),
                                )
                                .child(
                                    button()
                                        .variant(ButtonVariant::Outline)
                                        .size(Size::Sm)
                                        .on_press(move |_: &_| {
                                            tasks.set(Vec::from(TASKS));
                                        })
                                        .child("Bring them back"),
                                ),
                        ),
                ),
        )
        .child(
            selection_bar()
                .placement(SelectionBarPlacement::Container)
                .count(move || count() as u32)
                .label(move || {
                    Some(format!("{} selected", counted(count())).into())
                })
                .on_clear(move || picked.set(Vec::new()))
                .on_inset_change(move |value: &f32| inset.set(*value))
                .child(
                    selection_bar_action()
                        .icon(IconName::Tag)
                        .label("Tags")
                        .on_press(move |_: &_| {
                            toast(format!("Tagging {}", counted(count())))
                                .show();
                        }),
                )
                .child(
                    selection_bar_action()
                        .icon(IconName::User)
                        .label("Assign")
                        .on_press(move |_: &_| {
                            toast(format!("Assigning {}", counted(count())))
                                .show();
                        }),
                )
                .child(
                    selection_bar_action()
                        .icon(IconName::Archive)
                        .label("Archive")
                        .on_press(move |_: &_| remove("archived")),
                )
                .child(selection_bar_separator())
                .child(
                    selection_bar_action()
                        .icon(IconName::Trash2)
                        .icon_only(true)
                        .variant(SelectionBarActionVariant::Destructive)
                        .label("Delete")
                        .on_press(move |_: &_| remove("deleted")),
                )
                .child(
                    dropdown_menu()
                        .placement(Placement::Top)
                        .align(Align::End)
                        .trigger(
                            selection_bar_action()
                                .icon(IconName::Ellipsis)
                                .icon_only(true)
                                .label("More"),
                        )
                        .child(
                            dropdown_menu_item()
                                .icon(IconName::Copy)
                                .on_select(move || {
                                    toast(format!(
                                        "{} duplicated",
                                        counted(count())
                                    ))
                                    .show();
                                })
                                .child("Duplicate"),
                        )
                        .child(
                            dropdown_menu_item()
                                .icon(IconName::Download)
                                .on_select(|| {
                                    toast("Exported as CSV").show();
                                })
                                .child("Export as CSV"),
                        )
                        .child(dropdown_menu_separator())
                        .child(
                            dropdown_menu_item()
                                .variant(MenuItemVariant::Destructive)
                                .icon(IconName::Trash2)
                                .on_select(move || remove("deleted"))
                                .child("Delete"),
                        ),
                ),
        )
}`,
  },
};
