//! The Description List page's examples.

samples! {
    overview: DescriptionListOverview,
    above: DescriptionListAbove,
    sizes: DescriptionListSizes,
    edgesBetweenRows: DescriptionListEdgesBetweenRows,
    plain: DescriptionListPlain,
    dense: DescriptionListDense,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, ButtonVariant, IconName, Size, badge, button, card,
        card_content, card_description, card_header, card_title,
        description_details, description_item, description_list, description_term,
        tooltip,
    };

    fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
        description_item()
            .child(description_term().child(term))
            .child(description_details().child(details))
    }

    #[component]
    pub fn DescriptionListOverview() -> impl IntoElement {
        card()
            .w_full()
            .max_w(px(440.0))
            .child(
                card_header()
                    .child(card_title().child("Order A-1024"))
                    .child(card_description().child("Placed on Dec 12, 2026.")),
            )
            .child(
                card_content().child(
                    description_list()
                        .accessibility_label("Order details")
                        .child(
                            description_item()
                                .child(description_term().child("Status"))
                                .child(
                                    description_details().child(
                                        badge()
                                            .variant(BadgeVariant::Secondary)
                                            .child("Shipped"),
                                    ),
                                ),
                        )
                        .child(pair("Customer", "Ada Lovelace"))
                        .child(
                            description_item()
                                .child(description_term().child("Tracking"))
                                .child(description_details().child(tracking())),
                        )
                        .child(pair(
                            "Shipping address",
                            "12 St James's Square, London SW1Y 4LB, United Kingdom",
                        ))
                        .child(
                            description_item()
                                .child(description_term().child("Total"))
                                .child(
                                    description_details().child(
                                        text("$1,280.00")
                                            .font_weight(FontWeight::MEDIUM)
                                            .tabular_nums(),
                                    ),
                                ),
                        ),
                ),
            )
    }

    fn tracking() -> impl IntoElement {
        view()
            .w_full()
            .flex_row()
            .items_center()
            .gap_2()
            .child(
                text("1Z 999 AA1 0123 4567 84")
                    .min_w_0()
                    .flex_shrink_1()
                    .tabular_nums(),
            )
            .child(
                button()
                    .size(Size::Xs)
                    .variant(ButtonVariant::Ghost)
                    .icon(IconName::Copy)
                    .icon_only(true)
                    .accessibility_label("Copy tracking number")
                    .tooltip(tooltip().child("Copy tracking number")),
            )
    }
}

mod above {
    use nsh_core::{geometry::Axis, prelude::*};
    use nsh_ui::{
        description_details, description_item, description_list, description_term,
    };

    fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
        description_item()
            .child(description_term().child(term))
            .child(description_details().child(details))
    }

    #[component]
    pub fn DescriptionListAbove() -> impl IntoElement {
        description_list()
            .max_w(px(520.0))
            .orientation(Axis::Vertical)
            .columns(2u32)
            .accessibility_label("Profile")
            .child(pair("Name", "Ada Lovelace"))
            .child(pair("Role", "Analyst"))
            .child(pair("Email", "ada@example.com"))
            .child(pair("Phone", "+44 20 7946 0000"))
            .child(
                description_item()
                    .col_span(2)
                    .child(description_term().child("About"))
                    .child(description_details().child(
                        "Writes the notes that explain how the engine computes, \
                         and which numbers it can reach.",
                    )),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        Size, description_details, description_item, description_list,
        description_term,
    };

    fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
        description_item()
            .child(description_term().child(term))
            .child(description_details().child(details))
    }

    #[component]
    pub fn DescriptionListSizes() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_x_10()
            .gap_y_6()
            .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
                description_list()
                    .w_64()
                    .size(size)
                    .child(pair("Size", "2.4 MB"))
                    .child(pair("Modified", "Dec 1, 2026"))
            }))
    }
}

mod edgesBetweenRows {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        description_details, description_item, description_list, description_term,
    };

    const FILE: [(&str, &str); 4] = [
        ("Size", "2.4 MB"),
        ("Created", "Mar 12, 2026"),
        ("Modified", "Dec 1, 2026"),
        ("Owner", "Ada Lovelace"),
    ];

    #[component]
    pub fn DescriptionListEdgesBetweenRows() -> impl IntoElement {
        description_list()
            .max_w(px(440.0))
            .children(FILE.iter().enumerate().map(|(i, (term, details))| {
                description_item()
                    .border_color(move || theme().border)
                    .when(i + 1 < FILE.len(), |item| item.border_b_1().pb_3())
                    .child(description_term().child(*term))
                    .child(description_details().child(*details))
            }))
    }
}

mod plain {
    use nsh_core::prelude::*;
    use nsh_ui::{
        description_details, description_item, description_list, description_term,
    };

    const FILE: [(&str, &str); 4] = [
        ("Size", "2.4 MB"),
        ("Created", "Mar 12, 2026"),
        ("Modified", "Dec 1, 2026"),
        ("Owner", "Ada Lovelace"),
    ];

    fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
        description_item()
            .child(description_term().child(term))
            .child(description_details().child(details))
    }

    #[component]
    pub fn DescriptionListPlain() -> impl IntoElement {
        description_list()
            .w(px(280.0))
            .children(FILE.map(|(term, details)| pair(term, details)))
    }
}

mod dense {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ScopeTokens, description_details, description_item, description_list,
        description_term, theme_scope,
    };

    const FILE: [(&str, &str); 4] = [
        ("Size", "2.4 MB"),
        ("Created", "Mar 12, 2026"),
        ("Modified", "Dec 1, 2026"),
        ("Owner", "Ada Lovelace"),
    ];

    fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
        description_item()
            .child(description_term().child(term))
            .child(description_details().child(details))
    }

    #[component]
    pub fn DescriptionListDense() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("description-list-term-width", "80px")
                    .set("description-list-row-gap", "4px"),
            )
            .child(
                description_list()
                    .w(px(280.0))
                    .children(FILE.map(|(term, details)| pair(term, details))),
            )
    }
}
