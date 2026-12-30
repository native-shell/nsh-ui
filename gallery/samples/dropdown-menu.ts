// Generated from `../pages/dropdown-menu.tsx` and `tests/samples/dropdown_menu.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { keymap, platform, signal, Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "nsh-ui";

function AppHeader() {
  const last = signal("");
  const open = signal(platform.desktop);
  return (
    <View
      class={\`w-full justify-between gap-6 \${platform.desktop ? "min-h-[400px]" : ""}\`}
    >
      <View class="flex-row items-center gap-4 rounded-xl border border-border bg-background px-4 py-3">
        <View class="flex-row items-center gap-2">
          <View class="size-7 items-center justify-center rounded-md bg-primary">
            <Text class="text-xs font-semibold text-primary-foreground">A</Text>
          </View>
          <Text class="text-sm font-semibold text-foreground">Acme Inc</Text>
        </View>
        <View class="flex-1 flex-row items-center gap-1">
          <Button variant="ghost" size="sm">
            <Text>Overview</Text>
          </Button>
          <Button variant="ghost" size="sm">
            <Text>Deployments</Text>
          </Button>
        </View>
        <AccountMenu
          open={open()}
          onOpenChange={(o) => open.set(o)}
          onSelect={(what) => last.set(what)}
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        {last() === ""
          ? "Choose an item: the menu reports it and closes."
          : \`Chose: \${last()}\`}
      </Text>
    </View>
  );
}

function AccountMenu(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (what: string) => void;
}) {
  return (
    <DropdownMenu
      open={props.open}
      onOpenChange={(e) => props.onOpenChange(e.open)}
      align="end"
      contentClass="w-56"
      trigger={
        <Button variant="outline" size="sm" iconEnd="chevron-down">
          <Text>Sofia Davis</Text>
        </Button>
      }
    >
      <DropdownMenuLabel>
        <Text>My Account</Text>
      </DropdownMenuLabel>
      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={() => props.onSelect("Profile")}>
          <Text>Profile</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("shift+mod+p")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.onSelect("Billing")}>
          <Text>Billing</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+b")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.onSelect("Settings")}>
          <Text>Settings</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+,")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={() => props.onSelect("Team")}>
          <Text>Team</Text>
        </DropdownMenuItem>
        <DropdownMenuSub
          trigger={
            <DropdownMenuSubTrigger>
              <Text>Invite users</Text>
            </DropdownMenuSubTrigger>
          }
        >
          <DropdownMenuItem onSelect={() => props.onSelect("Invite by email")}>
            <Text>Email</Text>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => props.onSelect("Invite by message")}
          >
            <Text>Message</Text>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => props.onSelect("Invite link")}>
            <Text>Copy invite link</Text>
          </DropdownMenuItem>
        </DropdownMenuSub>
        <DropdownMenuItem onSelect={() => props.onSelect("New team")}>
          <Text>New Team</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+t")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => props.onSelect("Support")}>
        <Text>Support</Text>
      </DropdownMenuItem>
      <DropdownMenuItem disabled>
        <Text>API</Text>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => props.onSelect("Log out")}>
        <Text>Log out</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("shift+mod+q")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenu>
  );
}

export function DropdownMenuOverview() {
  return <AppHeader />;
}`,
    rust: ``,
  },

  overflowMenu: {
    tsx: `import { keymap, signal, Text, View } from "nsh";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "nsh-ui";

const files = [
  { name: "Q3 roadmap.pdf", note: "2.4 MB · Edited 2 hours ago" },
  { name: "Brand guidelines.fig", note: "18 MB · Edited yesterday" },
  { name: "Customer interviews.docx", note: "640 KB · Edited last week" },
];

const folders = ["Design", "Planning", "Archive"];

function FileRow(props: { name: string; note: string; last: boolean }) {
  const moved = signal<string | null>(null);
  return (
    <View
      class={\`flex-row items-center gap-3 py-3 \${props.last ? "" : "border-b border-border"}\`}
    >
      <View class="flex-1 gap-0.5">
        <Text class="truncate text-sm font-medium text-foreground">
          {props.name}
        </Text>
        <Text class="text-xs text-muted-foreground">{props.note}</Text>
      </View>
      <If when={moved()}>
        <Badge variant="secondary">
          <Text>{moved()!}</Text>
        </Badge>
      </If>
      <DropdownMenu
        align="end"
        trigger={
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            icon="ellipsis"
            accessibilityLabel={\`Actions for \${props.name}\`}
          />
        }
      >
        <DropdownMenuItem inset>
          <Text>Rename</Text>
        </DropdownMenuItem>
        <DropdownMenuItem inset>
          <Text>Duplicate</Text>
          <DropdownMenuShortcut>
            <Text>{keymap.label("mod+d")}</Text>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub
          trigger={
            <DropdownMenuSubTrigger icon="arrow-right">
              <Text>Move to</Text>
            </DropdownMenuSubTrigger>
          }
        >
          {folders.map((folder) => (
            <DropdownMenuItem onSelect={() => moved.set(folder)}>
              <Text>{folder}</Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" icon="trash-2">
          <Text>Delete</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </View>
  );
}

export function DropdownMenuOverflowMenu() {
  return (
    <View class="w-full sm:max-w-[560px] self-center">
      {files.map((f, i) => (
        <FileRow name={f.name} note={f.note} last={i === files.length - 1} />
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
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function DropdownMenuSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <DropdownMenu
          size={size}
          trigger={
            <Button variant="outline" size={size} iconEnd="chevron-down">
              <Text>{size}</Text>
            </Button>
          }
        >
          <DropdownMenuItem icon="settings">
            <Text>Settings</Text>
          </DropdownMenuItem>
          <DropdownMenuItem icon="activity">
            <Text>Activity</Text>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon="log-out">
            <Text>Log out</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  sides: {
    tsx: `import { Text, View } from "nsh";
import { Button, DropdownMenu, DropdownMenuItem, type Placement } from "nsh-ui";

const sides: Placement[] = ["bottom", "top", "right", "left"];

export function DropdownMenuSides() {
  return (
    <View class="flex-row flex-wrap items-center gap-3 sm:gap-6 sm:py-16">
      {sides.map((side) => (
        <DropdownMenu
          placement={side}
          align="start"
          trigger={
            <Button variant="outline">
              <Text>{side[0].toUpperCase() + side.slice(1)}</Text>
            </Button>
          }
        >
          <DropdownMenuItem>
            <Text>Copy link</Text>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Text>Share</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  phoneRows: {
    tsx: `import { Text } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  ThemeScope,
} from "nsh-ui";

export function DropdownMenuPhoneRows() {
  return (
    <ThemeScope
      tokens={{
        "menu-item-separator": "var(--border)",
        "menu-item-check-size-md": "20px",
        "menu-item-font-weight": 500,
        "menu-item-active-opacity": 0.7,
      }}
    >
      <DropdownMenu
        trigger={
          <Button variant="outline">
            <Text>Sort by</Text>
          </Button>
        }
      >
        <DropdownMenuCheckboxItem checked>
          <Text>Name</Text>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={false}>
          <Text>Date modified</Text>
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem icon="user">
          <Text>Mine first</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  viewMenu: {
    tsx: `import { signal, Text } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "nsh-ui";

export function DropdownMenuViewMenu() {
  const statusBar = signal(true);
  const activityBar = signal(false);
  const minimap = signal(true);
  const position = signal("bottom");
  return (
    <DropdownMenu
      contentClass="w-56"
      trigger={
        <Button variant="outline" iconEnd="chevron-down">
          <Text>View</Text>
        </Button>
      }
    >
      <DropdownMenuLabel>
        <Text>Appearance</Text>
      </DropdownMenuLabel>
      <DropdownMenuCheckboxItem
        checked={statusBar()}
        onChange={(e) => statusBar.set(e.checked)}
      >
        <Text>Status Bar</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={activityBar()}
        onChange={(e) => activityBar.set(e.checked)}
      >
        <Text>Activity Bar</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={minimap()}
        onChange={(e) => minimap.set(e.checked)}
      >
        <Text>Minimap</Text>
      </DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>
        <Text>Panel Position</Text>
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={position()}
        onChange={(e) => position.set(e.value)}
      >
        <DropdownMenuRadioItem value="top">
          <Text>Top</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="bottom">
          <Text>Bottom</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="right">
          <Text>Right</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}`,
    rust: ``,
  },

  ownRows: {
    tsx: `import { keymap, signal, Text } from "nsh";
import { Icon } from "nsh-icon";
import { Bookmark, FileText, Star } from "nsh-icon-lucide";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "nsh-ui";

export function DropdownMenuOwnRows() {
  const plan = signal("team");
  return (
    <DropdownMenu
      contentClass="w-64"
      trigger={
        <Button variant="outline" iconEnd="chevron-down">
          <Text>Document</Text>
        </Button>
      }
    >
      <DropdownMenuItem>
        <Icon icon={FileText} />
        <Text>Open as text</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("mod+o")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Icon icon={Bookmark} />
        <Text>Bookmark</Text>
        <Badge variant="secondary">
          <Text>New</Text>
        </Badge>
      </DropdownMenuItem>
      <DropdownMenuItem description="Shown first on the home page">
        <Icon icon={Star} />
        <Text>Feature</Text>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>
        <Text>Plan</Text>
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={plan()}
        onChange={(e) => plan.set(e.value)}
      >
        <DropdownMenuRadioItem
          value="personal"
          description="One person, every feature"
        >
          <Text>Personal</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem
          value="team"
          description="Shared spaces and roles"
        >
          <Text>Team</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}`,
    rust: ``,
  },

  speedMenu: {
    tsx: `import { keymap, signal, Text } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
} from "nsh-ui";

export function DropdownMenuSpeedMenu() {
  const speed = signal("balanced");
  const stream = signal(true);
  return (
    <DropdownMenu
      contentClass="w-56"
      trigger={
        <Button variant="outline" iconEnd="chevron-down">
          <Text>Speed</Text>
        </Button>
      }
    >
      <DropdownMenuRadioGroup
        value={speed()}
        onChange={(e) => speed.set(e.value)}
      >
        <DropdownMenuRadioItem icon="activity" value="fast">
          <Text>Fast</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem icon="layout-dashboard" value="balanced">
          <Text>Balanced</Text>
        </DropdownMenuRadioItem>
        <DropdownMenuRadioItem icon="search" value="thorough">
          <Text>Thorough</Text>
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem
        icon="download"
        checked={stream()}
        onChange={(e) => stream.set(e.checked)}
      >
        <Text>Streaming</Text>
        <DropdownMenuShortcut>
          <Text>{keymap.label("mod+shift+s")}</Text>
        </DropdownMenuShortcut>
      </DropdownMenuCheckboxItem>
      <DropdownMenuSub
        contentClass="w-64"
        trigger={
          <DropdownMenuSubTrigger icon="settings">
            <Text>More options</Text>
          </DropdownMenuSubTrigger>
        }
      >
        <DropdownMenuItem>
          <Text>Reset to the defaults</Text>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Text>Open the settings</Text>
        </DropdownMenuItem>
      </DropdownMenuSub>
    </DropdownMenu>
  );
}`,
    rust: ``,
  },
};
