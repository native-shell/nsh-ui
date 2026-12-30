//! The Filter Chip page's examples.

samples! {
    overview: FilterChipOverview,
    notApplied: FilterChipNotApplied,
    cleanable: FilterChipCleanable,
    sizes: FilterChipSizes,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, Size, button, dropdown_menu, dropdown_menu_checkbox_item,
        dropdown_menu_radio_group, dropdown_menu_radio_item, filter_chip, input,
    };

    const STATUSES: [&str; 4] = ["Open", "Waiting", "Resolved", "Closed"];
    const OWNERS: [&str; 4] = ["Me", "Ana", "Kofi", "Lin"];
    const PERIODS: [&str; 4] =
        ["Today", "Last 7 days", "Last 30 days", "This year"];

    #[component]
    pub fn FilterChipOverview() -> impl IntoElement {
        let status = signal(Some(SharedString::from("Open")));
        let owners = signal(Vec::<&str>::new());
        let period = signal(None::<SharedString>);
        let applied = computed(move || {
            usize::from(status.get().is_some())
                + usize::from(owners.with(|o| !o.is_empty()))
                + usize::from(period.get().is_some())
        });
        let owner_text = move || {
            owners.with(|o| match o[..] {
                [] => None,
                [one] => Some(SharedString::from(one)),
                _ => Some(format!("{} selected", o.len()).into()),
            })
        };
        view()
            .w_full()
            .max_w(px(640.0))
            .gap_3()
            .child(
                view()
                    .flex_row()
                    .flex_wrap()
                    .items_center()
                    .gap_2()
                    .child(view().w_56().child(
                        input().size(Size::Md).placeholder("Search tickets"),
                    ))
                    .child(
                        dropdown_menu()
                            .align(Align::Start)
                            .trigger(
                                filter_chip()
                                    .label("Status")
                                    .value_text(status)
                                    .on_clear(move || status.set(None)),
                            )
                            .child(
                                dropdown_menu_radio_group()
                                    .value(move || {
                                        Some(status.get().unwrap_or_default())
                                    })
                                    .on_change(move |value: &SharedString| {
                                        status.set(Some(value.clone()));
                                    })
                                    .children(STATUSES.map(|s| {
                                        dropdown_menu_radio_item().value(s).child(s)
                                    })),
                            ),
                    )
                    .child(
                        dropdown_menu()
                            .align(Align::Start)
                            .trigger(
                                filter_chip()
                                    .label("Owner")
                                    .value_text(owner_text)
                                    .on_clear(move || owners.set(vec![])),
                            )
                            .children(OWNERS.map(|o| {
                                dropdown_menu_checkbox_item()
                                    .checked(move || {
                                        owners.with(|owners| owners.contains(&o))
                                    })
                                    .on_change(move |checked: &bool| {
                                        owners.update(|owners| {
                                            if *checked {
                                                owners.push(o);
                                            } else {
                                                owners.retain(|x| *x != o);
                                            }
                                        });
                                    })
                                    .child(o)
                            })),
                    )
                    .child(
                        dropdown_menu()
                            .align(Align::Start)
                            .trigger(
                                filter_chip()
                                    .label("Created")
                                    .value_text(period)
                                    .on_clear(move || period.set(None)),
                            )
                            .child(
                                dropdown_menu_radio_group()
                                    .value(move || {
                                        Some(period.get().unwrap_or_default())
                                    })
                                    .on_change(move |value: &SharedString| {
                                        period.set(Some(value.clone()));
                                    })
                                    .children(PERIODS.map(|p| {
                                        dropdown_menu_radio_item().value(p).child(p)
                                    })),
                            ),
                    )
                    .child(when(
                        move || applied.get() >= 2,
                        move || {
                            button()
                                .size(Size::Sm)
                                .variant(ButtonVariant::Link)
                                .on_press(move |_: &_| {
                                    status.set(None);
                                    owners.set(vec![]);
                                    period.set(None);
                                })
                                .child("Clear filters")
                        },
                    )),
            )
            .child(
                text(move || match applied.get() {
                    0 => "All tickets".to_owned(),
                    1 => "1 filter applied".to_owned(),
                    n => format!("{n} filters applied"),
                })
                .text_sm()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod notApplied {
    use nsh_core::prelude::*;
    use nsh_ui::filter_chip;

    #[component]
    pub fn FilterChipNotApplied() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(filter_chip().label("Owner"))
            .child(filter_chip().label("Status").value_text("Resolved"))
            .child(
                view().w_44().child(
                    filter_chip()
                        .label("Tags")
                        .value_text("Billing, Refunds, Escalated"),
                ),
            )
            .child(
                filter_chip()
                    .label("Region")
                    .value_text("EU")
                    .disabled(true),
            )
    }
}

mod cleanable {
    use nsh_core::prelude::*;
    use nsh_ui::filter_chip;

    #[component]
    pub fn FilterChipCleanable() -> impl IntoElement {
        filter_chip()
            .label("Period")
            .value_text("Last 30 days")
            .cleanable(false)
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, filter_chip};

    #[component]
    pub fn FilterChipSizes() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
                filter_chip().size(size).label("Status").value_text("Open")
            }))
    }
}
