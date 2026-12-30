// Generated from `../pages/input.tsx` and `tests/samples/input.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Input, type InputRef, Label } from "nsh-ui";

export function InputOverview() {
  const name = signal<InputRef>();
  const email = signal<InputRef>();
  const site = signal<InputRef>();
  const address = signal("ada@");
  const invalid = () =>
    address().length > 0 && !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(address());
  return (
    <View class="w-full sm:max-w-[400px] gap-4">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Name</Text>
        </Label>
        <Input
          ref={name}
          defaultValue="Ada Lovelace"
          accessibilityLabel="Name"
          autoComplete="name"
        />
      </View>
      <View class="gap-2">
        <Label htmlFor={email()}>
          <Text>Email</Text>
        </Label>
        <View class="gap-1">
          <Input
            ref={email}
            value={address()}
            onChange={(e) => address.set(e.value)}
            invalid={invalid()}
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            accessibilityLabel="Email"
          />
          <Text
            class={\`text-xs \${invalid() ? "text-destructive" : "text-muted-foreground"}\`}
          >
            {invalid()
              ? "Finish the address: it turns valid as you type."
              : "We send receipts here."}
          </Text>
        </View>
      </View>
      <View class="gap-2">
        <Label htmlFor={site()}>
          <Text>Website</Text>
        </Label>
        <Input
          ref={site}
          placeholder="https://"
          keyboardType="url"
          autoCapitalize="none"
          accessibilityLabel="Website"
        />
      </View>
      <View class="flex-row justify-end gap-2 pt-2">
        <Button variant="ghost">
          <Text>Cancel</Text>
        </Button>
        <Button disabled={invalid()}>
          <Text>Save profile</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function InputSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-1 min-w-40 max-w-80">
            <Input
              size={size}
              placeholder="Search projects"
              accessibilityLabel={\`Search, \${size}\`}
            />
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
    tsx: `import { signal, Text, View } from "nsh";
import { Input, type InputRef, Label } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value?: string;
  placeholder?: string;
  invalid?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}[] = [
  { label: "Display name", note: "Placeholder", placeholder: "Ada Lovelace" },
  { label: "Company", note: "With a value", value: "Analytical Engines Ltd" },
  { label: "Email", note: "Invalid", value: "ada@", invalid: true },
  {
    label: "Account ID",
    note: "Read-only: focusable, selectable",
    value: "ACC-20931",
    readonly: true,
  },
  {
    label: "Region",
    note: "Disabled",
    value: "Europe (Frankfurt)",
    disabled: true,
  },
];

function StateField(props: (typeof states)[number]) {
  const field = signal<InputRef>();
  return (
    <View class="flex-1 min-w-56 gap-2">
      <Label htmlFor={field()} disabled={props.disabled}>
        <Text>{props.label}</Text>
      </Label>
      <View class="gap-1">
        <Input
          ref={field}
          placeholder={props.placeholder}
          defaultValue={props.value}
          invalid={props.invalid}
          readonly={props.readonly}
          disabled={props.disabled}
          accessibilityLabel={props.label}
        />
        <Text
          class={\`text-xs \${props.invalid ? "text-destructive" : "text-muted-foreground"}\`}
        >
          {props.invalid ? "Enter a whole address, with a domain." : props.note}
        </Text>
      </View>
    </View>
  );
}

export function InputStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-x-8 gap-y-6">
      {states.map((s) => (
        <StateField {...s} />
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  password: {
    tsx: `import { Text, View } from "nsh";
import { Input, Label } from "nsh-ui";

export function InputPassword() {
  return (
    <View class="w-full sm:max-w-72 gap-2">
      <Label>
        <Text>Password</Text>
      </Label>
      <Input
        masked
        autoComplete="password"
        defaultValue="correct horse"
        accessibilityLabel="Password"
      />
    </View>
  );
}`,
    rust: ``,
  },

  search: {
    tsx: `import { Text, View } from "nsh";
import { Button, Input } from "nsh-ui";

export function InputSearch() {
  return (
    <View class="w-full sm:max-w-80 flex-row gap-2">
      <View class="flex-1">
        <Input
          placeholder="Search the docs"
          accessibilityLabel="Search the docs"
        />
      </View>
      <Button>
        <Text>Search</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },

  addMore: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input } from "nsh-ui";

export function InputAddMore() {
  const draft = signal("");
  const entries = signal<string[]>([]);
  return (
    <View class="w-full sm:max-w-72 gap-2">
      <Input
        value={draft()}
        onChange={({ value }) => draft.set(value)}
        submitBehavior="submit"
        onSubmit={({ value }) => {
          if (value.trim() !== "") entries.set([...entries(), value.trim()]);
          draft.set("");
        }}
        placeholder="Add a label, then Return"
        accessibilityLabel="Add a label"
      />
      <Text class="text-xs text-muted-foreground">
        {entries().length === 0 ? "No labels yet" : entries().join(", ")}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input } from "nsh-ui";

export function InputControlled() {
  const query = signal("Analytical engines");
  return (
    <View class="w-full sm:max-w-72 gap-2">
      <Input
        cleanable
        value={query()}
        onChange={({ value }) => query.set(value)}
        placeholder="Search"
        accessibilityLabel="Search, with a clear button"
      />
      <Text class="text-xs text-muted-foreground">{\`value: "\${query()}"\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  uncontrolled: {
    tsx: `import { View } from "nsh";
import { Input } from "nsh-ui";

export function InputUncontrolled() {
  return (
    <View class="w-full sm:max-w-72">
      <Input
        cleanable
        defaultValue="Frankfurt"
        placeholder="City"
        accessibilityLabel="City, uncontrolled"
      />
    </View>
  );
}`,
    rust: ``,
  },

  padded: {
    tsx: `import { View } from "nsh";
import { Input } from "nsh-ui";

export function InputPadded() {
  return (
    <View class="w-full sm:max-w-64 overflow-hidden rounded-lg border border-dashed border-border p-[3px]">
      <Input placeholder="Ring fits" accessibilityLabel="Ring fits" />
    </View>
  );
}`,
    rust: ``,
  },

  cut: {
    tsx: `import { View } from "nsh";
import { Input } from "nsh-ui";

export function InputCut() {
  return (
    <View class="w-full sm:max-w-64 overflow-hidden rounded-lg border border-dashed border-border">
      <Input placeholder="Ring cut" accessibilityLabel="Ring cut" />
    </View>
  );
}`,
    rust: ``,
  },
};
