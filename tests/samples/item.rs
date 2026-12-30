//! The Item page's examples.

samples! {
    overview: ItemOverview,
    variants: ItemVariants,
    sizes: ItemSizes,
    icon: ItemIcon,
    avatar: ItemAvatar,
    image: ItemImage,
    people: ItemPeople,
    settings: ItemSettings,
    headerFooter: ItemHeaderFooter,
    plain: ItemPlain,
    dense: ItemDense,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, ItemMediaVariant, ItemVariant, Size, button, icon,
        item, item_actions, item_content, item_description, item_media, item_title,
    };

    #[component]
    pub fn ItemOverview() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(480.0))
            .gap_4()
            .self_center()
            .child(
                item()
                    .variant(ItemVariant::Outline)
                    .child(
                        item_content()
                            .child(item_title().child("Basic item"))
                            .child(item_description().child(
                                "A simple item with a title and a description.",
                            )),
                    )
                    .child(
                        item_actions().child(
                            button()
                                .variant(ButtonVariant::Outline)
                                .size(Size::Sm)
                                .child("Action"),
                        ),
                    ),
            )
            .child(
                item()
                    .variant(ItemVariant::Outline)
                    .size(Size::Sm)
                    .child(
                        item_media()
                            .variant(ItemMediaVariant::Icon)
                            .child(icon().name(IconName::CircleCheck)),
                    )
                    .child(item_content().child(
                        item_title().child("Your profile has been verified."),
                    ))
                    .child(
                        item_actions().child(
                            button()
                                .variant(ButtonVariant::Ghost)
                                .size(Size::Sm)
                                .icon_only(true)
                                .icon(IconName::ChevronRight)
                                .accessibility_label("Open profile"),
                        ),
                    ),
            )
    }
}

mod variants {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, ItemVariant, Size, button, item, item_actions, item_content,
        item_description, item_title,
    };

    const VARIANTS: [(ItemVariant, &str); 3] = [
        (ItemVariant::Default, "default"),
        (ItemVariant::Outline, "outline"),
        (ItemVariant::Muted, "muted"),
    ];

    #[component]
    pub fn ItemVariants() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(560.0))
            .gap_3()
            .self_center()
            .children(VARIANTS.map(|(variant, name)| {
                item()
                .variant(variant)
                .child(
                    item_content()
                        .child(item_title().child(format!("variant=\"{name}\"")))
                        .child(item_description().child(
                            "Two-factor authentication: verify it is you with a \
                                 code from your phone.",
                        )),
                )
                .child(
                    item_actions().child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .size(Size::Sm)
                            .child("Enable"),
                    ),
                )
            }))
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, ItemVariant, Size, button, icon, item,
        item_actions, item_content, item_description, item_media, item_title,
    };

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    #[component]
    pub fn ItemSizes() -> impl IntoElement {
        view()
            .w_full()
            .max_w(px(480.0))
            .gap_3()
            .self_center()
            .children(SIZES.map(|size| {
                item()
                    .variant(ItemVariant::Outline)
                    .size(size)
                    .child(item_media().child(icon().name(IconName::Settings)))
                    .child(
                        item_content()
                            .child(
                                item_title()
                                    .child(format!("size=\"{}\"", size.as_str())),
                            )
                            .child(
                                item_description()
                                    .child("Padding, gap, text and icons by size."),
                            ),
                    )
                    .child(
                        item_actions().child(
                            button()
                                .variant(ButtonVariant::Outline)
                                .size(size)
                                .child("Edit"),
                        ),
                    )
            }))
    }
}

mod icon {
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, ItemMediaVariant, ItemVariant, icon, item, item_content,
        item_description, item_media, item_title,
    };

    #[component]
    pub fn ItemIcon() -> impl IntoElement {
        item()
            .variant(ItemVariant::Outline)
            .child(
                item_media()
                    .variant(ItemMediaVariant::Icon)
                    .child(icon().name(IconName::Download)),
            )
            .child(
                item_content()
                    .child(item_title().child("Report.pdf"))
                    .child(item_description().child("2.4 MB, added yesterday")),
            )
    }
}

mod avatar {
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, ItemVariant, avatar, badge, item, item_content,
        item_description, item_media, item_title,
    };

    #[component]
    pub fn ItemAvatar() -> impl IntoElement {
        item()
            .variant(ItemVariant::Outline)
            .child(item_media().child(avatar().name("Sofia Davis")))
            .child(
                item_content()
                    .child(item_title().child("Sofia Davis").child(
                        badge().variant(BadgeVariant::Secondary).child("Owner"),
                    ))
                    .child(item_description().child("sofia@example.com")),
            )
    }
}

mod image {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ItemMediaVariant, ItemVariant, item, item_content, item_description,
        item_media, item_title,
    };

    #[component]
    pub fn ItemImage() -> impl IntoElement {
        item()
            .variant(ItemVariant::Outline)
            .child(
                item_media()
                    .variant(ItemMediaVariant::Image)
                    .child(view().size_full().bg(move || theme().primary)),
            )
            .child(
                item_content()
                    .child(item_title().child("Midnight blue"))
                    .child(
                        item_description()
                            .child("A cover in the theme's primary color."),
                    ),
            )
    }
}

