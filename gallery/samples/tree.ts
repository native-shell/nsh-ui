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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{IconName, Size, TreeEntry, TreeItem, icon, tree};

fn files() -> Vec<TreeItem> {
    vec![
        TreeItem::new("src", "src").children([
            TreeItem::new("src/components", "components").children([
                TreeItem::new("src/components/button.rs", "button.rs"),
                TreeItem::new("src/components/tree.rs", "tree.rs"),
                TreeItem::new("src/components/tabs.rs", "tabs.rs"),
            ]),
            TreeItem::new("src/theme", "theme").children([
                TreeItem::new("src/theme/tokens.rs", "tokens.rs"),
                TreeItem::new("src/theme/scope.rs", "scope.rs"),
            ]),
            TreeItem::new("src/lib.rs", "lib.rs"),
        ]),
        TreeItem::new("docs", "docs").children([
            TreeItem::new("docs/conventions.md", "conventions.md"),
            TreeItem::new("docs/tokens.md", "tokens.md"),
        ]),
        TreeItem::new("assets", "assets").expandable(true),
        TreeItem::new("Cargo.toml", "Cargo.toml"),
        TreeItem::new("README.md", "README.md"),
    ]
}

fn file_row(entry: &TreeEntry) -> View {
    let glyph = if entry.folder {
        IconName::Folder
    } else {
        IconName::File
    };
    view()
        .min_w_0()
        .flex_1()
        .flex_row()
        .items_center()
        .gap_2()
        .child(icon().name(glyph))
        .child(text(entry.label.clone()).min_w_0().flex_1().truncate())
}

