// Generated from `../pages/button-group.tsx` and `tests/samples/button_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-ui";

export function ButtonGroupOverview() {
  const saved = signal("Draft");
  return (
    <View class="w-full sm:max-w-[560px] flex-row items-center gap-3 rounded-xl border border-border bg-card p-3">
      <Text class="flex-1 text-sm font-medium text-foreground">{\`Quarterly report · \${saved()}\`}</Text>
      <ButtonGroup accessibilityLabel="Navigate">
        <Button
          variant="outline"
          size="sm"
          iconOnly
          icon="chevron-left"
          accessibilityLabel="Previous"
        />
        <Button
          variant="outline"
          size="sm"
          iconOnly
          icon="chevron-right"
          accessibilityLabel="Next"
        />
      </ButtonGroup>
      <ButtonGroup accessibilityLabel="Save">
        <Button size="sm" onPress={() => saved.set("Saved")}>
          <Text>Save</Text>
        </Button>
        <ButtonGroupSeparator />
        <DropdownMenu
          align="end"
          trigger={
            <Button
              size="sm"
              iconOnly
              icon="chevron-down"
              accessibilityLabel="More save options"
            />
          }
        >
          <DropdownMenuItem onSelect={() => saved.set("Saved as a copy")}>
            <Text>Save a copy</Text>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => saved.set("Saved as a template")}>
            <Text>Save as template</Text>
          </DropdownMenuItem>
        </DropdownMenu>
      </ButtonGroup>
    </View>
  );
}`,
    rust: ``,
  },

  outline: {
    tsx: `import { Text } from "nsh";
import { Button, ButtonGroup } from "nsh-ui";

export function ButtonGroupOutline() {
  return (
    <ButtonGroup accessibilityLabel="History">
      <Button variant="outline">
        <Text>Undo</Text>
      </Button>
      <Button variant="outline">
        <Text>Redo</Text>
      </Button>
      <Button variant="outline">
        <Text>History</Text>
      </Button>
    </ButtonGroup>
  );
}`,
    rust: ``,
  },

  counts: {
    tsx: `import { signal } from "nsh";
import { Button, ButtonGroup, ButtonGroupText } from "nsh-ui";

export function ButtonGroupCounts() {
  const page = signal(3);
  return (
    <ButtonGroup accessibilityLabel="Pages">
      <Button
        variant="outline"
        iconOnly
        icon="chevron-left"
        accessibilityLabel="Previous page"
        disabled={page() <= 1}
        onPress={() => page.set(page() - 1)}
      />
      <ButtonGroupText>{\`\${page()} of 12\`}</ButtonGroupText>
      <Button
        variant="outline"
        iconOnly
        icon="chevron-right"
        accessibilityLabel="Next page"
        disabled={page() >= 12}
        onPress={() => page.set(page() + 1)}
      />
    </ButtonGroup>
  );
}`,
    rust: ``,
  },

  split: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  type ButtonVariant,
  DropdownMenu,
  DropdownMenuItem,
} from "nsh-ui";

function SplitDemo(props: { variant: ButtonVariant }) {
  const filled = props.variant !== "outline";
  return (
    <ButtonGroup accessibilityLabel={\`Merge, \${props.variant}\`}>
      <Button variant={props.variant}>
        <Text>Merge</Text>
      </Button>
      {filled ? <ButtonGroupSeparator /> : null}
      <DropdownMenu
        align="end"
        trigger={
          <Button
            variant={props.variant}
            iconOnly
            icon="chevron-down"
            accessibilityLabel="Merge options"
          />
        }
      >
        <DropdownMenuItem>
          <Text>Squash and merge</Text>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Text>Rebase and merge</Text>
        </DropdownMenuItem>
      </DropdownMenu>
    </ButtonGroup>
  );
}

export function ButtonGroupSplit() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {(["default", "secondary", "outline"] as ButtonVariant[]).map(
        (variant) => (
          <SplitDemo variant={variant} />
        ),
      )}
    </View>
  );
}`,
    rust: ``,
  },

  search: {
    tsx: `import { Button, ButtonGroup, Input } from "nsh-ui";

export function ButtonGroupSearch() {
  return (
    <ButtonGroup class="w-full sm:max-w-80" accessibilityLabel="Search">
      <Input placeholder="Search issues…" accessibilityLabel="Search issues" />
      <Button
        variant="outline"
        iconOnly
        icon="search"
        accessibilityLabel="Search"
      />
    </ButtonGroup>
  );
}`,
    rust: ``,
  },

  amount: {
    tsx: `import { signal } from "nsh";
import { ButtonGroup, Input, Select } from "nsh-ui";

const currencies = [
  { value: "usd", title: "USD" },
  { value: "eur", title: "EUR" },
  { value: "hkd", title: "HKD" },
];

export function ButtonGroupAmount() {
  const currency = signal("usd");
  return (
    <ButtonGroup class="w-full sm:max-w-72" accessibilityLabel="Amount">
      <Input
        placeholder="0.00"
        keyboardType="decimal-pad"
        accessibilityLabel="Amount"
      />
      <Select
        items={currencies}
        value={currency()}
        onChange={(e) => currency.set(e.value ?? currency())}
        accessibilityLabel="Currency"
      />
    </ButtonGroup>
  );
}`,
    rust: ``,
  },

  label: {
    tsx: `import { signal, Text } from "nsh";
import { Button, ButtonGroup, ButtonGroupText, Select } from "nsh-ui";

const orders = [
  { value: "newest", title: "Newest" },
  { value: "oldest", title: "Oldest" },
  { value: "name", title: "Name" },
];

export function ButtonGroupLabel() {
  const order = signal("newest");
  return (
    <ButtonGroup accessibilityLabel="Sort">
      <ButtonGroupText>Sort by</ButtonGroupText>
      <Select
        items={orders}
        value={order()}
        onChange={(e) => order.set(e.value ?? order())}
        accessibilityLabel="Sort by"
      />
      <Button variant="outline">
        <Text>Apply</Text>
      </Button>
    </ButtonGroup>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, ButtonGroup, ButtonGroupText, Input, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function ButtonGroupSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <ButtonGroup accessibilityLabel={\`Zoom, \${size}\`}>
            <Button
              size={size}
              variant="outline"
              iconOnly
              icon="minus"
              accessibilityLabel="Zoom out"
            />
            <ButtonGroupText size={size}>100%</ButtonGroupText>
            <Button
              size={size}
              variant="outline"
              iconOnly
              icon="plus"
              accessibilityLabel="Zoom in"
            />
          </ButtonGroup>
          <ButtonGroup accessibilityLabel={\`Copy link, \${size}\`}>
            <Input
              size={size}
              class="w-44"
              defaultValue="https://example.com"
              accessibilityLabel="Link"
              readonly
            />
            <Button size={size} variant="outline" icon="copy">
              <Text>Copy</Text>
            </Button>
          </ButtonGroup>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  vertical: {
    tsx: `import { Text, View } from "nsh";
import { Button, ButtonGroup } from "nsh-ui";

export function ButtonGroupVertical() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <ButtonGroup orientation="vertical" accessibilityLabel="Zoom">
        <Button
          variant="outline"
          iconOnly
          icon="plus"
          accessibilityLabel="Zoom in"
        />
        <Button
          variant="outline"
          iconOnly
          icon="minus"
          accessibilityLabel="Zoom out"
        />
      </ButtonGroup>
      <ButtonGroup orientation="vertical" accessibilityLabel="Arrange">
        <Button variant="outline">
          <Text>Bring forward</Text>
        </Button>
        <Button variant="outline">
          <Text>Send backward</Text>
        </Button>
        <Button variant="outline">
          <Text>Align</Text>
        </Button>
      </ButtonGroup>
    </View>
  );
}`,
    rust: ``,
  },
};
