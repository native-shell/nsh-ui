// Generated from `../pages/popover.tsx` and `tests/samples/popover.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Input,
  type InputRef,
  Label,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-ui";

function DimensionsPopover() {
  const fields = [
    { label: "Width", value: "100%" },
    { label: "Max. width", value: "300px" },
    { label: "Height", value: "25px" },
    { label: "Max. height", value: "none" },
  ];
  const open = signal(true);
  return (
    <Popover
      open={open()}
      onOpenChange={(e) => open.set(e.open)}
      class="w-80"
      trigger={
        <Button variant="outline">
          <Text>Open popover</Text>
        </Button>
      }
    >
      <View class="gap-4">
        <PopoverHeader>
          <PopoverTitle>
            <Text>Dimensions</Text>
          </PopoverTitle>
          <PopoverDescription>
            <Text>Set the dimensions for the layer.</Text>
          </PopoverDescription>
        </PopoverHeader>
        <View class="gap-2">
          {fields.map((f) => {
            const field = signal<InputRef>();
            return (
              <View class="flex-row items-center gap-4">
                <View class="w-24">
                  <Label htmlFor={field()}>
                    <Text>{f.label}</Text>
                  </Label>
                </View>
                <View class="flex-1">
                  <Input ref={field} size="sm" defaultValue={f.value} />
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </Popover>
  );
}

export function PopoverOverview() {
  return <DimensionsPopover />;
}`,
    rust: ``,
  },

  placement: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-ui";

const sides = ["top", "right", "bottom", "left"] as const;

const title = (s: string) => s[0].toUpperCase() + s.slice(1);

export function PopoverPlacement() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sides.map((p) => (
        <Popover
          placement={p}
          trigger={
            <Button variant="outline">
              <Text>{title(p)}</Text>
            </Button>
          }
        >
          <PopoverHeader>
            <PopoverTitle>
              <Text>{\`Placed \${p}\`}</Text>
            </PopoverTitle>
            <PopoverDescription>
              <Text>It moves 8 points toward the trigger as it opens.</Text>
            </PopoverDescription>
          </PopoverHeader>
        </Popover>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  align: {
    tsx: `import { Text, View } from "nsh";
import { Button, Popover } from "nsh-ui";

const aligns = ["start", "center", "end"] as const;

const title = (s: string) => s[0].toUpperCase() + s.slice(1);

export function PopoverAlign() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {aligns.map((a) => (
        <Popover
          align={a}
          class="w-56"
          trigger={
            <Button variant="outline">
              <Text>{title(a)}</Text>
            </Button>
          }
        >
          <Text class="text-sm">{\`Aligned to the trigger's \${a}.\`}</Text>
        </Popover>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  share: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Button,
  Input,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  Separator,
} from "nsh-ui";

const people = [
  { initials: "SD", name: "Sofia Davis", access: "Can edit" },
  { initials: "JL", name: "Jackson Lee", access: "Can view" },
];

export function PopoverShare() {
  return (
    <View class="w-full gap-3 rounded-lg border border-border p-4">
      <View class="flex-row items-center gap-3">
        <View class="flex-1 gap-0.5">
          <Text class="text-sm font-medium text-foreground">Q3 planning</Text>
          <Text class="text-xs text-muted-foreground">
            Edited 5 minutes ago
          </Text>
        </View>
        <Popover
          align="end"
          class="w-80"
          trigger={
            <Button size="sm" icon="plus">
              <Text>Share</Text>
            </Button>
          }
        >
          <View class="gap-4">
            <PopoverHeader>
              <PopoverTitle>
                <Text>Share this document</Text>
              </PopoverTitle>
              <PopoverDescription>
                <Text>Anyone with the link can view it.</Text>
              </PopoverDescription>
            </PopoverHeader>
            <View class="flex-row gap-2">
              <View class="flex-1">
                <Input
                  size="sm"
                  defaultValue="https://example.com/d/q3-plan"
                  accessibilityLabel="Link"
                  readonly
                />
              </View>
              <Button size="sm" variant="secondary">
                <Text>Copy</Text>
              </Button>
            </View>
            <Separator />
            <View class="gap-3">
              <Text class="text-sm font-medium">People with access</Text>
              {people.map((p) => (
                <View class="flex-row items-center gap-3">
                  <Badge
                    variant="secondary"
                    class="size-8 rounded-full px-0 py-0"
                  >
                    <Text>{p.initials}</Text>
                  </Badge>
                  <Text class="flex-1 text-sm">{p.name}</Text>
                  <Text class="text-xs text-muted-foreground">{p.access}</Text>
                </View>
              ))}
            </View>
          </View>
        </Popover>
      </View>
      <View class="gap-2">
        <View class="h-2.5 w-3/4 rounded-full bg-muted" />
        <View class="h-2.5 w-2/3 rounded-full bg-muted" />
        <View class="h-2.5 w-1/2 rounded-full bg-muted" />
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  filter: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, Button, Checkbox, Popover, Separator } from "nsh-ui";

const statuses = ["Backlog", "In progress", "In review", "Done"];

export function PopoverFilter() {
  const picked = signal<string[]>(["In progress", "In review"]);
  return (
    <View class="w-full gap-3 rounded-lg border border-border p-4">
      <View class="flex-row items-center gap-2">
        <Text class="flex-1 text-sm font-medium text-foreground">Issues</Text>
        <Popover
          align="end"
          class="w-56 p-2"
          trigger={
            <Button size="sm" variant="outline" iconEnd="chevron-down">
              <Text>
                {picked().length === 0
                  ? "Status"
                  : \`Status · \${picked().length}\`}
              </Text>
            </Button>
          }
        >
          <View class="gap-1">
            {statuses.map((s) => (
              <View class="rounded-sm px-2 py-1.5">
                <Checkbox
                  size="sm"
                  checked={picked().includes(s)}
                  onChange={(e) =>
                    picked.set(
                      e.checked
                        ? [...picked(), s]
                        : picked().filter((x) => x !== s),
                    )
                  }
                >
                  <Text>{s}</Text>
                </Checkbox>
              </View>
            ))}
            <Separator class="my-1" />
            <Button size="xs" variant="ghost" onPress={() => picked.set([])}>
              <Text>Clear filters</Text>
            </Button>
          </View>
        </Popover>
      </View>
      {statuses
        .filter((s) => picked().length === 0 || picked().includes(s))
        .map((s, i) => (
          <View class="flex-row items-center gap-2">
            <Text class="font-mono text-xs text-muted-foreground">{\`ENG-\${120 + i}\`}</Text>
            <Text class="flex-1 text-sm text-foreground">{\`A task that is \${s.toLowerCase()}\`}</Text>
            <Badge variant="outline">
              <Text>{s}</Text>
            </Badge>
          </View>
        ))}
    </View>
  );
}`,
    rust: ``,
  },

  anchor: {
    tsx: `import { signal, Text, View, type ViewRef } from "nsh";
import {
  Checkbox,
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Popover,
} from "nsh-ui";

export function PopoverAnchor() {
  const field = signal<ViewRef | null>(null);
  const archived = signal(false);
  const comments = signal(true);
  return (
    <View ref={(r: ViewRef) => field.set(r)} class="w-full max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" />
        </InputGroupAddon>
        <Input placeholder="Search issues" accessibilityLabel="Search issues" />
        <InputGroupAddon align="inlineEnd">
          <Popover
            anchor={field()}
            align="start"
            class="w-80 gap-3"
            trigger={
              <InputGroupButton
                iconOnly
                icon="chevron-down"
                accessibilityLabel="Search options"
              />
            }
          >
            <Checkbox
              checked={comments()}
              onChange={(e) => comments.set(e.checked)}
            >
              <Text>Search in comments</Text>
            </Checkbox>
            <Checkbox
              checked={archived()}
              onChange={(e) => archived.set(e.checked)}
            >
              <Text>Include archived issues</Text>
            </Checkbox>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  Switch,
} from "nsh-ui";

export function PopoverControlled() {
  const open = signal(false);
  const reason = signal("—");
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <Popover
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          reason.set(e.reason);
        }}
        trigger={
          <Button variant="outline">
            <Text>Notifications</Text>
          </Button>
        }
      >
        <PopoverHeader>
          <PopoverTitle>
            <Text>3 unread</Text>
          </PopoverTitle>
          <PopoverDescription>
            <Text>Escape or a press outside closes it.</Text>
          </PopoverDescription>
        </PopoverHeader>
      </Popover>
      <Switch checked={open()} onChange={(e) => open.set(e.checked)}>
        <Text>Open</Text>
      </Switch>
    </View>
  );
}`,
    rust: ``,
  },
};
