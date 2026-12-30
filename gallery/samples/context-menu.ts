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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
