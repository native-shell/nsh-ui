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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
