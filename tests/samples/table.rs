//! The Table page's examples.

samples! {
    sizes: TableSizes,
    stickyHeader: TableStickyHeader,
    overview: TableOverview,
    pick: TablePick,
    actions: TableActions,
    wide: TableWide,
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        Size, table, table_body, table_cell, table_head, table_header, table_row,
    };

    const SIZES: [(Size, &str); 4] = [
        (Size::Xs, "xs"),
        (Size::Sm, "sm"),
        (Size::Md, "md"),
        (Size::Lg, "lg"),
    ];

    struct Invoice {
        id: &'static str,
        method: &'static str,
        amount: &'static str,
    }

    const INVOICES: [Invoice; 5] = [
        Invoice {
            id: "INV-001",
            method: "Credit card",
            amount: "$250.00",
        },
        Invoice {
            id: "INV-002",
            method: "PayPal",
            amount: "$150.00",
        },
        Invoice {
            id: "INV-003",
            method: "Bank transfer",
            amount: "$350.00",
        },
        Invoice {
            id: "INV-004",
            method: "Credit card",
            amount: "$450.00",
        },
        Invoice {
            id: "INV-005",
            method: "PayPal",
            amount: "$550.00",
        },
    ];

    #[component]
    pub fn TableSizes() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|(size, name)| {
            view().flex_row().flex_wrap().items_center().gap_3().child(
                view().flex_1().child(
                    table()
                        .size(size)
                        .accessibility_label(format!("Invoices, {name}"))
                        .child(
                            table_header().child(
                                table_row()
                                    .child(
                                        table_head()
                                            .flex_none()
                                            .basis_24()
                                            .child("Invoice"),
                                    )
                                    .child(table_head().child("Method"))
                                    .child(
                                        table_head()
                                            .flex_none()
                                            .basis_24()
                                            .items_end()
                                            .child("Amount"),
                                    ),
                            ),
                        )
                        .child(table_body().children(
                            INVOICES.into_iter().take(2).map(|i| {
                                table_row()
                                    .child(
                                        table_cell()
                                            .flex_none()
                                            .basis_24()
                                            .child(i.id),
                                    )
                                    .child(table_cell().child(i.method))
                                    .child(
                                        table_cell()
                                            .flex_none()
                                            .basis_24()
                                            .items_end()
                                            .child(i.amount),
                                    )
                            }),
                        )),
                ),
            )
        }))
    }
}

