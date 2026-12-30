//! The Selection bar page's examples.

samples! {
    sizes: SelectionBarSizes,
    darkBar: SelectionBarDarkBar,
    shortRoom: SelectionBarShortRoom,
    overview: SelectionBarOverview,
}

mod sizes {
    use nsh_core::prelude::*;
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
    }
}

mod darkBar {
    use nsh_core::prelude::*;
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
    }
}

mod shortRoom {
    use nsh_base::theme;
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
    }
}

mod overview {
    use nsh_base::theme;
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

    // `DataTableColumn` may get more fields: it is made from its default.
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
    }
}
