// Generated from `../pages/toggle-group.tsx` and `tests/samples/toggle_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Underline,
} from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-ui";

const aligns = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align center", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
];

const marks = [
  { value: "bold", label: "Bold", icon: Bold },
  { value: "italic", label: "Italic", icon: Italic },
  { value: "underline", label: "Underline", icon: Underline },
];

export function ToggleGroupOverview() {
  const align = signal("left");
  const style = signal<string[]>(["bold"]);
  const textClass = () =>
    [
      style().includes("bold") ? "font-semibold" : "",
      style().includes("italic") ? "italic" : "",
      style().includes("underline") ? "underline" : "",
      align() === "center"
        ? "text-center"
        : align() === "right"
          ? "text-right"
          : "text-left",
    ].join(" ");
  return (
    <View class="w-full sm:max-w-[460px] rounded-xl border border-border bg-card">
      <View class="flex-row items-center gap-2 border-b border-border p-2">
        <ToggleGroup
          multiple
          size="sm"
          value={style()}
          onChange={(e) => style.set(e.value)}
          accessibilityLabel="Text style"
        >
          {marks.map((m) => (
            <ToggleGroupItem value={m.value} accessibilityLabel={m.label}>
              <Icon icon={m.icon} size={14} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <View class="h-5 w-px bg-border" />
        <ToggleGroup
          size="sm"
          value={[align()]}
          onChange={(e) => e.value[0] && align.set(e.value[0])}
          accessibilityLabel="Text alignment"
        >
          {aligns.map((a) => (
            <ToggleGroupItem value={a.value} accessibilityLabel={a.label}>
              <Icon icon={a.icon} size={14} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </View>
      <View class="gap-2 p-5">
        <Text class="text-xs font-medium text-muted-foreground">
          Announcement
        </Text>
        <Text class={\`text-base leading-7 text-card-foreground \${textClass()}\`}>
          The office is closed on Friday. Shared drives stay online, and support
          answers within the hour.
        </Text>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  joined: {
    tsx: `import { signal } from "nsh";
import { Icon } from "nsh-icon";
import { AlignCenter, AlignLeft, AlignRight } from "nsh-icon-lucide";
import { type Size, ToggleGroup, ToggleGroupItem } from "nsh-ui";

const iconSizes: Record<Size, number> = { xs: 12, sm: 14, md: 16, lg: 16 };

const aligns = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align center", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
];

function AlignGroup(props: {
  variant?: "default" | "outline";
  size?: Size;
  spacing?: number;
}) {
  const align = signal("left");
  return (
    <ToggleGroup
      variant={props.variant}
      size={props.size}
      spacing={props.spacing}
      value={[align()]}
      onChange={(e) => e.value[0] && align.set(e.value[0])}
      accessibilityLabel={\`Text alignment\${props.size ? \`, \${props.size}\` : ""}\`}
    >
      {aligns.map((a) => (
        <ToggleGroupItem value={a.value} accessibilityLabel={a.label}>
          <Icon icon={a.icon} size={iconSizes[props.size ?? "md"]} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function ToggleGroupJoined() {
  return <AlignGroup />;
}`,
    rust: ``,
  },

  outlineJoined: {
    tsx: `import { signal } from "nsh";
import { Icon } from "nsh-icon";
import { AlignCenter, AlignLeft, AlignRight } from "nsh-icon-lucide";
import { type Size, ToggleGroup, ToggleGroupItem } from "nsh-ui";

const iconSizes: Record<Size, number> = { xs: 12, sm: 14, md: 16, lg: 16 };

const aligns = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align center", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
];

function AlignGroup(props: {
  variant?: "default" | "outline";
  size?: Size;
  spacing?: number;
}) {
  const align = signal("left");
  return (
    <ToggleGroup
      variant={props.variant}
      size={props.size}
      spacing={props.spacing}
      value={[align()]}
      onChange={(e) => e.value[0] && align.set(e.value[0])}
      accessibilityLabel={\`Text alignment\${props.size ? \`, \${props.size}\` : ""}\`}
    >
      {aligns.map((a) => (
        <ToggleGroupItem value={a.value} accessibilityLabel={a.label}>
          <Icon icon={a.icon} size={iconSizes[props.size ?? "md"]} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function ToggleGroupOutlineJoined() {
  return <AlignGroup variant="outline" />;
}`,
    rust: ``,
  },

  spaced: {
    tsx: `import { signal } from "nsh";
import { Icon } from "nsh-icon";
import { AlignCenter, AlignLeft, AlignRight } from "nsh-icon-lucide";
import { type Size, ToggleGroup, ToggleGroupItem } from "nsh-ui";

const iconSizes: Record<Size, number> = { xs: 12, sm: 14, md: 16, lg: 16 };

const aligns = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align center", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
];

function AlignGroup(props: {
  variant?: "default" | "outline";
  size?: Size;
  spacing?: number;
}) {
  const align = signal("left");
  return (
    <ToggleGroup
      variant={props.variant}
      size={props.size}
      spacing={props.spacing}
      value={[align()]}
      onChange={(e) => e.value[0] && align.set(e.value[0])}
      accessibilityLabel={\`Text alignment\${props.size ? \`, \${props.size}\` : ""}\`}
    >
      {aligns.map((a) => (
        <ToggleGroupItem value={a.value} accessibilityLabel={a.label}>
          <Icon icon={a.icon} size={iconSizes[props.size ?? "md"]} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function ToggleGroupSpaced() {
  return <AlignGroup variant="outline" spacing={2} />;
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { AlignCenter, AlignLeft, AlignRight } from "nsh-icon-lucide";
import { type Size, ToggleGroup, ToggleGroupItem } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const iconSizes: Record<Size, number> = { xs: 12, sm: 14, md: 16, lg: 16 };

const aligns = [
  { value: "left", label: "Align left", icon: AlignLeft },
  { value: "center", label: "Align center", icon: AlignCenter },
  { value: "right", label: "Align right", icon: AlignRight },
];

function AlignGroup(props: {
  variant?: "default" | "outline";
  size?: Size;
  spacing?: number;
}) {
  const align = signal("left");
  return (
    <ToggleGroup
      variant={props.variant}
      size={props.size}
      spacing={props.spacing}
      value={[align()]}
      onChange={(e) => e.value[0] && align.set(e.value[0])}
      accessibilityLabel={\`Text alignment\${props.size ? \`, \${props.size}\` : ""}\`}
    >
      {aligns.map((a) => (
        <ToggleGroupItem value={a.value} accessibilityLabel={a.label}>
          <Icon icon={a.icon} size={iconSizes[props.size ?? "md"]} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function ToggleGroupSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <AlignGroup variant="outline" size={size} />
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  multiple: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic, Underline } from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-ui";

const marks = [
  { value: "bold", label: "Bold", icon: Bold },
  { value: "italic", label: "Italic", icon: Italic },
  { value: "underline", label: "Underline", icon: Underline },
];

export function ToggleGroupMultiple() {
  const on = signal<string[]>(["bold", "underline"]);
  return (
    <View class="items-center gap-3">
      <ToggleGroup
        multiple
        spacing={1}
        value={on()}
        onChange={(e) => on.set(e.value)}
        accessibilityLabel="Text style"
      >
        {marks.map((m) => (
          <ToggleGroupItem value={m.value} accessibilityLabel={m.label}>
            <Icon icon={m.icon} />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Text class="text-sm text-muted-foreground">
        {on().length ? on().join(", ") : "None"}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  disabled: {
    tsx: `import { Icon } from "nsh-icon";
import { Bold, Italic, Underline } from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-ui";

const marks = [
  { value: "bold", label: "Bold", icon: Bold },
  { value: "italic", label: "Italic", icon: Italic },
  { value: "underline", label: "Underline", icon: Underline },
];

export function ToggleGroupDisabled() {
  return (
    <ToggleGroup
      variant="outline"
      disabled
      value={["bold"]}
      accessibilityLabel="Text style, disabled"
    >
      {marks.map((m) => (
        <ToggleGroupItem value={m.value} accessibilityLabel={m.label}>
          <Icon icon={m.icon} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}`,
    rust: ``,
  },

  words: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Calendar, LayoutGrid, LayoutList } from "nsh-icon-lucide";
import { ToggleGroup, ToggleGroupItem } from "nsh-ui";

export function ToggleGroupWords() {
  const view = signal("list");
  return (
    <View class="items-center gap-4">
      <ToggleGroup
        variant="outline"
        value={[view()]}
        onChange={(e) => e.value[0] && view.set(e.value[0])}
        accessibilityLabel="View"
      >
        <ToggleGroupItem value="list">
          <Icon icon={LayoutList} />
          <Text>List</Text>
        </ToggleGroupItem>
        <ToggleGroupItem value="board">
          <Icon icon={LayoutGrid} />
          <Text>Board</Text>
        </ToggleGroupItem>
        <ToggleGroupItem value="calendar">
          <Icon icon={Calendar} />
          <Text>Calendar</Text>
        </ToggleGroupItem>
      </ToggleGroup>
      <Text class="text-sm text-muted-foreground">{\`Showing the \${view()} view.\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  filter: {
    tsx: `import { signal, Text } from "nsh";
import { ToggleGroup, ToggleGroupItem } from "nsh-ui";

export function ToggleGroupFilter() {
  const density = signal("default");
  return (
    <ToggleGroup
      size="sm"
      variant="outline"
      value={[density()]}
      onChange={(e) => e.value[0] && density.set(e.value[0])}
      accessibilityLabel="Density"
    >
      <ToggleGroupItem value="compact">
        <Text>Compact</Text>
      </ToggleGroupItem>
      <ToggleGroupItem value="default">
        <Text>Default</Text>
      </ToggleGroupItem>
      <ToggleGroupItem value="comfortable">
        <Text>Comfortable</Text>
      </ToggleGroupItem>
    </ToggleGroup>
  );
}`,
    rust: ``,
  },
};
