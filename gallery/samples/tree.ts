// Generated from `../pages/tree.tsx` and `tests/samples/tree.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon, Tree, type TreeEntry, type TreeItem } from "nsh-ui";

const files: TreeItem[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "src/components",
        label: "components",
        children: [
          { id: "src/components/button.rs", label: "button.rs" },
          { id: "src/components/tree.rs", label: "tree.rs" },
          { id: "src/components/tabs.rs", label: "tabs.rs" },
        ],
      },
      {
        id: "src/theme",
        label: "theme",
        children: [
          { id: "src/theme/tokens.rs", label: "tokens.rs" },
          { id: "src/theme/scope.rs", label: "scope.rs" },
        ],
      },
      { id: "src/lib.rs", label: "lib.rs" },
    ],
  },
  {
    id: "docs",
    label: "docs",
    children: [
      { id: "docs/conventions.md", label: "conventions.md" },
      { id: "docs/tokens.md", label: "tokens.md" },
    ],
  },
  { id: "assets", label: "assets", expandable: true },
  { id: "Cargo.toml", label: "Cargo.toml" },
  { id: "README.md", label: "README.md" },
];

const fileRow = (entry: TreeEntry) => (
  <View class="min-w-0 flex-1 flex-row items-center gap-2">
    <Icon name={entry.folder ? "folder" : "file"} />
    <Text class="min-w-0 flex-1 truncate">{entry.label}</Text>
  </View>
);