mod stickyHeader {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        table, table_body, table_cell, table_head, table_header, table_row,
    };

    struct Trade {
        time: String,
        symbol: &'static str,
        side: &'static str,
        quantity: usize,
    }

    fn trades() -> impl Iterator<Item = Trade> {
        (0..24).map(|i| Trade {
            time: format!("09:{}", 30 + i),
            symbol: ["AAPL", "MSFT", "NVDA", "TSLA"][i % 4],
            side: if i % 3 == 0 { "Sell" } else { "Buy" },
            quantity: 100 * (i % 5 + 1),
        })
    }

    #[component]
    pub fn TableStickyHeader() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(560.0))
            .self_center()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .child(
                scroll().h(px(240.0)).child(
                    table()
                        .accessibility_label("Trades")
                        .child(
                            table_header().sticky(true).child(
                                table_row()
                                    .child(
                                        table_head()
                                            .flex_none()
                                            .basis(px(72.0))
                                            .child("Time"),
                                    )
                                    .child(table_head().child("Symbol"))
                                    .child(table_head().child("Side"))
                                    .child(
                                        table_head()
                                            .flex_none()
                                            .basis_20()
                                            .items_end()
                                            .child("Quantity"),
                                    ),
                            ),
                        )
                        .child(table_body().children(trades().map(|t| {
                            table_row()
                                .child(
                                    table_cell()
                                        .flex_none()
                                        .basis(px(72.0))
                                        .child(text(t.time).tabular_nums()),
                                )
                                .child(table_cell().child(
                                    text(t.symbol).font_weight(FontWeight::MEDIUM),
                                ))
                                .child(table_cell().child(t.side))
                                .child(
                                    table_cell()
                                        .flex_none()
                                        .basis_20()
                                        .items_end()
                                        .child(
                                            text(t.quantity.to_string())
                                                .tabular_nums(),
                                        ),
                                )
                        }))),
                ),
            )
    }
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, badge, table, table_body, table_caption, table_cell,
        table_footer, table_head, table_header, table_row,
    };

    struct Invoice {
        id: &'static str,
        status: &'static str,
        method: &'static str,
        amount: &'static str,
    }

    const INVOICES: [Invoice; 5] = [
        Invoice {
            id: "INV-001",
            status: "Paid",
            method: "Credit card",
            amount: "$250.00",
        },
        Invoice {
            id: "INV-002",
            status: "Pending",
            method: "PayPal",
            amount: "$150.00",
        },
        Invoice {
            id: "INV-003",
            status: "Unpaid",
            method: "Bank transfer",
            amount: "$350.00",
        },
        Invoice {
            id: "INV-004",
            status: "Paid",
            method: "Credit card",
            amount: "$450.00",
        },
        Invoice {
            id: "INV-005",
            status: "Paid",
            method: "PayPal",
            amount: "$550.00",
        },
    ];

    fn status_variant(status: &str) -> BadgeVariant {
        match status {
            "Paid" => BadgeVariant::Secondary,
            "Pending" => BadgeVariant::Outline,
            _ => BadgeVariant::Destructive,
        }
    }

    #[component]
    pub fn TableOverview() -> impl IntoElement {
        view().w_full().max_w(px(640.0)).self_center().child(
            table()
                .accessibility_label("Recent invoices")
                .child(
                    table_header().child(
                        table_row()
                            .child(
                                table_head()
                                    .flex_none()
                                    .basis_24()
                                    .child("Invoice"),
                            )
                            .child(table_head().child("Status"))
                            .child(table_head().flex_grow(1.4).child("Method"))
                            .child(
                                table_head()
                                    .flex_none()
                                    .basis_24()
                                    .items_end()
                                    .child("Amount"),
                            ),
                    ),
                )
                .child(table_body().children(INVOICES.map(|i| {
                    table_row()
                        .child(
                            table_cell()
                                .flex_none()
                                .basis_24()
                                .child(text(i.id).font_weight(FontWeight::MEDIUM)),
                        )
                        .child(
                            table_cell().child(
                                badge()
                                    .variant(status_variant(i.status))
                                    .child(i.status),
                            ),
                        )
                        .child(table_cell().flex_grow(1.4).child(i.method))
                        .child(
                            table_cell()
                                .flex_none()
                                .basis_24()
                                .items_end()
                                .child(text(i.amount).tabular_nums()),
                        )
                })))
                .child(
                    table_footer().child(
                        table_row()
                            .child(table_cell().flex_grow(3.4).child("Total"))
                            .child(
                                table_cell()
                                    .flex_none()
                                    .basis_24()
                                    .items_end()
                                    .child(text("$1,750.00").tabular_nums()),
                            ),
                    ),
                )
                .child(table_caption().child("A list of your recent invoices.")),
        )
    }
}

