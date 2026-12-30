//! The Avatar page's examples.

samples! {
    initials: AvatarInitials,
    badges: AvatarBadges,
    groups: AvatarGroups,
    sizes: AvatarSizes,
    overview: AvatarOverview,
}

mod initials {
    use nsh_core::prelude::*;
    use nsh_icon::icon;
    use nsh_icon_lucide::Lucide;
    use nsh_ui::{Size, avatar};

    #[component]
    pub fn AvatarInitials() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .justify_center()
            .gap_4()
            .child(avatar().name("Ada Lovelace").size(Size::Lg))
            .child(avatar().name("Grace Hopper").size(Size::Lg))
            .child(avatar().name("王小明").size(Size::Lg))
            .child(
                avatar()
                    .name("Olivia Martin")
                    .src("https://invalid.example/olivia.png")
                    .size(Size::Lg),
            )
            .child(
                avatar()
                    .name("Support")
                    .size(Size::Lg)
                    .fallback(icon(Lucide::User).size(px(20.0))),
            )
    }
}

mod badges {
    use nsh_base::theme;
    use nsh_core::{element::palette, prelude::*};
    use nsh_ui::{IconName, Size, avatar, avatar_badge, icon};

    /// Jason's picture on GitHub.
    const JASON: &str = "https://avatars.githubusercontent.com/u/5518?s=144";

    /// Sunli's picture on GitHub.
    const SUNLI: &str = "https://avatars.githubusercontent.com/u/20092316?s=144";

    /// Floyd's picture on GitHub.
    const FLOYD: &str = "https://avatars.githubusercontent.com/u/28998859?s=144";

    #[component]
    pub fn AvatarBadges() -> impl IntoElement {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .justify_center()
            .gap_6()
            .child(
                avatar()
                    .name("Jason Lee")
                    .src(JASON)
                    .size(Size::Lg)
                    .child(avatar_badge().bg(palette::GREEN.shade(600))),
            )
            .child(
                avatar()
                    .name("Sunli")
                    .src(SUNLI)
                    .size(Size::Lg)
                    .child(avatar_badge().child(icon().name(IconName::Check))),
            )
            .child(
                avatar()
                    .name("Floyd Wang")
                    .src(FLOYD)
                    .size(Size::Md)
                    .border_1()
                    .border_color(move || theme().border)
                    .child(avatar_badge().bg(move || theme().muted_foreground)),
            )
    }
}

mod groups {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, avatar, avatar_group, avatar_group_count};

    /// Jason's picture on GitHub.
    const JASON: &str = "https://avatars.githubusercontent.com/u/5518?s=144";

    /// Sunli's picture on GitHub.
    const SUNLI: &str = "https://avatars.githubusercontent.com/u/20092316?s=144";

    /// Floyd's picture on GitHub.
    const FLOYD: &str = "https://avatars.githubusercontent.com/u/28998859?s=144";

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    const SHOWN: usize = 3;

    struct Member {
        name: &'static str,
        photo: Option<&'static str>,
    }

    fn team() -> [Member; 5] {
        [
            Member {
                name: "Jason Lee",
                photo: Some(JASON),
            },
            Member {
                name: "Sunli",
                photo: Some(SUNLI),
            },
            Member {
                name: "Floyd Wang",
                photo: Some(FLOYD),
            },
            Member {
                name: "Isabella Nguyen",
                photo: None,
            },
            Member {
                name: "Olivia Martin",
                photo: Some("https://invalid.example/olivia.png"),
            },
        ]
    }

    #[component]
    pub fn AvatarGroups() -> impl IntoElement {
        view().gap_4().children(SIZES.map(|size| {
            let team = team();
            let more = team.len() - SHOWN;
            view().flex_row().flex_wrap().items_center().gap_3().child(
                avatar_group()
                    .size(size)
                    .limit(SHOWN as u32)
                    .total(team.len() as u32)
                    .accessibility_label("Team")
                    .overflow(avatar_group_count().child(format!("+{more}")))
                    .children(team.map(|m| {
                        avatar().name(m.name).src(m.photo.map(Into::into))
                    })),
            )
        }))
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{Size, avatar};

    /// Jason's picture on GitHub.
    const JASON: &str = "https://avatars.githubusercontent.com/u/5518?s=144";

    const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

    #[component]
    pub fn AvatarSizes() -> impl IntoElement {
        let jason = || avatar().name("Jason Lee").src(JASON);
        view()
            .flex_row()
            .flex_wrap()
            .items_end()
            .justify_center()
            .gap_4()
            .children(SIZES.map(|size| jason().size(size)))
            // A size of its own: the element's, over its `size`.
            .child(jason().w_14().h_14())
            .children(SIZES.map(|size| avatar().name("Isabella Nguyen").size(size)))
    }
}