mod people {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, Size, avatar, button, item, item_actions,
        item_content, item_description, item_group, item_media, item_title,
        separator,
    };

    const PEOPLE: [(&str, &str); 3] = [
        ("Sofia Davis", "sofia@example.com"),
        ("Jackson Lee", "jackson@example.com"),
        ("Isabella Nguyen", "isabella@example.com"),
    ];

    fn person(name: &'static str, email: &'static str) -> impl IntoElement {
        item()
            .size(Size::Sm)
            .child(item_media().child(avatar().name(name).size(Size::Sm)))
            .child(
                item_content()
                    .child(item_title().child(name))
                    .child(item_description().child(email)),
            )
            .child(
                item_actions().child(
                    button()
                        .variant(ButtonVariant::Ghost)
                        .size(Size::Sm)
                        .icon_only(true)
                        .icon(IconName::Ellipsis)
                        .accessibility_label(format!("More for {name}")),
                ),
            )
    }

    #[component]
    pub fn ItemPeople() -> impl IntoElement {
        item_group()
            .rounded_md()
            .border_1()
            .border_color(move || theme().border)
            .accessibility_label("People")
            .children(PEOPLE.into_iter().enumerate().flat_map(
                |(i, (name, email))| {
                    let line = (i > 0).then(|| separator().into_element());
                    line.into_iter().chain([person(name, email).into_element()])
                },
            ))
    }
}

mod settings {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, ItemMediaVariant, Size, icon, item, item_actions, item_content,
        item_description, item_group, item_media, item_title, separator, switch,
    };

    fn setting(
        glyph: IconName,
        title: &'static str,
        description: &'static str,
        on: Signal<bool>,
    ) -> impl IntoElement {
        item()
            .size(Size::Sm)
            .child(
                item_media()
                    .variant(ItemMediaVariant::Icon)
                    .child(icon().name(glyph)),
            )
            .child(
                item_content()
                    .child(item_title().child(title))
                    .child(item_description().child(description)),
            )
            .child(
                item_actions().child(
                    switch()
                        .accessibility_label(title)
                        .checked(on)
                        .on_change(move |checked: &bool| on.set(*checked)),
                ),
            )
    }

    #[component]
    pub fn ItemSettings() -> impl IntoElement {
        let updates = signal(true);
        let previews = signal(false);
        item_group()
            .rounded_md()
            .border_1()
            .border_color(move || theme().border)
            .accessibility_label("Settings")
            .child(setting(
                IconName::Download,
                "Automatic updates",
                "Download and install updates when they are out.",
                updates,
            ))
            .child(separator())
            .child(setting(
                IconName::Eye,
                "Show previews",
                "Show a message's first lines in notifications.",
                previews,
            ))
    }
}

mod headerFooter {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        BadgeVariant, ButtonVariant, IconName, ItemMediaVariant, ItemVariant, Size,
        badge, button, icon, item, item_actions, item_content, item_description,
        item_footer, item_header, item_media, item_title,
    };

    #[component]
    pub fn ItemHeaderFooter() -> impl IntoElement {
        view().w_full().max_w(px(480.0)).self_center().child(
            item()
                .variant(ItemVariant::Outline)
                .child(
                    item_header()
                        .child(
                            text("Deployment")
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        )
                        .child(
                            badge()
                                .variant(BadgeVariant::Outline)
                                .child("Production"),
                        ),
                )
                .child(
                    item_media()
                        .variant(ItemMediaVariant::Icon)
                        .child(icon().name(IconName::Activity)),
                )
                .child(
                    item_content()
                        .child(item_title().child("Build 1.4.2"))
                        .child(item_description().child("Ready in 48 seconds.")),
                )
                .child(
                    item_actions().child(
                        button()
                            .variant(ButtonVariant::Outline)
                            .size(Size::Sm)
                            .child("Logs"),
                    ),
                )
                .child(
                    item_footer()
                        .child(
                            text("Deployed 2 hours ago")
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        )
                        .child(
                            button()
                                .variant(ButtonVariant::Link)
                                .size(Size::Sm)
                                .child("Roll back"),
                        ),
                ),
        )
    }
}

mod plain {
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, ItemMediaVariant, ItemVariant, icon, item, item_content,
        item_description, item_media, item_title,
    };

    #[component]
    pub fn ItemPlain() -> impl IntoElement {
        item()
            .variant(ItemVariant::Muted)
            .child(
                item_media()
                    .variant(ItemMediaVariant::Icon)
                    .child(icon().name(IconName::User)),
            )
            .child(
                item_content().child(item_title().child("Account")).child(
                    item_description().child("Your name, email and password."),
                ),
            )
    }
}

mod dense {
    use nsh_core::prelude::*;
    use nsh_ui::{
        IconName, ItemMediaVariant, ItemVariant, ScopeTokens, icon, item,
        item_content, item_description, item_media, item_title, theme_scope,
    };

    #[component]
    pub fn ItemDense() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("item-padding-y-md", "8px")
                    .set("item-gap-md", "8px")
                    .set("item-media-size", "24px")
                    .set("item-media-icon-size", "14px"),
            )
            .child(
                item()
                    .variant(ItemVariant::Muted)
                    .child(
                        item_media()
                            .variant(ItemMediaVariant::Icon)
                            .child(icon().name(IconName::User)),
                    )
                    .child(
                        item_content().child(item_title().child("Account")).child(
                            item_description()
                                .child("Your name, email and password."),
                        ),
                    ),
            )
    }
}