mod pick {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        checkbox, table, table_body, table_cell, table_head, table_header,
        table_row,
    };

    struct Invoice {
        id: &'static str,
        method: &'static str,
        amount: &'static str,
    }

    const INVOICES: [Invoice; 5] = [
        Invoice {
            id: "INV-001",
            method: "Credit card",
            amount: "$250.00",
        },
        Invoice {
            id: "INV-002",
            method: "PayPal",
            amount: "$150.00",
        },
        Invoice {
            id: "INV-003",
            method: "Bank transfer",
            amount: "$350.00",
        },
        Invoice {
            id: "INV-004",
            method: "Credit card",
            amount: "$450.00",
        },
        Invoice {
            id: "INV-005",
            method: "PayPal",
            amount: "$550.00",
        },
    ];

    #[component]
    pub fn TablePick() -> impl IntoElement {
        let picked = signal(vec!["INV-002"]);
        let count = move || picked.with(Vec::len);
        let row = move |i: Invoice| {
            let chosen = move || picked.with(|ids| ids.contains(&i.id));
            table_row()
                .selected(chosen)
                .child(
                    table_cell().flex_none().basis(auto()).child(
                        checkbox()
                            .accessibility_label(format!("Select {}", i.id))
                            .checked(chosen)
                            .on_change(move |checked: &bool| {
                                picked.update(|ids| {
                                    if *checked {
                                        ids.push(i.id)
                                    } else {
                                        ids.retain(|id| *id != i.id)
                                    }
                                });
                            }),
                    ),
                )
                .child(
                    table_cell()
                        .flex_none()
                        .basis_24()
                        .child(text(i.id).font_weight(FontWeight::MEDIUM)),
                )
                .child(table_cell().child(i.method))
                .child(
                    table_cell()
                        .flex_none()
                        .basis_24()
                        .items_end()
                        .child(text(i.amount).tabular_nums()),
                )
        };
        view()
            .w_full()
            .max_w(px(560.0))
            .self_center()
            .gap_3()
            .child(
                table()
                    .accessibility_label("Invoices to export")
                    .child(
                        table_header().child(
                            table_row()
                                .child(
                                    table_head().flex_none().basis(auto()).child(
                                        checkbox()
                                            .accessibility_label("Select all")
                                            .checked(move || {
                                                count() == INVOICES.len()
                                            })
                                            .indeterminate(move || {
                                                (1..INVOICES.len())
                                                    .contains(&count())
                                            })
                                            .on_change(move |checked: &bool| {
                                                picked.set(if *checked {
                                                    INVOICES
                                                        .iter()
                                                        .map(|i| i.id)
                                                        .collect()
                                                } else {
                                                    Vec::new()
                                                });
                                            }),
                                    ),
                                )
                                .child(
                                    table_head()
                                        .flex_none()
                                        .basis_24()
                                        .child("Invoice"),
                                )
                                .child(table_head().child("Method"))
                                .child(
                                    table_head()
                                        .flex_none()
                                        .basis_24()
                                        .items_end()
                                        .child("Amount"),
                                ),
                        ),
                    )
                    .child(table_body().children(INVOICES.map(row))),
            )
            .child(
                text(move || {
                    format!("{} of {} row(s) selected.", count(), INVOICES.len())
                })
                .text_sm()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod actions {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, MenuItemVariant, Size, button, dropdown_menu,
        dropdown_menu_item, dropdown_menu_separator, table, table_body, table_cell,
        table_head, table_header, table_row,
    };

    struct Member {
        name: &'static str,
        email: &'static str,
        role: &'static str,
    }

    const MEMBERS: [Member; 4] = [
        Member {
            name: "Sofia Davis",
            email: "sofia@example.com",
            role: "Owner",
        },
        Member {
            name: "Jackson Lee",
            email: "jackson@example.com",
            role: "Admin",
        },
        Member {
            name: "Isabella Nguyen",
            email: "isabella@example.com",
            role: "Member",
        },
        Member {
            name: "William Kim",
            email: "will@example.com",
            role: "Member",
        },
    ];

    fn actions(name: &str) -> impl IntoElement {
        dropdown_menu()
            .trigger(
                button()
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .icon_only(true)
                    .icon(IconName::Ellipsis)
                    .accessibility_label(format!("Actions for {name}")),
            )
            .child(
                dropdown_menu_item()
                    .icon(IconName::Settings)
                    .child("Edit role"),
            )
            .child(
                dropdown_menu_item()
                    .icon(IconName::Activity)
                    .child("View activity"),
            )
            .child(dropdown_menu_separator())
            .child(
                dropdown_menu_item()
                    .icon(IconName::Trash2)
                    .variant(MenuItemVariant::Destructive)
                    .child("Remove"),
            )
    }

    #[component]
    pub fn TableActions() -> impl IntoElement {
        view().w_full().max_w(px(560.0)).self_center().child(
            table()
                .accessibility_label("Members")
                .child(
                    table_header().child(
                        table_row()
                            .child(table_head().child("Name"))
                            .child(
                                table_head().flex_none().basis_24().child("Role"),
                            )
                            .child(
                                table_head()
                                    .flex_none()
                                    .basis_12()
                                    .items_end()
                                    .child(" "),
                            ),
                    ),
                )
                .child(table_body().children(MEMBERS.map(|m| {
                    table_row()
                        .child(
                            table_cell().child(
                                view()
                                    .gap_0p5()
                                    .child(
                                        text(m.name)
                                            .font_weight(FontWeight::MEDIUM),
                                    )
                                    .child(text(m.email).text_xs().text_color(
                                        move || theme().muted_foreground,
                                    )),
                            ),
                        )
                        .child(table_cell().flex_none().basis_24().child(m.role))
                        .child(
                            table_cell()
                                .flex_none()
                                .basis_12()
                                .items_end()
                                .child(actions(m.name)),
                        )
                }))),
        )
    }
}

mod wide {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        table, table_body, table_cell, table_head, table_header, table_row, tooltip,
    };

    struct Refund {
        id: &'static str,
        date: &'static str,
        customer: &'static str,
        note: &'static str,
        amount: &'static str,
    }

    const REFUNDS: [Refund; 3] = [
        Refund {
            id: "RF-1042",
            date: "Mar 04",
            customer: "Sofia Davis",
            note: "Duplicate charge on the March invoice, refunded to the card on \
                   file",
            amount: "$250.00",
        },
        Refund {
            id: "RF-1043",
            date: "Mar 06",
            customer: "Jackson Lee",
            note: "Order cancelled before shipping",
            amount: "$89.00",
        },
        Refund {
            id: "RF-1044",
            date: "Mar 09",
            customer: "Isabella Nguyen",
            note: "Partial refund: two of five items arrived damaged and were \
                   returned by courier",
            amount: "$120.50",
        },
    ];

    #[component]
    pub fn TableWide() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(560.0))
            .self_center()
            .overflow_hidden()
            .rounded_lg()
            .border_1()
            .border_color(move || theme().border)
            .child(
                scroll().horizontal().w_full().child(
                    view().selectable(true).child(
                        table()
                            .min_w(px(720.0))
                            .accessibility_label("Refunds")
                            .child(
                                table_header().child(
                                    table_row()
                                        .child(
                                            table_head()
                                                .flex_none()
                                                .basis_24()
                                                .child("Refund"),
                                        )
                                        .child(
                                            table_head()
                                                .flex_none()
                                                .basis_20()
                                                .child("Date"),
                                        )
                                        .child(table_head().child("Customer"))
                                        .child(
                                            table_head()
                                                .flex_grow(2.0)
                                                .child("Note"),
                                        )
                                        .child(
                                            table_head()
                                                .flex_none()
                                                .basis_24()
                                                .items_end()
                                                .child("Amount"),
                                        ),
                                ),
                            )
                            .child(table_body().children(REFUNDS.map(|r| {
                                table_row()
                                    .child(
                                        table_cell().flex_none().basis_24().child(
                                            text(r.id)
                                                .font_weight(FontWeight::MEDIUM),
                                        ),
                                    )
                                    .child(
                                        table_cell()
                                            .flex_none()
                                            .basis_20()
                                            .child(r.date),
                                    )
                                    .child(table_cell().child(r.customer))
                                    .child(
                                        table_cell()
                                            .flex_grow(2.0)
                                            .tooltip(tooltip().child(r.note))
                                            .child(text(r.note).text_color(
                                                move || theme().muted_foreground,
                                            )),
                                    )
                                    .child(
                                        table_cell()
                                            .flex_none()
                                            .basis_24()
                                            .items_end()
                                            .child(r.amount),
                                    )
                            }))),
                    ),
                ),
            )
    }
}
