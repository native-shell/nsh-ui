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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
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
    rust: ``,
  },
};
