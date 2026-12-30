//! The Tree page's examples.

samples! {
    overview: TreeOverview,
    sizes: TreeSizes,
    disabledItems: TreeDisabledItems,
    disabledTree: TreeDisabledTree,
    thousands: TreeThousands,
    settings: TreeSettings,
}

mod overview {
    use nsh_base::theme;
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
                            "A double press or Return opens a file. The arrows \
                             move the selection, Right and Left expand and \
                             collapse.",
                        )
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                    ),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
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
    }
}

mod disabledItems {
    use nsh_core::prelude::*;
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
    }
}

mod disabledTree {
    use nsh_core::prelude::*;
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
    }
}

mod thousands {
    use nsh_core::prelude::*;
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
    }
}

mod settings {
    use nsh_base::theme;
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
    }
}
