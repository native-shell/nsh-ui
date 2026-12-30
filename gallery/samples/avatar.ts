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

function portrait(backdrop: string, skin: string, shirt: string): string {
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="\${backdrop}"/><circle cx="32" cy="26" r="12" fill="\${skin}"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21z" fill="\${shirt}"/></svg>\`;
  return \`data:image/svg+xml;utf8,\${encodeURIComponent(svg)}\`;
}

const team = [
  {
    name: "Sofia Davis",
    role: "Design lead",
    photo: portrait("#c7d2fe", "#f2c9a0", "#4f46e5"),
    online: true,
  },
  {
    name: "Jackson Lee",
    role: "Engineer",
    photo: portrait("#bbf7d0", "#d9a27a", "#15803d"),
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "William Kim",
    role: "Engineer",
    photo: portrait("#fde68a", "#8d5a3b", "#b45309"),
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
      <Avatar name="Sofia Davis" src={team[0].photo} size="lg">
        <AvatarBadge class="bg-green-600" />
      </Avatar>
      <Avatar name="Jackson Lee" src={team[1].photo} size="lg">
        <AvatarBadge>
          <Icon name="check" />
        </AvatarBadge>
      </Avatar>
      <Avatar name="William Kim" src={team[3].photo} size="md">
        <AvatarBadge class="bg-muted-foreground" />
      </Avatar>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::{element::palette, prelude::*};
use nsh_ui::{IconName, Size, avatar, avatar_badge, icon};

/// A portrait as an image's source: a \`data:\` URI of its SVG.
fn portrait(backdrop: &str, skin: &str, shirt: &str) -> String {
    let svg = format!(
        "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 64 64\\">\\
         <rect width=\\"64\\" height=\\"64\\" fill=\\"{backdrop}\\"/>\\
         <circle cx=\\"32\\" cy=\\"26\\" r=\\"12\\" fill=\\"{skin}\\"/>\\
         <path d=\\"M10 64c2-14 11-21 22-21s20 7 22 21z\\" \\
         fill=\\"{shirt}\\"/></svg>"
    );
    let mut uri = String::from("data:image/svg+xml;utf8,");
    for byte in svg.bytes() {
        match byte {
            b'a'..=b'z' | b'A'..=b'Z' | b'0'..=b'9' | b'-' | b'.' => {
                uri.push(byte.into());
            }
            _ => uri.push_str(&format!("%{byte:02X}")),
        }
    }
    uri
}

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
                .name("Sofia Davis")
                .src(portrait("#c7d2fe", "#f2c9a0", "#4f46e5"))
                .size(Size::Lg)
                .child(avatar_badge().bg(palette::GREEN.shade(600))),
        )
        .child(
            avatar()
                .name("Jackson Lee")
                .src(portrait("#bbf7d0", "#d9a27a", "#15803d"))
                .size(Size::Lg)
                .child(avatar_badge().child(icon().name(IconName::Check))),
        )
        .child(
            avatar()
                .name("William Kim")
                .src(portrait("#fde68a", "#8d5a3b", "#b45309"))
                .size(Size::Md)
                .child(avatar_badge().bg(move || theme().muted_foreground)),
        )
}`,
  },

  groups: {
    tsx: `import { Text, View } from "nsh";
import { Avatar, AvatarGroup, AvatarGroupCount, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

function portrait(backdrop: string, skin: string, shirt: string): string {
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="\${backdrop}"/><circle cx="32" cy="26" r="12" fill="\${skin}"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21z" fill="\${shirt}"/></svg>\`;
  return \`data:image/svg+xml;utf8,\${encodeURIComponent(svg)}\`;
}

const team = [
  {
    name: "Sofia Davis",
    role: "Design lead",
    photo: portrait("#c7d2fe", "#f2c9a0", "#4f46e5"),
    online: true,
  },
  {
    name: "Jackson Lee",
    role: "Engineer",
    photo: portrait("#bbf7d0", "#d9a27a", "#15803d"),
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "William Kim",
    role: "Engineer",
    photo: portrait("#fde68a", "#8d5a3b", "#b45309"),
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

const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

const SHOWN: usize = 3;

struct Member {
    name: &'static str,
    photo: Option<String>,
}

/// A portrait as an image's source: a \`data:\` URI of its SVG.
fn portrait(backdrop: &str, skin: &str, shirt: &str) -> String {
    let svg = format!(
        "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 64 64\\">\\
         <rect width=\\"64\\" height=\\"64\\" fill=\\"{backdrop}\\"/>\\
         <circle cx=\\"32\\" cy=\\"26\\" r=\\"12\\" fill=\\"{skin}\\"/>\\
         <path d=\\"M10 64c2-14 11-21 22-21s20 7 22 21z\\" \\
         fill=\\"{shirt}\\"/></svg>"
    );
    let mut uri = String::from("data:image/svg+xml;utf8,");
    for byte in svg.bytes() {
        match byte {
            b'a'..=b'z' | b'A'..=b'Z' | b'0'..=b'9' | b'-' | b'.' => {
                uri.push(byte.into());
            }
            _ => uri.push_str(&format!("%{byte:02X}")),
        }
    }
    uri
}

fn team() -> [Member; 5] {
    [
        Member {
            name: "Sofia Davis",
            photo: Some(portrait("#c7d2fe", "#f2c9a0", "#4f46e5")),
        },
        Member {
            name: "Jackson Lee",
            photo: Some(portrait("#bbf7d0", "#d9a27a", "#15803d")),
        },
        Member {
            name: "Isabella Nguyen",
            photo: None,
        },
        Member {
            name: "William Kim",
            photo: Some(portrait("#fde68a", "#8d5a3b", "#b45309")),
        },
        Member {
            name: "Olivia Martin",
            photo: Some("https://invalid.example/olivia.png".into()),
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

function portrait(backdrop: string, skin: string, shirt: string): string {
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="\${backdrop}"/><circle cx="32" cy="26" r="12" fill="\${skin}"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21z" fill="\${shirt}"/></svg>\`;
  return \`data:image/svg+xml;utf8,\${encodeURIComponent(svg)}\`;
}

const team = [
  {
    name: "Sofia Davis",
    role: "Design lead",
    photo: portrait("#c7d2fe", "#f2c9a0", "#4f46e5"),
    online: true,
  },
  {
    name: "Jackson Lee",
    role: "Engineer",
    photo: portrait("#bbf7d0", "#d9a27a", "#15803d"),
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "William Kim",
    role: "Engineer",
    photo: portrait("#fde68a", "#8d5a3b", "#b45309"),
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
        <Avatar name="Sofia Davis" src={team[0].photo} size={size} />
      ))}
      <Avatar name="Sofia Davis" src={team[0].photo} class="size-14" />
      {sizes.map((size) => (
        <Avatar name="Isabella Nguyen" size={size} />
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, avatar};

const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

/// A portrait as an image's source: a \`data:\` URI of its SVG.
fn portrait(backdrop: &str, skin: &str, shirt: &str) -> String {
    let svg = format!(
        "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 64 64\\">\\
         <rect width=\\"64\\" height=\\"64\\" fill=\\"{backdrop}\\"/>\\
         <circle cx=\\"32\\" cy=\\"26\\" r=\\"12\\" fill=\\"{skin}\\"/>\\
         <path d=\\"M10 64c2-14 11-21 22-21s20 7 22 21z\\" \\
         fill=\\"{shirt}\\"/></svg>"
    );
    let mut uri = String::from("data:image/svg+xml;utf8,");
    for byte in svg.bytes() {
        match byte {
            b'a'..=b'z' | b'A'..=b'Z' | b'0'..=b'9' | b'-' | b'.' => {
                uri.push(byte.into());
            }
            _ => uri.push_str(&format!("%{byte:02X}")),
        }
    }
    uri
}

#[component]
pub fn AvatarSizes() -> impl IntoElement {
    let sofia = || {
        avatar()
            .name("Sofia Davis")
            .src(portrait("#c7d2fe", "#f2c9a0", "#4f46e5"))
    };
    view()
        .flex_row()
        .flex_wrap()
        .items_end()
        .justify_center()
        .gap_4()
        .children(SIZES.map(|size| sofia().size(size)))
        // A size of its own: the element's, over its \`size\`.
        .child(sofia().w_14().h_14())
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

function portrait(backdrop: string, skin: string, shirt: string): string {
  const svg = \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="\${backdrop}"/><circle cx="32" cy="26" r="12" fill="\${skin}"/><path d="M10 64c2-14 11-21 22-21s20 7 22 21z" fill="\${shirt}"/></svg>\`;
  return \`data:image/svg+xml;utf8,\${encodeURIComponent(svg)}\`;
}

const team = [
  {
    name: "Sofia Davis",
    role: "Design lead",
    photo: portrait("#c7d2fe", "#f2c9a0", "#4f46e5"),
    online: true,
  },
  {
    name: "Jackson Lee",
    role: "Engineer",
    photo: portrait("#bbf7d0", "#d9a27a", "#15803d"),
    online: true,
  },
  {
    name: "Isabella Nguyen",
    role: "Product manager",
    photo: undefined,
    online: false,
  },
  {
    name: "William Kim",
    role: "Engineer",
    photo: portrait("#fde68a", "#8d5a3b", "#b45309"),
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

const SHOWN: usize = 3;

struct Member {
    name: &'static str,
    role: &'static str,
    photo: Option<String>,
    online: bool,
}

/// A portrait as an image's source: a \`data:\` URI of its SVG.
fn portrait(backdrop: &str, skin: &str, shirt: &str) -> String {
    let svg = format!(
        "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 64 64\\">\\
         <rect width=\\"64\\" height=\\"64\\" fill=\\"{backdrop}\\"/>\\
         <circle cx=\\"32\\" cy=\\"26\\" r=\\"12\\" fill=\\"{skin}\\"/>\\
         <path d=\\"M10 64c2-14 11-21 22-21s20 7 22 21z\\" \\
         fill=\\"{shirt}\\"/></svg>"
    );
    let mut uri = String::from("data:image/svg+xml;utf8,");
    for byte in svg.bytes() {
        match byte {
            b'a'..=b'z' | b'A'..=b'Z' | b'0'..=b'9' | b'-' | b'.' => {
                uri.push(byte.into());
            }
            _ => uri.push_str(&format!("%{byte:02X}")),
        }
    }
    uri
}

fn team() -> [Member; 5] {
    [
        Member {
            name: "Sofia Davis",
            role: "Design lead",
            photo: Some(portrait("#c7d2fe", "#f2c9a0", "#4f46e5")),
            online: true,
        },
        Member {
            name: "Jackson Lee",
            role: "Engineer",
            photo: Some(portrait("#bbf7d0", "#d9a27a", "#15803d")),
            online: true,
        },
        Member {
            name: "Isabella Nguyen",
            role: "Product manager",
            photo: None,
            online: false,
        },
        Member {
            name: "William Kim",
            role: "Engineer",
            photo: Some(portrait("#fde68a", "#8d5a3b", "#b45309")),
            online: false,
        },
        Member {
            name: "Olivia Martin",
            role: "Support",
            photo: Some("https://invalid.example/olivia.png".into()),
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
                            avatar()
                                .name(m.name)
                                .src(m.photo.clone().map(Into::into))
                        })),
                ),
        )
        .children(team.into_iter().take(4).map(row))
}`,
  },
};
