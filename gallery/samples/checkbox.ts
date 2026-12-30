// Generated from `../pages/checkbox.tsx` and `tests/samples/checkbox.rs` by `website/scripts/samples.ts`.

export default {
  round: {
    tsx: `import { signal } from "nsh";
import { Checkbox, ThemeScope } from "nsh-ui";

export function CheckboxRound() {
  const on = signal(true);
  return (
    <ThemeScope class="flex-row gap-4" tokens={{ "checkbox-radius": "9999px" }}>
      <Checkbox checked={on()} onChange={({ checked }) => on.set(checked)}>
        Round
      </Checkbox>
      <Checkbox indeterminate>Some</Checkbox>
    </ThemeScope>
  );
}`,
    rust: ``,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "nsh-ui";

export function CheckboxOverview() {
  const agreed = signal(false);
  const news = signal(true);
  return (
    <View class="w-full sm:max-w-[360px] gap-6">
      <Checkbox checked={agreed()} onChange={(e) => agreed.set(e.checked)}>
        <Text>Accept terms and conditions</Text>
      </Checkbox>
      <Field orientation="horizontal">
        <Checkbox
          checked={news()}
          onChange={(e) => news.set(e.checked)}
          accessibilityLabel="Product updates"
        />
        <FieldContent>
          <FieldLabel>
            <Text>Product updates</Text>
          </FieldLabel>
          <FieldDescription>
            <Text>
              A short email when something new ships, once a month at most.
            </Text>
          </FieldDescription>
        </FieldContent>
      </Field>
      <Checkbox disabled>
        <Text>Share usage data (managed by your organization)</Text>
      </Checkbox>
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { signal, Text, View } from "nsh";
import { Checkbox } from "nsh-ui";

const states: {
  label: string;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}[] = [
  { label: "Unchecked" },
  { label: "Checked", checked: true },
  { label: "Indeterminate", indeterminate: true },
  { label: "Invalid", invalid: true },
  { label: "Disabled", disabled: true },
  { label: "Disabled, checked", disabled: true, checked: true },
];

export function CheckboxStates() {
  const checked = signal(states.filter((s) => s.checked).map((s) => s.label));
  const indeterminate = signal(
    states.filter((s) => s.indeterminate).map((s) => s.label),
  );
  return (
    <View class="flex-row flex-wrap gap-x-10 gap-y-4 self-center">
      {states.map((s) => (
        <View class="w-full sm:w-44">
          <Checkbox
            checked={checked().includes(s.label)}
            indeterminate={indeterminate().includes(s.label)}
            invalid={s.invalid}
            disabled={s.disabled}
            onChange={(e) => {
              indeterminate.set(indeterminate().filter((x) => x !== s.label));
              checked.set(
                e.checked
                  ? [...checked(), s.label]
                  : checked().filter((x) => x !== s.label),
              );
            }}
          >
            <Text>{s.label}</Text>
          </Checkbox>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { signal, Text, View } from "nsh";
import { Checkbox, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function CheckboxSizes() {
  const copy = signal(true);
  const files = signal<boolean | "some">("some");
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-row items-center gap-8">
            <Checkbox
              size={size}
              checked={copy()}
              onChange={(e) => copy.set(e.checked)}
            >
              <Text>Email me a copy</Text>
            </Checkbox>
            <Checkbox
              size={size}
              checked={files() === true}
              indeterminate={files() === "some"}
              onChange={(e) => files.set(e.checked)}
            >
              <Text>Some files</Text>
            </Checkbox>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  selectAll: {
    tsx: `import { signal, Text, View } from "nsh";
import { Checkbox } from "nsh-ui";

const notifications = ["Mentions", "Approvals", "Weekly summary"];

export function CheckboxSelectAll() {
  const selected = signal<string[]>(["Mentions"]);
  const toggle = (item: string, on: boolean) =>
    selected.set(
      on ? [...selected(), item] : selected().filter((s) => s !== item),
    );
  return (
    <View class="w-full sm:w-64 gap-3">
      <Checkbox
        checked={selected().length === notifications.length}
        indeterminate={
          selected().length > 0 && selected().length < notifications.length
        }
        onChange={({ checked }) =>
          selected.set(checked ? [...notifications] : [])
        }
      >
        <Text>All notifications</Text>
      </Checkbox>
      <View class="ml-6 gap-3">
        {notifications.map((item) => (
          <Checkbox
            checked={selected().includes(item)}
            onChange={({ checked }) => toggle(item, checked)}
          >
            <Text>{item}</Text>
          </Checkbox>
        ))}
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  table: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Badge,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-ui";

const rows = [
  { id: "INV-001", customer: "Sofia Davis", amount: "$250.00", status: "Paid" },
  {
    id: "INV-002",
    customer: "Jackson Lee",
    amount: "$150.00",
    status: "Pending",
  },
  {
    id: "INV-003",
    customer: "Isabella Nguyen",
    amount: "$350.00",
    status: "Paid",
  },
];

export function CheckboxTable() {
  const picked = signal<string[]>(["INV-002"]);
  const all = () => picked().length === rows.length;
  return (
    <View class="gap-4">
      <View class="w-full sm:max-w-[560px] self-center overflow-hidden rounded-lg border border-border">
        <Table size="lg" accessibilityLabel="Invoices">
          <TableHeader>
            <TableRow>
              <TableHead class="flex-none pl-4">
                <Checkbox
                  accessibilityLabel="Select all"
                  checked={all()}
                  indeterminate={picked().length > 0 && !all()}
                  onChange={(e) =>
                    picked.set(e.checked ? rows.map((r) => r.id) : [])
                  }
                />
              </TableHead>
              <TableHead class="w-24 flex-none">
                <Text>Invoice</Text>
              </TableHead>
              <TableHead>
                <Text>Customer</Text>
              </TableHead>
              <TableHead class="w-24 flex-none items-end pr-4">
                <Text>Amount</Text>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow selected={picked().includes(r.id)}>
                <TableCell class="flex-none pl-4">
                  <Checkbox
                    accessibilityLabel={\`Select \${r.id}\`}
                    checked={picked().includes(r.id)}
                    onChange={(e) =>
                      picked.set(
                        e.checked
                          ? [...picked(), r.id]
                          : picked().filter((x) => x !== r.id),
                      )
                    }
                  />
                </TableCell>
                <TableCell class="w-24 flex-none">
                  <Text>{r.id}</Text>
                </TableCell>
                <TableCell>
                  <View class="w-full flex-row items-center gap-2">
                    <Text class="min-w-0 shrink truncate">{r.customer}</Text>
                    <If when={r.status === "Pending"}>
                      <Badge variant="secondary">
                        <Text>Pending</Text>
                      </Badge>
                    </If>
                  </View>
                </TableCell>
                <TableCell class="w-24 flex-none items-end pr-4">
                  <Text class="tabular-nums">{r.amount}</Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </View>
      <Text class="self-center text-xs text-muted-foreground">{\`\${picked().length} of \${rows.length} selected\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },
};
