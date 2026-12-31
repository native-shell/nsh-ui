//! The Empty page's examples.

samples! {
    overview: EmptyOverview,
    icon: EmptyIcon,
    avatars: EmptyAvatars,
    illustration: EmptyIllustration,
    noResults: EmptyNoResults,
    firstRun: EmptyFirstRun,
    missingPermission: EmptyMissingPermission,
    offline: EmptyOffline,
    bordered: EmptyBordered,
    filled: EmptyFilled,
    inCard: EmptyInCard,
    plain: EmptyPlain,
    dense: EmptyDense,
}

mod overview {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, IconName, Size, button, empty,
        empty_content, empty_description, empty_header, empty_media, empty_title,
        icon,
    };

    #[component]
    pub fn EmptyOverview() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::Archive)),
                    )
                    .child(empty_title().child("No projects yet"))
                    .child(empty_description().child(
                        "You haven't created any projects yet. Get started by \
                         creating your first project.",
                    )),
            )
            .child(
                empty_content()
                    .child(
                        view()
                            .flex_row()
                            .gap_2()
                            .child(
                                button()
                                    .icon(IconName::Plus)
                                    .child("Create project"),
                            )
                            .child(
                                button()
                                    .variant(ButtonVariant::Outline)
                                    .child("Import project"),
                            ),
                    )
                    .child(
                        button()
                            .variant(ButtonVariant::Link)
                            .size(Size::Sm)
                            .child("Learn more"),
                    ),
            )
    }
}

mod icon {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{
        EmptyMediaVariant, empty, empty_description, empty_header, empty_media,
        empty_title,
    };

    #[component]
    pub fn EmptyIcon() -> impl IntoElement {
        empty().child(
            empty_header()
                .child(
                    empty_media()
                        .variant(EmptyMediaVariant::Icon)
                        .child(icon(Lucide::Inbox).size(px(24.0))),
                )
                .child(empty_title().child("Inbox zero"))
                .child(empty_description().child("New messages show up here.")),
        )
    }
}

mod avatars {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, IconName, Size, avatar, avatar_group, button, empty,
        empty_content, empty_description, empty_header, empty_media, empty_title,
    };

    const TEAM: [&str; 3] = ["Sofia Davis", "Jackson Lee", "Isabella Nguyen"];

    #[component]
    pub fn EmptyAvatars() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media().child(
                            avatar_group()
                                .size(Size::Lg)
                                .accessibility_label("Team")
                                .children(TEAM.map(|name| avatar().name(name))),
                        ),
                    )
                    .child(empty_title().child("No one is here yet"))
                    .child(empty_description().child(
                        "Invite your team to work on this project together.",
                    )),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .icon(IconName::Plus)
                        .child("Invite members"),
                ),
            )
    }
}

mod illustration {
    use nsh_core::prelude::*;
    use nsh_ui::{
        empty, empty_description, empty_header, empty_image, empty_media,
        empty_title,
    };

    #[component]
    pub fn EmptyIllustration() -> impl IntoElement {
        empty().child(
            empty_header()
                .child(empty_media().child(empty_image().src(
                    "https://avatars.githubusercontent.com/u/348233833?s=192",
                )))
                .child(empty_title().child("No apps yet"))
                .child(
                    empty_description().child("The apps you build show up here."),
                ),
        )
    }
}

mod noResults {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, IconName, Size, button, empty,
        empty_content, empty_description, empty_header, empty_media, empty_title,
        icon,
    };

    #[component]
    pub fn EmptyNoResults() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::Search)),
                    )
                    .child(empty_title().child("No results for “acme”"))
                    .child(
                        empty_description().child(
                            "Check the spelling or try another search term.",
                        ),
                    ),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .child("Clear filters"),
                ),
            )
    }
}

mod firstRun {
    use nsh_core::prelude::*;
    use nsh_ui::{
        EmptyMediaVariant, IconName, Size, button, empty, empty_content,
        empty_description, empty_header, empty_media, empty_title, icon,
    };

    #[component]
    pub fn EmptyFirstRun() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::LayoutDashboard)),
                    )
                    .child(empty_title().child("Build your first dashboard"))
                    .child(empty_description().child(
                        "Dashboards gather the charts you check every day in one \
                         place.",
                    )),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .icon(IconName::Plus)
                        .child("Create dashboard"),
                ),
            )
    }
}

