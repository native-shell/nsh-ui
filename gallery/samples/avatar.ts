// Generated from `../pages/avatar.tsx` and `tests/samples/avatar.rs` by `website/scripts/samples.ts`.

export default {
  initials: {
    tsx: `import { View } from "nsh";
import { Icon } from "nsh-icon";
import { User } from "nsh-icon-lucide";
import { Avatar } from "nsh-ui";

export function AvatarInitials() {
  return (
    <View class="flex-row flex-wrap items-center justify-center gap-4">
      <Avatar name="Ada Lovelace" size="lg" />
      <Avatar name="Grace Hopper" size="lg" />
      <Avatar name="王小明" size="lg" />
      <Avatar
        name="Olivia Martin"
        src="https://invalid.example/olivia.png"
        size="lg"
      />
      <Avatar
        name="Support"
        size="lg"
        fallback={<Icon icon={User} size={20} />}
      />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  badges: {
    tsx: `import { View } from "nsh";
import { Avatar, AvatarBadge, Icon } from "nsh-ui";

const team = [
  {
    name: "Jason Lee",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/5518?s=144",
    online: true,
  },
  {
    name: "Sunli",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/20092316?s=144",
    online: true,
  },
  {
    name: "Floyd Wang",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/28998859?s=144",
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "Olivia Martin",
    role: "Support",
    photo: "https://invalid.example/olivia.png",
    online: true,
  },
];

export function AvatarBadges() {
  return (
    <View class="flex-row flex-wrap items-center justify-center gap-6">
      <Avatar name="Jason Lee" src={team[0].photo} size="lg">
        <AvatarBadge class="bg-green-600" />
      </Avatar>
      <Avatar name="Sunli" src={team[1].photo} size="lg">
        <AvatarBadge>
          <Icon name="check" />
        </AvatarBadge>
      </Avatar>
      <Avatar
        name="Floyd Wang"
        src={team[2].photo}
        size="md"
        class="border border-border"
      >
        <AvatarBadge class="bg-muted-foreground" />
      </Avatar>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  groups: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, AvatarGroup, AvatarGroupCount, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const team = [
  {
    name: "Jason Lee",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/5518?s=144",
    online: true,
  },
  {
    name: "Sunli",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/20092316?s=144",
    online: true,
  },
  {
    name: "Floyd Wang",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/28998859?s=144",
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "Olivia Martin",
    role: "Support",
    photo: "https://invalid.example/olivia.png",
    online: true,
  },
];

export function AvatarGroups() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <AvatarGroup
            size={size}
            limit={3}
            total={team.length}
            accessibilityLabel="Team"
            overflow={
              <AvatarGroupCount>
                <Text>{\`+\${team.length - 3}\`}</Text>
              </AvatarGroupCount>
            }
          >
            {team.map((m) => (
              <Avatar name={m.name} src={m.photo} />
            ))}
          </AvatarGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import { Avatar, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const team = [
  {
    name: "Jason Lee",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/5518?s=144",
    online: true,
  },
  {
    name: "Sunli",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/20092316?s=144",
    online: true,
  },
  {
    name: "Floyd Wang",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/28998859?s=144",
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "Olivia Martin",
    role: "Support",
    photo: "https://invalid.example/olivia.png",
    online: true,
  },
];

export function AvatarSizes() {
  return (
    <View class="flex-row flex-wrap items-end justify-center gap-4">
      {sizes.map((size) => (
        <Avatar name="Jason Lee" src={team[0].photo} size={size} />
      ))}
      <Avatar name="Jason Lee" src={team[0].photo} class="size-14" />
      {sizes.map((size) => (
        <Avatar name="Isabella Nguyen" size={size} />
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
        // A size of its own: the element's, over its \`size\`.
        .child(jason().w_14().h_14())
        .children(SIZES.map(|size| avatar().name("Isabella Nguyen").size(size)))
}`,
  },

  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Avatar,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  Badge,
} from "nsh-ui";

const team = [
  {
    name: "Jason Lee",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/5518?s=144",
    online: true,
  },
  {
    name: "Sunli",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/20092316?s=144",
    online: true,
  },
  {
    name: "Floyd Wang",
    role: "Maintainer",
    photo: "https://avatars.githubusercontent.com/u/28998859?s=144",
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "Olivia Martin",
    role: "Support",
    photo: "https://invalid.example/olivia.png",
    online: true,
  },
];

export function AvatarOverview() {
  return (
    <View class="w-full sm:max-w-[420px] gap-5">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-medium text-foreground">Team members</Text>
        <AvatarGroup
          limit={3}
          total={team.length}
          accessibilityLabel="Team"
          overflow={
            <AvatarGroupCount>
              <Text>{\`+\${team.length - 3}\`}</Text>
            </AvatarGroupCount>
          }
        >
          {team.map((m) => (
            <Avatar name={m.name} src={m.photo} />
          ))}
        </AvatarGroup>
      </View>
      {team.slice(0, 4).map((m) => (
        <View class="flex-row items-center gap-3">
          <Avatar
            name={m.name}
            src={m.photo}
            size="lg"
            class="border border-border"
            accessibilityLabel={\`\${m.name}, \${m.online ? "online" : "away"}\`}
          >
            <AvatarBadge
              class={m.online ? "bg-green-600" : "bg-muted-foreground"}
            />
          </Avatar>
          <View class="flex-1 gap-0.5">
            <Text class="text-sm font-medium text-foreground">{m.name}</Text>
            <Text class="text-xs text-muted-foreground">{m.role}</Text>
          </View>
          <Badge variant={m.online ? "secondary" : "outline"}>
            <Text>{m.online ? "Online" : "Away"}</Text>
          </Badge>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },
};
