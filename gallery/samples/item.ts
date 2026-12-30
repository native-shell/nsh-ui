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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
