// Generated from `../pages/item.tsx` and `tests/samples/item.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Icon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

export function ItemOverview() {
  return (
    <View class="w-full sm:max-w-[480px] sm:gap-4 self-center">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>
            <Text>Basic item</Text>
          </ItemTitle>
          <ItemDescription>
            <Text>A simple item with a title and a description.</Text>
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            <Text>Action</Text>
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <Icon name="circle-check" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Text>Your profile has been verified.</Text>
          </ItemTitle>
        </ItemContent>
        <ItemActions>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="chevron-right"
            accessibilityLabel="Open profile"
          />
        </ItemActions>
      </Item>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  variants: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "nsh-ui";

export function ItemVariants() {
  return (
    <View class="w-full sm:max-w-[560px] gap-3 self-center">
      {(["default", "outline", "muted"] as const).map((variant) => (
        <Item variant={variant}>
          <ItemContent>
            <ItemTitle>
              <Text>{\`variant="\${variant}"\`}</Text>
            </ItemTitle>
            <ItemDescription>
              <Text>
                Two-factor authentication: verify it is you with a code from
                your phone.
              </Text>
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              <Text>Enable</Text>
            </Button>
          </ItemActions>
        </Item>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
                    .child(item_title().child(format!("variant=\\"{name}\\"")))
                    .child(item_description().child(
                        "Two-factor authentication: verify it is you with a \\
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
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Icon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

const sizes = ["xs", "sm", "md", "lg"] as const;

export function ItemSizes() {
  return (
    <View class="w-full sm:max-w-[480px] gap-3 self-center">
      {sizes.map((size) => (
        <Item variant="outline" size={size}>
          <ItemMedia>
            <Icon name="settings" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              <Text>{\`size="\${size}"\`}</Text>
            </ItemTitle>
            <ItemDescription>
              <Text>Padding, gap, text and icons by size.</Text>
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size={size}>
              <Text>Edit</Text>
            </Button>
          </ItemActions>
        </Item>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
                                .child(format!("size=\\"{}\\"", size.as_str())),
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
}`,
  },

  icon: {
    tsx: `import { Text } from "nsh";
import {
  Icon,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

export function ItemIcon() {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <Icon name="download" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <Text>Report.pdf</Text>
        </ItemTitle>
        <ItemDescription>
          <Text>2.4 MB, added yesterday</Text>
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  avatar: {
    tsx: `import { Text } from "nsh";
import {
  Avatar,
  Badge,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

export function ItemAvatar() {
  return (
    <Item variant="outline">
      <ItemMedia>
        <Avatar name="Sofia Davis" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <Text>Sofia Davis</Text>
          <Badge variant="secondary">
            <Text>Owner</Text>
          </Badge>
        </ItemTitle>
        <ItemDescription>
          <Text>sofia@example.com</Text>
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  image: {
    tsx: `import { Text, View } from "nsh";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

export function ItemImage() {
  return (
    <Item variant="outline">
      <ItemMedia variant="image">
        <View class="size-full bg-primary" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <Text>Midnight blue</Text>
        </ItemTitle>
        <ItemDescription>
          <Text>A cover in the theme's primary color.</Text>
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  people: {
    tsx: `import { Text } from "nsh";
import {
  Avatar,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Separator,
} from "nsh-ui";

const people = [
  { name: "Sofia Davis", email: "sofia@example.com" },
  { name: "Jackson Lee", email: "jackson@example.com" },
  { name: "Isabella Nguyen", email: "isabella@example.com" },
];

export function ItemPeople() {
  return (
    <ItemGroup
      class="rounded-md border border-border"
      accessibilityLabel="People"
    >
      {people.map((p, i) => (
        <>
          {i > 0 ? <Separator /> : null}
          <Item size="sm">
            <ItemMedia>
              <Avatar name={p.name} size="sm" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                <Text>{p.name}</Text>
              </ItemTitle>
              <ItemDescription>
                <Text>{p.email}</Text>
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                icon="ellipsis"
                accessibilityLabel={\`More for \${p.name}\`}
              />
            </ItemActions>
          </Item>
        </>
      ))}
    </ItemGroup>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  settings: {
    tsx: `import { signal, Text } from "nsh";
import {
  Icon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Separator,
  Switch,
} from "nsh-ui";

export function ItemSettings() {
  const updates = signal(true);
  const previews = signal(false);
  return (
    <ItemGroup
      class="rounded-md border border-border"
      accessibilityLabel="Settings"
    >
      <Item size="sm">
        <ItemMedia variant="icon">
          <Icon name="download" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Text>Automatic updates</Text>
          </ItemTitle>
          <ItemDescription>
            <Text>Download and install updates when they are out.</Text>
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch
            accessibilityLabel="Automatic updates"
            checked={updates()}
            onChange={({ checked }) => updates.set(checked)}
          />
        </ItemActions>
      </Item>
      <Separator />
      <Item size="sm">
        <ItemMedia variant="icon">
          <Icon name="eye" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Text>Show previews</Text>
          </ItemTitle>
          <ItemDescription>
            <Text>Show a message's first lines in notifications.</Text>
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch
            accessibilityLabel="Show previews"
            checked={previews()}
            onChange={({ checked }) => previews.set(checked)}
          />
        </ItemActions>
      </Item>
    </ItemGroup>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  headerFooter: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Button,
  Icon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

export function ItemHeaderFooter() {
  return (
    <View class="w-full sm:max-w-[480px] self-center">
      <Item variant="outline">
        <ItemHeader>
          <Text class="text-xs text-muted-foreground">Deployment</Text>
          <Badge variant="outline">
            <Text>Production</Text>
          </Badge>
        </ItemHeader>
        <ItemMedia variant="icon">
          <Icon name="activity" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Text>Build 1.4.2</Text>
          </ItemTitle>
          <ItemDescription>
            <Text>Ready in 48 seconds.</Text>
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            <Text>Logs</Text>
          </Button>
        </ItemActions>
        <ItemFooter>
          <Text class="text-xs text-muted-foreground">
            Deployed 2 hours ago
          </Text>
          <Button variant="link" size="sm">
            <Text>Roll back</Text>
          </Button>
        </ItemFooter>
      </Item>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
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
}`,
  },

  plain: {
    tsx: `import { Text } from "nsh";
import {
  Icon,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "nsh-ui";

export function ItemPlain() {
  return (
    <Item variant="muted">
      <ItemMedia variant="icon">
        <Icon name="user" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <Text>Account</Text>
        </ItemTitle>
        <ItemDescription>
          <Text>Your name, email and password.</Text>
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },

  dense: {
    tsx: `import { Text } from "nsh";
import {
  Icon,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ThemeScope,
} from "nsh-ui";

export function ItemDense() {
  return (
    <ThemeScope
      tokens={{
        "item-padding-y-md": "8px",
        "item-gap-md": "8px",
        "item-media-size": "24px",
        "item-media-icon-size": "14px",
      }}
    >
      <Item variant="muted">
        <ItemMedia variant="icon">
          <Icon name="user" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            <Text>Account</Text>
          </ItemTitle>
          <ItemDescription>
            <Text>Your name, email and password.</Text>
          </ItemDescription>
        </ItemContent>
      </Item>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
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
}`,
  },
};