export function TreeOverview() {
  const expanded = signal<string[]>(["src", "src/components"]);
  const selected = signal<string | null>("src/components/tree.rs");
  const opened = signal("tree.rs");
  return (
    <View class="w-full sm:max-w-[560px] rounded-xl border border-border bg-card flex-row">
      <View class="border-border p-1.5 w-[240px] border-r">
        <Tree
          class="h-[300px]"
          size="sm"
          items={files}
          expanded={expanded()}
          onExpandedChange={(e) => expanded.set(e.expanded)}
          selected={selected()}
          onSelectedChange={(e) => selected.set(e.selected)}
          onAction={(e) => opened.set(e.id.split("/").pop() ?? e.id)}
          renderItem={fileRow}
          accessibilityLabel="Files"
        />
      </View>
      <View class="gap-2 p-5 flex-1">
        <Text class="text-sm font-medium text-foreground">{opened()}</Text>
        <Text class="text-xs text-muted-foreground">{\`Selected: \${selected() ?? "nothing"}\`}</Text>
        <Text class="text-xs text-muted-foreground">
          A double press or Return opens a file. The arrows move the selection,
          Right and Left expand and collapse.
        </Text>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Icon, type Size, Tree, type TreeEntry, type TreeItem } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const files: TreeItem[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "src/components",
        label: "components",
        children: [
          { id: "src/components/button.rs", label: "button.rs" },
          { id: "src/components/tree.rs", label: "tree.rs" },
          { id: "src/components/tabs.rs", label: "tabs.rs" },
        ],
      },
      {
        id: "src/theme",
        label: "theme",
        children: [
          { id: "src/theme/tokens.rs", label: "tokens.rs" },
          { id: "src/theme/scope.rs", label: "scope.rs" },
        ],
      },
      { id: "src/lib.rs", label: "lib.rs" },
    ],
  },
  {
    id: "docs",
    label: "docs",
    children: [
      { id: "docs/conventions.md", label: "conventions.md" },
      { id: "docs/tokens.md", label: "tokens.md" },
    ],
  },
  { id: "assets", label: "assets", expandable: true },
  { id: "Cargo.toml", label: "Cargo.toml" },
  { id: "README.md", label: "README.md" },
];

const fileRow = (entry: TreeEntry) => (
  <View class="min-w-0 flex-1 flex-row items-center gap-2">
    <Icon name={entry.folder ? "folder" : "file"} />
    <Text class="min-w-0 flex-1 truncate">{entry.label}</Text>
  </View>
);

export function TreeSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <Tree
            class="h-[160px] w-full sm:w-[240px]"
            size={size}
            items={files}
            defaultExpanded={["src", "src/theme"]}
            defaultSelected="src/theme/tokens.rs"
            renderItem={fileRow}
            accessibilityLabel={\`Files, \${size}\`}
          />
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  disabledItems: {
    tsx: `import { Tree, type TreeItem } from "nsh-ui";

const withDisabled: TreeItem[] = [
  {
    id: "drafts",
    label: "Drafts",
    children: [
      { id: "drafts/q3", label: "Q3 review" },
      { id: "drafts/locked", label: "Locked draft", disabled: true },
      { id: "drafts/plan", label: "Plan" },
    ],
  },
  {
    id: "archive",
    label: "Archive",
    disabled: true,
    children: [{ id: "archive/2025", label: "2025" }],
  },
  { id: "shared", label: "Shared" },
];

export function TreeDisabledItems() {
  return (
    <Tree
      class="h-[180px] w-full sm:w-[220px]"
      items={withDisabled}
      defaultExpanded={["drafts"]}
      defaultSelected="drafts/plan"
      accessibilityLabel="Documents"
    />
  );
}`,
    rust: ``,
  },

  disabledTree: {
    tsx: `import { Tree, type TreeItem } from "nsh-ui";

const withDisabled: TreeItem[] = [
  {
    id: "drafts",
    label: "Drafts",
    children: [
      { id: "drafts/q3", label: "Q3 review" },
      { id: "drafts/locked", label: "Locked draft", disabled: true },
      { id: "drafts/plan", label: "Plan" },
    ],
  },
  {
    id: "archive",
    label: "Archive",
    disabled: true,
    children: [{ id: "archive/2025", label: "2025" }],
  },
  { id: "shared", label: "Shared" },
];

export function TreeDisabledTree() {
  return (
    <Tree
      class="h-[180px] w-full sm:w-[220px]"
      items={withDisabled}
      defaultExpanded={["drafts"]}
      defaultSelected="drafts/plan"
      disabled
      accessibilityLabel="Documents, disabled"
    />
  );
}`,
    rust: ``,
  },

  thousands: {
    tsx: `import { Text, View } from "nsh";
import { Icon, Tree, type TreeEntry, type TreeItem } from "nsh-ui";

const fileRow = (entry: TreeEntry) => (
  <View class="min-w-0 flex-1 flex-row items-center gap-2">
    <Icon name={entry.folder ? "folder" : "file"} />
    <Text class="min-w-0 flex-1 truncate">{entry.label}</Text>
  </View>
);

const many: TreeItem[] = Array.from({ length: 50 }, (_, f) => ({
  id: \`f\${f}\`,
  label: \`Folder \${f + 1}\`,
  children: Array.from({ length: 100 }, (_, i) => ({
    id: \`f\${f}/\${i}\`,
    label: \`File \${f + 1}.\${i + 1}\`,
  })),
}));

export function TreeThousands() {
  return (
    <Tree
      class="h-[280px] w-full sm:w-[260px]"
      size="sm"
      items={many}
      defaultExpanded={["f0", "f1"]}
      renderItem={fileRow}
      accessibilityLabel="Many files"
    />
  );
}`,
    rust: ``,
  },

  settings: {
    tsx: `import { signal, Text, View } from "nsh";
import { Tree, type TreeItem } from "nsh-ui";

const settings: TreeItem[] = [
  {
    id: "account",
    label: "Account",
    children: [
      { id: "profile", label: "Profile" },
      { id: "security", label: "Security" },
      { id: "sessions", label: "Sessions" },
    ],
  },
  {
    id: "workspace",
    label: "Workspace",
    children: [
      { id: "members", label: "Members" },
      { id: "billing", label: "Billing" },
      { id: "integrations", label: "Integrations" },
    ],
  },
  { id: "notifications", label: "Notifications" },
  { id: "appearance", label: "Appearance" },
];

export function TreeSettings() {
  const page = signal<string | null>("security");
  return (
    <View class="w-full sm:max-w-[520px] gap-4 sm:flex-row sm:gap-6">
      <Tree
        class="h-[260px] w-full sm:w-[200px]"
        items={settings}
        defaultExpanded={["account", "workspace"]}
        selected={page()}
        onSelectedChange={(e) => page.set(e.selected)}
        guides={false}
        accessibilityLabel="Settings"
      />
      <View class="gap-1 sm:flex-1">
        <Text class="text-base font-semibold text-foreground">
          {settings
            .flatMap((s) => [s, ...(s.children ?? [])])
            .find((s) => s.id === page())?.label ?? ""}
        </Text>
        <Text class="text-sm text-muted-foreground">
          The page the sidebar selected.
        </Text>
      </View>
    </View>
  );
}`,
    rust: ``,
  },
};