mod missingPermission {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, Size, button, empty, empty_content,
        empty_description, empty_header, empty_media, empty_title,
    };

    #[component]
    pub fn EmptyMissingPermission() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon(Lucide::Lock).size(px(24.0))),
                    )
                    .child(empty_title().child("You don't have access"))
                    .child(empty_description().child(
                        "Ask an owner of this project to share it with you.",
                    )),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .child("Request access"),
                ),
            )
    }
}

mod offline {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, Size, button, empty, empty_content,
        empty_description, empty_header, empty_media, empty_title,
    };

    #[component]
    pub fn EmptyOffline() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon(Lucide::CloudOff).size(px(24.0))),
                    )
                    .child(empty_title().child("You're offline"))
                    .child(
                        empty_description()
                            .child("Reconnect to see the latest activity."),
                    ),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Ghost)
                        .child("Try again"),
                ),
            )
    }
}

mod bordered {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, IconName, Size, button, empty,
        empty_content, empty_description, empty_header, empty_media, empty_title,
        icon,
    };

    #[component]
    pub fn EmptyBordered() -> impl IntoElement {
        empty()
            .border_1()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::Download)),
                    )
                    .child(empty_title().child("Drop files here"))
                    .child(
                        empty_description()
                            .child("Or choose them from your computer."),
                    ),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .child("Choose files"),
                ),
            )
    }
}

mod filled {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        EmptyMediaVariant, IconName, empty, empty_description, empty_header,
        empty_media, empty_title, icon,
    };

    #[component]
    pub fn EmptyFilled() -> impl IntoElement {
        empty()
            .border_1()
            .border_solid()
            .bg(move || theme().muted.opacity(0.5))
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::Tag)),
                    )
                    .child(empty_title().child("No labels"))
                    .child(
                        empty_description()
                            .child("Labels group issues across projects."),
                    ),
            )
    }
}

mod inCard {
    use nsh_core::prelude::*;
    use nsh_ui::{
        EmptyMediaVariant, IconName, card, card_content, card_description,
        card_header, card_title, empty, empty_description, empty_header,
        empty_media, empty_title, icon,
    };

    #[component]
    pub fn EmptyInCard() -> impl IntoElement {
        card()
            .w_full()
            .max_w(px(420.0))
            .child(
                card_header()
                    .child(card_title().child("Recent activity"))
                    .child(
                        card_description()
                            .child("What happened in this workspace."),
                    ),
            )
            .child(
                card_content().child(
                    empty().p_6().child(
                        empty_header()
                            .child(
                                empty_media()
                                    .variant(EmptyMediaVariant::Icon)
                                    .child(icon().name(IconName::Activity)),
                            )
                            .child(empty_title().child("Nothing yet"))
                            .child(
                                empty_description()
                                    .child("Activity shows up as your team works."),
                            ),
                    ),
                ),
            )
    }
}

mod plain {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, IconName, Size, button, empty,
        empty_content, empty_description, empty_header, empty_media, empty_title,
        icon,
    };

    #[component]
    pub fn EmptyPlain() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::User)),
                    )
                    .child(empty_title().child("No assignees"))
                    .child(
                        empty_description()
                            .child("Assign someone to track who owns this."),
                    ),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .child("Assign"),
                ),
            )
    }
}

mod dense {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ButtonVariant, EmptyMediaVariant, IconName, ScopeTokens, Size, button,
        empty, empty_content, empty_description, empty_header, empty_media,
        empty_title, icon, theme_scope,
    };

    fn panel_empty() -> impl IntoElement {
        empty()
            .child(
                empty_header()
                    .child(
                        empty_media()
                            .variant(EmptyMediaVariant::Icon)
                            .child(icon().name(IconName::User)),
                    )
                    .child(empty_title().child("No assignees"))
                    .child(
                        empty_description()
                            .child("Assign someone to track who owns this."),
                    ),
            )
            .child(
                empty_content().child(
                    button()
                        .size(Size::Sm)
                        .variant(ButtonVariant::Outline)
                        .child("Assign"),
                ),
            )
    }

    #[component]
    pub fn EmptyDense() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("empty-padding", "8px")
                    .set("empty-gap", "16px")
                    .set("empty-media-size", "32px")
                    .set("empty-media-icon-size", "16px")
                    .set("empty-title-font-size", "14px"),
            )
            .child(panel_empty())
    }
}
