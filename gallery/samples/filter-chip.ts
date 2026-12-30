// Generated from `../pages/filter-chip.tsx` and `tests/samples/filter_chip.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  FilterChip,
  Input,
} from "nsh-ui";

const statuses = ["Open", "Waiting", "Resolved", "Closed"];

const owners = ["Me", "Ana", "Kofi", "Lin"];

const periods = ["Today", "Last 7 days", "Last 30 days", "This year"];

export function FilterChipOverview() {
  const status = signal<string | null>("Open");
  const owners_ = signal<string[]>([]);
  const period = signal<string | null>(null);
  const applied = () =>
    (status() ? 1 : 0) + (owners_().length ? 1 : 0) + (period() ? 1 : 0);
  const ownerText = () => {
    const o = owners_();
    return o.length === 0
      ? null
      : o.length === 1
        ? o[0]
        : \`\${o.length} selected\`;
  };
  return (
    <View class="w-full sm:max-w-[640px] gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <View class="w-full sm:w-56">
          <Input size="md" placeholder="Search tickets" />
        </View>
        <DropdownMenu
          align="start"
          trigger={
            <FilterChip
              label="Status"
              valueText={status()}
              onClear={() => status.set(null)}
            />
          }
        >
          <DropdownMenuRadioGroup
            value={status() ?? ""}
            onChange={(e) => status.set(e.value)}
          >
            {statuses.map((s) => (
              <DropdownMenuRadioItem value={s}>
                <Text>{s}</Text>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenu>
        <DropdownMenu
          align="start"
          trigger={
            <FilterChip
              label="Owner"
              valueText={ownerText()}
              onClear={() => owners_.set([])}
            />
          }
        >
          {owners.map((o) => (
            <DropdownMenuCheckboxItem
              checked={owners_().includes(o)}
              onChange={(e) =>
                owners_.set(
                  e.checked
                    ? [...owners_(), o]
                    : owners_().filter((x) => x !== o),
                )
              }
            >
              <Text>{o}</Text>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenu>
        <DropdownMenu
          align="start"
          trigger={
            <FilterChip
              label="Created"
              valueText={period()}
              onClear={() => period.set(null)}
            />
          }
        >
          <DropdownMenuRadioGroup
            value={period() ?? ""}
            onChange={(e) => period.set(e.value)}
          >
            {periods.map((p) => (
              <DropdownMenuRadioItem value={p}>
                <Text>{p}</Text>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenu>
        {applied() >= 2 ? (
          <Button
            size="sm"
            variant="link"
            onPress={() => {
              status.set(null);
              owners_.set([]);
              period.set(null);
            }}
          >
            <Text>Clear filters</Text>
          </Button>
        ) : null}
      </View>
      <Text class="text-sm text-muted-foreground">
        {applied() === 0
          ? "All tickets"
          : \`\${applied()} filter\${applied() > 1 ? "s" : ""} applied\`}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  notApplied: {
    tsx: `import { View } from "nsh";
import { FilterChip } from "nsh-ui";

export function FilterChipNotApplied() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <FilterChip label="Owner" />
      <FilterChip label="Status" valueText="Resolved" />
      <View class="w-44">
        <FilterChip label="Tags" valueText="Billing, Refunds, Escalated" />
      </View>
      <FilterChip label="Region" valueText="EU" disabled />
    </View>
  );
}`,
    rust: ``,
  },

  cleanable: {
    tsx: `import { FilterChip } from "nsh-ui";

export function FilterChipCleanable() {
  return (
    <FilterChip label="Period" valueText="Last 30 days" cleanable={false} />
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import { FilterChip, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function FilterChipSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <FilterChip size={size} label="Status" valueText="Open" />
      ))}
    </View>
  );
}`,
    rust: ``,
  },
};