#[component]
pub fn TreeOverview() -> impl IntoElement {
    let expanded =
        signal(vec![SharedString::from("src"), "src/components".into()]);
    let selected = signal(Some(SharedString::from("src/components/tree.rs")));
    let opened = signal(SharedString::from("tree.rs"));
    view()
        .w_full()
        .max_w(px(560.0))
        .rounded_xl()
        .border_1()
        .border_color(move || theme().border)
        .bg(move || theme().card)
        .flex_row()
        .child(
            view()
                .border_color(move || theme().border)
                .p_1p5()
                .w(px(240.0))
                .border_r_1()
                .child(
                    tree()
                        .h(px(300.0))
                        .size(Size::Sm)
                        .items(files())
                        .expanded(move || Some(expanded.get()))
                        .on_expanded_change(move |ids: &Vec<SharedString>| {
                            expanded.set(ids.clone())
                        })
                        .selected(move || selected.get())
                        .on_selected_change(move |id: &SharedString| {
                            selected.set(Some(id.clone()))
                        })
                        .on_action(move |id: &SharedString| {
                            let name = id.rsplit('/').next().unwrap_or(id);
                            opened.set(name.to_owned().into());
                        })
                        .render_item(file_row)
                        .accessibility_label("Files"),
                ),
        )
        .child(
            view()
                .gap_2()
                .p_5()
                .flex_1()
                .child(
                    text(opened)
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(move || {
                        format!(
                            "Selected: {}",
                            selected.get().unwrap_or("nothing".into())
                        )
                    })
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
                )
                .child(
                    text(
                        "A double press or Return opens a file. The arrows \\
                         move the selection, Right and Left expand and \\
                         collapse.",
                    )
                    .text_xs()
                    .text_color(move || theme().muted_foreground),
                ),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{IconName, Size, TreeEntry, TreeItem, icon, tree};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

fn files() -> Vec<TreeItem> {
    vec![
        TreeItem::new("src", "src").children([
            TreeItem::new("src/components", "components").children([
                TreeItem::new("src/components/button.rs", "button.rs"),
                TreeItem::new("src/components/tree.rs", "tree.rs"),
                TreeItem::new("src/components/tabs.rs", "tabs.rs"),
            ]),
            TreeItem::new("src/theme", "theme").children([
                TreeItem::new("src/theme/tokens.rs", "tokens.rs"),
                TreeItem::new("src/theme/scope.rs", "scope.rs"),
            ]),
            TreeItem::new("src/lib.rs", "lib.rs"),
        ]),
        TreeItem::new("docs", "docs").children([
            TreeItem::new("docs/conventions.md", "conventions.md"),
            TreeItem::new("docs/tokens.md", "tokens.md"),
        ]),
        TreeItem::new("assets", "assets").expandable(true),
        TreeItem::new("Cargo.toml", "Cargo.toml"),
        TreeItem::new("README.md", "README.md"),
    ]
}

fn file_row(entry: &TreeEntry) -> View {
    let glyph = if entry.folder {
        IconName::Folder
    } else {
        IconName::File
    };
    view()
        .min_w_0()
        .flex_1()
        .flex_row()
        .items_center()
        .gap_2()
        .child(icon().name(glyph))
        .child(text(entry.label.clone()).min_w_0().flex_1().truncate())
}

#[component]
pub fn TreeSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, name)| {
        view().flex_row().flex_wrap().items_center().gap_3().child(
            tree()
                .h(px(160.0))
                .w(px(240.0))
                .size(size)
                .items(files())
                .default_expanded(vec!["src".into(), "src/theme".into()])
                .default_selected("src/theme/tokens.rs")
                .render_item(file_row)
                .accessibility_label(format!("Files, {name}")),
        )
    }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{TreeItem, tree};

fn documents() -> Vec<TreeItem> {
    vec![
        TreeItem::new("drafts", "Drafts").children([
            TreeItem::new("drafts/q3", "Q3 review"),
            TreeItem::new("drafts/locked", "Locked draft").disabled(true),
            TreeItem::new("drafts/plan", "Plan"),
        ]),
        TreeItem::new("archive", "Archive")
            .disabled(true)
            .child(TreeItem::new("archive/2025", "2025")),
        TreeItem::new("shared", "Shared"),
    ]
}

#[component]
pub fn TreeDisabledItems() -> impl IntoElement {
    tree()
        .h(px(180.0))
        .w(px(220.0))
        .items(documents())
        .default_expanded(vec!["drafts".into()])
        .default_selected("drafts/plan")
        .accessibility_label("Documents")
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{TreeItem, tree};

fn documents() -> Vec<TreeItem> {
    vec![
        TreeItem::new("drafts", "Drafts").children([
            TreeItem::new("drafts/q3", "Q3 review"),
            TreeItem::new("drafts/locked", "Locked draft").disabled(true),
            TreeItem::new("drafts/plan", "Plan"),
        ]),
        TreeItem::new("archive", "Archive")
            .disabled(true)
            .child(TreeItem::new("archive/2025", "2025")),
        TreeItem::new("shared", "Shared"),
    ]
}

#[component]
pub fn TreeDisabledTree() -> impl IntoElement {
    tree()
        .h(px(180.0))
        .w(px(220.0))
        .items(documents())
        .default_expanded(vec!["drafts".into()])
        .default_selected("drafts/plan")
        .disabled(true)
        .accessibility_label("Documents, disabled")
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{IconName, Size, TreeEntry, TreeItem, icon, tree};

fn file_row(entry: &TreeEntry) -> View {
    let glyph = if entry.folder {
        IconName::Folder
    } else {
        IconName::File
    };
    view()
        .min_w_0()
        .flex_1()
        .flex_row()
        .items_center()
        .gap_2()
        .child(icon().name(glyph))
        .child(text(entry.label.clone()).min_w_0().flex_1().truncate())
}

fn many() -> Vec<TreeItem> {
    let folder = |f: usize| {
        let files = (0..100).map(|i| {
            TreeItem::new(
                format!("f{f}/{i}"),
                format!("File {}.{}", f + 1, i + 1),
            )
        });
        TreeItem::new(format!("f{f}"), format!("Folder {}", f + 1))
            .children(files)
    };
    (0..50).map(folder).collect()
}

#[component]
pub fn TreeThousands() -> impl IntoElement {
    tree()
        .h(px(280.0))
        .w(px(260.0))
        .size(Size::Sm)
        .items(many())
        .default_expanded(vec!["f0".into(), "f1".into()])
        .render_item(file_row)
        .accessibility_label("Many files")
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{TreeItem, tree};

fn settings() -> Vec<TreeItem> {
    vec![
        TreeItem::new("account", "Account").children([
            TreeItem::new("profile", "Profile"),
            TreeItem::new("security", "Security"),
            TreeItem::new("sessions", "Sessions"),
        ]),
        TreeItem::new("workspace", "Workspace").children([
            TreeItem::new("members", "Members"),
            TreeItem::new("billing", "Billing"),
            TreeItem::new("integrations", "Integrations"),
        ]),
        TreeItem::new("notifications", "Notifications"),
        TreeItem::new("appearance", "Appearance"),
    ]
}

fn title(items: &[TreeItem], id: &str) -> Option<SharedString> {
    items.iter().find_map(|item| {
        if item.id == id {
            Some(item.label.clone())
        } else {
            title(&item.children, id)
        }
    })
}

#[component]
pub fn TreeSettings() -> impl IntoElement {
    let page = signal(Some(SharedString::from("security")));
    let items = settings();
    view()
        .w_full()
        .max_w(px(520.0))
        .flex_row()
        .gap_6()
        .child(
            tree()
                .h(px(260.0))
                .w(px(200.0))
                .items(items.clone())
                .default_expanded(vec!["account".into(), "workspace".into()])
                .selected(move || page.get())
                .on_selected_change(move |id: &SharedString| {
                    page.set(Some(id.clone()))
                })
                .guides(false)
                .accessibility_label("Settings"),
        )
        .child(
            view()
                .gap_1()
                .flex_1()
                .child(
                    text(move || {
                        page.get()
                            .and_then(|id| title(&items, &id))
                            .unwrap_or_default()
                    })
                    .text_base()
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_color(move || theme().foreground),
                )
                .child(
                    text("The page the sidebar selected.")
                        .text_sm()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}`,
  },
};
