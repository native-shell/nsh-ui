// Generated from `../pages/tooltip.tsx` and `tests/samples/tooltip.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { keymap, Text, View } from "nsh";
import { Button, Kbd, Separator, Tooltip } from "nsh-ui";

const tools = [
  { icon: "plus", label: "New page", keys: "mod+n" },
  { icon: "check", label: "Mark done", keys: "mod+enter" },
  { icon: "arrow-right", label: "Move to…", keys: "mod+shift+m" },
  { icon: "trash-2", label: "Delete", keys: "mod+backspace" },
] as const;

function Toolbar() {
  return (
    <View class="flex-row items-center gap-1 rounded-xl border border-border bg-background p-1 shadow-xs">
      {tools.map((t) => (
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          icon={t.icon}
          accessibilityLabel={t.label}
          tooltip={
            <Tooltip>
              <Text>{t.label}</Text>
              <Kbd>
                <Text>{keymap.label(t.keys)}</Text>
              </Kbd>
            </Tooltip>
          }
        />
      ))}
      <Separator orientation="vertical" class="mx-1 h-5 self-center" />
      <Button variant="ghost" size="sm" iconEnd="chevron-down">
        <Text>More</Text>
      </Button>
    </View>
  );
}

export function TooltipOverview() {
  return <Toolbar />;
}`,
    rust: ``,
  },

  sides: {
    tsx: `import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

const placements = ["top", "right", "bottom", "left"] as const;

export function TooltipSides() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {placements.map((p) => (
        <Button
          variant="outline"
          tooltip={
            <Tooltip placement={p}>
              <Text>{p[0].toUpperCase() + p.slice(1)}</Text>
            </Tooltip>
          }
        >
          <Text>{p[0].toUpperCase() + p.slice(1)}</Text>
        </Button>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  save: {
    tsx: `import { keymap, Text } from "nsh";
import { Button, Kbd, Tooltip } from "nsh-ui";

export function TooltipSave() {
  return (
    <Button
      tooltip={
        <Tooltip>
          <Text>Save</Text>
          <Kbd>
            <Text>{keymap.label("mod+s")}</Text>
          </Kbd>
        </Tooltip>
      }
    >
      <Text>Save</Text>
    </Button>
  );
}`,
    rust: ``,
  },

  cutTitle: {
    tsx: `import { Text, View } from "nsh";
import { Tooltip } from "nsh-ui";

const long =
  "Quarterly planning notes, including the hiring plan, the roadmap for the second half and the open questions from the offsite";

export function TooltipCutTitle() {
  return (
    <View class="w-56 flex-row items-center gap-2 rounded-md border border-border px-3 py-2">
      <Text
        class="flex-1 truncate text-sm text-foreground"
        tooltip={
          <Tooltip placement="top">
            <Text>{long}</Text>
          </Tooltip>
        }
      >
        {long}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  delay: {
    tsx: `import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

const delays = [0, 500, 1000];

export function TooltipDelay() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {delays.map((d) => (
        <Button
          variant="outline"
          tooltip={
            <Tooltip delay={d}>
              <Text>{\`Shown after \${d} ms\`}</Text>
            </Tooltip>
          }
        >
          <Text>{\`\${d} ms\`}</Text>
        </Button>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  followsRest: {
    tsx: `import { Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

export function TooltipFollowsRest() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button
        disabled
        tooltip={
          <Tooltip>
            <Text>Nothing to save yet</Text>
          </Tooltip>
        }
      >
        <Text>Save</Text>
      </Button>
      <Button
        variant="outline"
        tooltip={
          <Tooltip disabled>
            <Text>Never shown</Text>
          </Tooltip>
        }
      >
        <Text>No tooltip</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Tooltip } from "nsh-ui";

export function TooltipControlled() {
  const open = signal(false);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View
        tooltip={
          <Tooltip open={open()} onOpenChange={(e) => open.set(e.open)}>
            <Text>Synced 2 minutes ago</Text>
          </Tooltip>
        }
      >
        <Button variant="outline">
          <Text>Status</Text>
        </Button>
      </View>
      <Button variant="ghost" onPress={() => open.set(!open())}>
        <Text>{open() ? "Hide" : "Show"}</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },
};