mod overview {
    use nsh_base::theme;
    use nsh_core::{element::palette, prelude::*};
    use nsh_ui::{
        BadgeVariant, Size, avatar, avatar_badge, avatar_group, avatar_group_count,
        badge,
    };

    /// Jason's picture on GitHub.
    const JASON: &str = "https://avatars.githubusercontent.com/u/5518?s=144";

    /// Sunli's picture on GitHub.
    const SUNLI: &str = "https://avatars.githubusercontent.com/u/20092316?s=144";

    /// Floyd's picture on GitHub.
    const FLOYD: &str = "https://avatars.githubusercontent.com/u/28998859?s=144";

    const SHOWN: usize = 3;

    struct Member {
        name: &'static str,
        role: &'static str,
        photo: Option<&'static str>,
        online: bool,
    }

    fn team() -> [Member; 5] {
        [
            Member {
                name: "Jason Lee",
                role: "Maintainer",
                photo: Some(JASON),
                online: true,
            },
            Member {
                name: "Sunli",
                role: "Maintainer",
                photo: Some(SUNLI),
                online: true,
            },
            Member {
                name: "Floyd Wang",
                role: "Maintainer",
                photo: Some(FLOYD),
                online: true,
            },
            Member {
                name: "Isabella Nguyen",
                role: "Product manager",
                photo: None,
                online: false,
            },
            Member {
                name: "Olivia Martin",
                role: "Support",
                photo: Some("https://invalid.example/olivia.png"),
                online: true,
            },
        ]
    }

    fn row(m: Member) -> impl IntoElement {
        let (status, variant) = if m.online {
            ("Online", BadgeVariant::Secondary)
        } else {
            ("Away", BadgeVariant::Outline)
        };
        view()
            .flex_row()
            .items_center()
            .gap_3()
            .child(
                avatar()
                    .name(m.name)
                    .src(m.photo.map(Into::into))
                    .size(Size::Lg)
                    .border_1()
                    .border_color(move || theme().border)
                    .accessibility_label(format!(
                        "{}, {}",
                        m.name,
                        status.to_lowercase()
                    ))
                    .child(avatar_badge().bg(move || {
                        if m.online {
                            palette::GREEN.shade(600).into()
                        } else {
                            theme().muted_foreground
                        }
                    })),
            )
            .child(
                view()
                    .flex_1()
                    .gap_0p5()
                    .child(
                        text(m.name)
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        text(m.role)
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    ),
            )
            .child(badge().variant(variant).child(status))
    }

    #[component]
    pub fn AvatarOverview() -> impl IntoElement {
        let team = team();
        let more = team.len() - SHOWN;
        view()
            .w_full()
            .max_w(px(420.0))
            .gap_5()
            .child(
                view()
                    .flex_row()
                    .items_center()
                    .justify_between()
                    .child(
                        text("Team members")
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(move || theme().foreground),
                    )
                    .child(
                        avatar_group()
                            .limit(SHOWN as u32)
                            .total(team.len() as u32)
                            .accessibility_label("Team")
                            .overflow(
                                avatar_group_count().child(format!("+{more}")),
                            )
                            .children(team.iter().map(|m| {
                                avatar().name(m.name).src(m.photo.map(Into::into))
                            })),
                    ),
            )
            .children(team.into_iter().take(4).map(row))
    }
}
