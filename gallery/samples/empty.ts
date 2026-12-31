// Generated from `../pages/empty.tsx` and `tests/samples/empty.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyOverview() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="archive" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No projects yet</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>
            You haven't created any projects yet. Get started by creating your
            first project.
          </Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <View class="flex-row gap-2">
          <Button icon="plus">
            <Text>Create project</Text>
          </Button>
          <Button variant="outline">
            <Text>Import project</Text>
          </Button>
        </View>
        <Button variant="link" size="sm">
          <Text>Learn more</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
                    "You haven't created any projects yet. Get started by \\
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
}`,
  },

  icon: {
    tsx: `import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { Inbox } from "nsh-icon-lucide";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyIcon() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={Inbox} size={24} />
        </EmptyMedia>
        <EmptyTitle>
          <Text>Inbox zero</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>New messages show up here.</Text>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  avatars: {
    tsx: `import { Text } from "nsh";
import {
  Avatar,
  AvatarGroup,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

const team = ["Sofia Davis", "Jackson Lee", "Isabella Nguyen"];

export function EmptyAvatars() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <AvatarGroup size="lg" accessibilityLabel="Team">
            {team.map((name) => (
              <Avatar name={name} />
            ))}
          </AvatarGroup>
        </EmptyMedia>
        <EmptyTitle>
          <Text>No one is here yet</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Invite your team to work on this project together.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline" icon="plus">
          <Text>Invite members</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  illustration: {
    tsx: `import { Text } from "nsh";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyImage,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyIllustration() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <EmptyImage src="https://avatars.githubusercontent.com/u/348233833?s=192" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No apps yet</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>The apps you build show up here.</Text>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  noResults: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyNoResults() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="search" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No results for “acme”</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Check the spelling or try another search term.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Clear filters</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  firstRun: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyFirstRun() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="layout-dashboard" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>Build your first dashboard</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>
            Dashboards gather the charts you check every day in one place.
          </Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" icon="plus">
          <Text>Create dashboard</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
                    "Dashboards gather the charts you check every day in one \\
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
}`,
  },

  missingPermission: {
    tsx: `import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { Lock } from "nsh-icon-lucide";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyMissingPermission() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={Lock} size={24} />
        </EmptyMedia>
        <EmptyTitle>
          <Text>You don't have access</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Ask an owner of this project to share it with you.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Request access</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  offline: {
    tsx: `import { Text } from "nsh";
import { Icon } from "nsh-icon";
import { CloudOff } from "nsh-icon-lucide";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "nsh-ui";

export function EmptyOffline() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={CloudOff} size={24} />
        </EmptyMedia>
        <EmptyTitle>
          <Text>You're offline</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Reconnect to see the latest activity.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="ghost">
          <Text>Try again</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  bordered: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyBordered() {
  return (
    <Empty class="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="download" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>Drop files here</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Or choose them from your computer.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Choose files</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  filled: {
    tsx: `import { Text } from "nsh";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyFilled() {
  return (
    <Empty class="border border-solid bg-muted/50">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="tag" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No labels</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Labels group issues across projects.</Text>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  inCard: {
    tsx: `import { Text } from "nsh";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyInCard() {
  return (
    <Card class="w-full sm:max-w-[420px]">
      <CardHeader>
        <CardTitle>
          <Text>Recent activity</Text>
        </CardTitle>
        <CardDescription>
          <Text>What happened in this workspace.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Empty class="p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="activity" />
            </EmptyMedia>
            <EmptyTitle>
              <Text>Nothing yet</Text>
            </EmptyTitle>
            <EmptyDescription>
              <Text>Activity shows up as your team works.</Text>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    </Card>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  plain: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
} from "nsh-ui";

export function EmptyPlain() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="user" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No assignees</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Assign someone to track who owns this.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Assign</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  dense: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
  ThemeScope,
} from "nsh-ui";

function PanelEmpty() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="user" />
        </EmptyMedia>
        <EmptyTitle>
          <Text>No assignees</Text>
        </EmptyTitle>
        <EmptyDescription>
          <Text>Assign someone to track who owns this.</Text>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm" variant="outline">
          <Text>Assign</Text>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function EmptyDense() {
  return (
    <ThemeScope
      tokens={{
        "empty-padding": "8px",
        "empty-gap": "16px",
        "empty-media-size": "32px",
        "empty-media-icon-size": "16px",
        "empty-title-font-size": "14px",
      }}
    >
      <PanelEmpty />
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },
};
