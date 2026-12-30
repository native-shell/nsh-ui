// Generated from `../pages/input-group.tsx` and `tests/samples/input_group.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupPasswordToggle,
} from "nsh-ui";

export function InputGroupOverview() {
  const password = signal("");
  const short = () => password().length > 0 && password().length < 8;
  return (
    <View class="w-full sm:max-w-[380px] gap-4">
      <Field>
        <FieldLabel>
          <Text>Email</Text>
        </FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <Text>@</Text>
          </InputGroupAddon>
          <Input
            placeholder="name@example.com"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            accessibilityLabel="Email"
          />
        </InputGroup>
      </Field>
      <Field invalid={short()}>
        <FieldLabel>
          <Text>Password</Text>
        </FieldLabel>
        <InputGroup>
          <Input
            masked
            value={password()}
            onChange={({ value }) => password.set(value)}
            autoComplete="new-password"
            accessibilityLabel="Password"
          />
          <InputGroupAddon align="inlineEnd">
            <InputGroupPasswordToggle />
          </InputGroupAddon>
        </InputGroup>
        {short() ? (
          <FieldError>
            <Text>Use 8 characters or more.</Text>
          </FieldError>
        ) : (
          <FieldDescription>
            <Text>At least 8 characters.</Text>
          </FieldDescription>
        )}
      </Field>
      <Button class="mt-2" disabled={password().length < 8}>
        <Text>Create account</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },

  hidden: {
    tsx: `import { View } from "nsh";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupPasswordToggle,
} from "nsh-ui";

export function InputGroupHidden() {
  return (
    <View class="w-full sm:max-w-72">
      <InputGroup>
        <Input
          masked
          defaultValue="correct horse"
          autoComplete="password"
          accessibilityLabel="Password"
        />
        <InputGroupAddon align="inlineEnd">
          <InputGroupPasswordToggle />
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  shown: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupPasswordToggle,
} from "nsh-ui";

export function InputGroupShown() {
  const shown = signal(true);
  return (
    <View class="w-full sm:max-w-72 gap-1">
      <InputGroup>
        <Input
          masked
          defaultValue="correct horse"
          accessibilityLabel="Password, shown"
        />
        <InputGroupAddon align="inlineEnd">
          <InputGroupPasswordToggle
            shown={shown()}
            onChange={({ shown: next }) => shown.set(next)}
          />
        </InputGroupAddon>
      </InputGroup>
      <Text class="text-xs text-muted-foreground">
        {shown() ? "Shown: the app keeps the state." : "Hidden."}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  icon: {
    tsx: `import { keymap, signal, Text, View } from "nsh";
import {
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Kbd,
} from "nsh-ui";

export function InputGroupIcon() {
  const query = signal("");
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" />
        </InputGroupAddon>
        <Input
          value={query()}
          onChange={({ value }) => query.set(value)}
          placeholder="Search"
          accessibilityLabel="Search"
        />
        <InputGroupAddon align="inlineEnd">
          {query() ? (
            <InputGroupButton
              iconOnly
              icon="x"
              accessibilityLabel="Clear"
              onPress={() => query.set("")}
            />
          ) : (
            <Kbd>
              <Text>{keymap.label("mod+k")}</Text>
            </Kbd>
          )}
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  searchButton: {
    tsx: `import { Text, View } from "nsh";
import {
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "nsh-ui";

export function InputGroupSearchButton() {
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" />
        </InputGroupAddon>
        <Input
          placeholder="Search the docs"
          accessibilityLabel="Search the docs"
        />
        <InputGroupAddon align="inlineEnd">
          <InputGroupButton variant="secondary">
            <Text>Search</Text>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  url: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupUrl() {
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Text>https://</Text>
        </InputGroupAddon>
        <Input
          placeholder="example.com"
          keyboardType="url"
          autoCapitalize="none"
          accessibilityLabel="Website address"
        />
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  email: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupEmail() {
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <Input
          placeholder="ada"
          autoCapitalize="none"
          accessibilityLabel="Email name, at example.com"
        />
        <InputGroupAddon align="inlineEnd">
          <Text>@example.com</Text>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  amount: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupAmount() {
  return (
    <View class="w-full sm:max-w-64">
      <InputGroup>
        <InputGroupAddon>
          <Text>$</Text>
        </InputGroupAddon>
        <Input
          placeholder="0.00"
          keyboardType="decimal-pad"
          accessibilityLabel="Amount in US dollars"
        />
        <InputGroupAddon align="inlineEnd">
          <Text>USD</Text>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  priceRange: {
    tsx: `import { Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon } from "nsh-ui";

export function InputGroupPriceRange() {
  return (
    <View class="w-full sm:max-w-80 flex-row items-center gap-2">
      <View class="flex-1">
        <InputGroup>
          <InputGroupAddon>
            <Text>$</Text>
          </InputGroupAddon>
          <Input
            placeholder="Min"
            keyboardType="decimal-pad"
            accessibilityLabel="Lowest price in dollars"
          />
        </InputGroup>
      </View>
      <Text class="w-4 text-center text-sm text-muted-foreground">to</Text>
      <View class="flex-1">
        <InputGroup>
          <InputGroupAddon>
            <Text>$</Text>
          </InputGroupAddon>
          <Input
            placeholder="Max"
            keyboardType="decimal-pad"
            accessibilityLabel="Highest price in dollars"
          />
        </InputGroup>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  copy: {
    tsx: `import { Clipboard, signal, Text, View } from "nsh";
import { Input, InputGroup, InputGroupAddon, InputGroupButton } from "nsh-ui";

export function InputGroupCopy() {
  const copied = signal(false);
  const key = "sk-live-8f2c41d9a7";
  return (
    <View class="w-full sm:max-w-80">
      <InputGroup>
        <Input readonly value={key} accessibilityLabel="API key" />
        <InputGroupAddon align="inlineEnd">
          <InputGroupButton
            icon={copied() ? "check" : "copy"}
            onPress={async () => {
              await Clipboard.writeText(key);
              copied.set(true);
              setTimeout(() => copied.set(false), 1600);
            }}
          >
            <Text>{copied() ? "Copied" : "Copy"}</Text>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  checking: {
    tsx: `import { signal, Text, View } from "nsh";
import { Icon, Input, InputGroup, InputGroupAddon, Spinner } from "nsh-ui";

export function InputGroupChecking() {
  const name = signal("ada");
  const checking = signal(false);
  const taken = () => name() === "admin";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const check = (value: string) => {
    name.set(value);
    checking.set(true);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => checking.set(false), 900);
  };
  return (
    <View class="w-full sm:max-w-72 gap-1">
      <InputGroup>
        <InputGroupAddon>
          <Text>@</Text>
        </InputGroupAddon>
        <Input
          value={name()}
          onChange={({ value }) => check(value)}
          invalid={!checking() && taken()}
          autoCapitalize="none"
          accessibilityLabel="User name"
        />
        <InputGroupAddon align="inlineEnd">
          {checking() ? (
            <Spinner />
          ) : taken() ? (
            <Icon name="x" class="text-destructive" />
          ) : (
            <Icon name="check" />
          )}
        </InputGroupAddon>
      </InputGroup>
      <Text
        class={\`text-xs \${!checking() && taken() ? "text-destructive" : "text-muted-foreground"}\`}
      >
        {checking()
          ? "Checking…"
          : taken()
            ? "That name is taken."
            : "Available. Try admin."}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  toolbar: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Textarea,
} from "nsh-ui";

export function InputGroupToolbar() {
  const message = signal("");
  return (
    <View class="w-full sm:max-w-96">
      <InputGroup>
        <Textarea
          value={message()}
          onChange={({ value }) => message.set(value)}
          placeholder="Write a message"
          maxLength={280}
          accessibilityLabel="Message"
        />
        <InputGroupAddon align="blockEnd">
          <InputGroupButton
            iconOnly
            icon="plus"
            accessibilityLabel="Attach a file"
          />
          <Text class="flex-1">{\`\${message().length} / 280\`}</Text>
          <InputGroupButton
            variant="default"
            iconOnly
            icon="arrow-right"
            disabled={message().length === 0}
            accessibilityLabel="Send"
            onPress={() => message.set("")}
          />
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: ``,
  },

  header: {
    tsx: `import { Text, View } from "nsh";
import { Icon, InputGroup, InputGroupAddon, Textarea } from "nsh-ui";

export function InputGroupHeader() {
  return (
    <View class="w-full sm:max-w-96">
      <InputGroup>
        <InputGroupAddon align="blockStart">
          <Icon name="info" />
          <Text class="flex-1">Release notes</Text>
          <Text>Markdown</Text>
        </InputGroupAddon>
        <Textarea
          placeholder="What changed in this version"
          accessibilityLabel="Release notes"
        />
      </InputGroup>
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
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function InputGroupSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-1 min-w-40 max-w-80">
            <InputGroup size={size}>
              <InputGroupAddon>
                <Icon name="search" />
              </InputGroupAddon>
              <Input
                placeholder="Search projects"
                accessibilityLabel={\`Search projects, \${size}\`}
              />
              <InputGroupAddon align="inlineEnd">
                <InputGroupButton
                  iconOnly
                  icon="x"
                  accessibilityLabel="Clear"
                />
              </InputGroupAddon>
            </InputGroup>
          </View>
          <Button size={size} variant="outline">
            <Text>Search</Text>
          </Button>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import {
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "nsh-ui";

function StateGroup(props: {
  label: string;
  note: string;
  value: string;
  invalid?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}) {
  return (
    <View class="flex-1 min-w-56 gap-2">
      <Text class="text-sm font-medium text-foreground">{props.label}</Text>
      <View class="gap-1">
        <InputGroup>
          <InputGroupAddon>
            <Icon name="search" />
          </InputGroupAddon>
          <Input
            defaultValue={props.value}
            invalid={props.invalid}
            readonly={props.readonly}
            disabled={props.disabled}
            accessibilityLabel={props.label}
          />
          <InputGroupAddon align="inlineEnd">
            <InputGroupButton
              icon="copy"
              accessibilityLabel={\`Copy, \${props.label}\`}
            >
              <Text>Copy</Text>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <Text
          class={\`text-xs \${props.invalid ? "text-destructive" : "text-muted-foreground"}\`}
        >
          {props.note}
        </Text>
      </View>
    </View>
  );
}

export function InputGroupStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      <StateGroup
        label="Invalid"
        note="Enter a whole address."
        invalid
        value="ada@"
      />
      <StateGroup
        label="Read-only"
        note="Copy still works."
        readonly
        value="ACC-20931"
      />
      <StateGroup
        label="Disabled"
        note="Nothing takes presses."
        disabled
        value="Europe (Frankfurt)"
      />
    </View>
  );
}`,
    rust: ``,
  },
};
