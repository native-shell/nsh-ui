// Generated from `../pages/toggle.tsx` and `tests/samples/toggle.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic, Strikethrough, Underline } from "nsh-icon-lucide";
import { Toggle } from "nsh-ui";

export function ToggleOverview() {
  const bold = signal(true);
  const italic = signal(false);
  const underline = signal(false);
  const strike = signal(false);
  const style = () =>
    [
      bold() ? "font-semibold" : "",
      italic() ? "italic" : "",
      underline() ? "underline" : strike() ? "line-through" : "",
    ].join(" ");
  return (
    <View class="w-full sm:max-w-[460px] rounded-xl border border-border bg-card">
      <View class="flex-row items-center gap-1 border-b border-border p-2">
        <Toggle
          size="sm"
          pressed={bold()}
          onChange={(e) => bold.set(e.pressed)}
          accessibilityLabel="Bold"
        >
          <Icon icon={Bold} size={14} />
        </Toggle>
        <Toggle
          size="sm"
          pressed={italic()}
          onChange={(e) => italic.set(e.pressed)}
          accessibilityLabel="Italic"
        >
          <Icon icon={Italic} size={14} />
        </Toggle>
        <Toggle
          size="sm"
          pressed={underline()}
          onChange={(e) => underline.set(e.pressed)}
          accessibilityLabel="Underline"
        >
          <Icon icon={Underline} size={14} />
        </Toggle>
        <Toggle
          size="sm"
          pressed={strike()}
          onChange={(e) => strike.set(e.pressed)}
          accessibilityLabel="Strikethrough"
        >
          <Icon icon={Strikethrough} size={14} />
        </Toggle>
      </View>
      <View class="gap-2 p-5">
        <Text class="text-xs font-medium text-muted-foreground">
          Release notes
        </Text>
        <Text class={\`text-base leading-7 text-card-foreground \${style()}\`}>
          Charts now load twice as fast, and every table remembers its sort
          order between visits.
        </Text>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  default: {
    tsx: `import { type JSX, signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleDefault() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Live on accessibilityLabel="Bold">
        <Icon icon={Bold} />
      </Live>
      <Live accessibilityLabel="Italic">
        <Icon icon={Italic} />
      </Live>
    </View>
  );
}`,
    rust: ``,
  },

  outline: {
    tsx: `import { type JSX, signal, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleOutline() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Live variant="outline" on accessibilityLabel="Bold">
        <Icon icon={Bold} />
      </Live>
      <Live variant="outline" accessibilityLabel="Italic">
        <Icon icon={Italic} />
      </Live>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { type JSX, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bold, Italic, Star } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

const iconSizes: Record<Size, number> = { xs: 12, sm: 14, md: 16, lg: 16 };

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <Live size={size} on accessibilityLabel={\`Bold, \${size}\`}>
            <Icon icon={Bold} size={iconSizes[size]} />
          </Live>
          <Live
            size={size}
            variant="outline"
            accessibilityLabel={\`Italic, \${size}\`}
          >
            <Icon icon={Italic} size={iconSizes[size]} />
          </Live>
          <Live size={size} variant="outline">
            <Icon icon={Star} size={iconSizes[size]} />
            <Text>Starred</Text>
          </Live>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { type JSX, signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Bookmark } from "nsh-icon-lucide";
import { type Size, Toggle, type ToggleVariant } from "nsh-ui";

const states: { label: string; pressed?: boolean; disabled?: boolean }[] = [
  { label: "Off" },
  { label: "On", pressed: true },
  { label: "Disabled", disabled: true },
  { label: "Disabled, on", disabled: true, pressed: true },
];

function Live(props: {
  on?: boolean;
  variant?: ToggleVariant;
  size?: Size;
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: JSX.Element;
}) {
  const on = signal(props.on ?? false);
  return (
    <Toggle
      variant={props.variant}
      size={props.size}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      pressed={on()}
      onChange={(e) => on.set(e.pressed)}
    >
      {props.children}
    </Toggle>
  );
}

export function ToggleStates() {
  return (
    <View class="flex-row flex-wrap items-center gap-x-6 gap-y-4">
      {states.map((s) => (
        <Live variant="outline" on={s.pressed} disabled={s.disabled}>
          <Icon icon={Bookmark} size={16} />
          <Text>{s.label}</Text>
        </Live>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  filters: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon } from "nsh-icon";
import { Heart, Star } from "nsh-icon-lucide";
import { Toggle } from "nsh-ui";

export function ToggleFilters() {
  const starred = signal(true);
  const liked = signal(false);
  const unread = signal(false);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Toggle
        variant="outline"
        size="sm"
        pressed={starred()}
        onChange={(e) => starred.set(e.pressed)}
      >
        <Icon icon={Star} size={14} />
        <Text>Starred</Text>
      </Toggle>
      <Toggle
        variant="outline"
        size="sm"
        pressed={liked()}
        onChange={(e) => liked.set(e.pressed)}
      >
        <Icon icon={Heart} size={14} />
        <Text>Liked</Text>
      </Toggle>
      <Toggle
        variant="outline"
        size="sm"
        pressed={unread()}
        onChange={(e) => unread.set(e.pressed)}
      >
        <Text>Unread only</Text>
      </Toggle>
    </View>
  );
}`,
    rust: ``,
  },
};
