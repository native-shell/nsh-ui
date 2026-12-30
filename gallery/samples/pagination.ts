// Generated from `../pages/pagination.tsx` and `tests/samples/pagination.rs` by `website/scripts/samples.ts`.

export default {
  sizes: {
    tsx: `import { signal, View } from "nsh";
import { Pagination, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

function SizedPager(props: { size: Size }) {
  const page = signal(2);
  return (
    <Pagination
      size={props.size}
      page={page()}
      totalPages={10}
      class="justify-start"
      onChange={({ page: next }) => page.set(next)}
      accessibilityLabel={\`Pages, \${props.size}\`}
    />
  );
}

export function PaginationSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <SizedPager size={size} />
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  disabled: {
    tsx: `import { Pagination } from "nsh-ui";

export function PaginationDisabled() {
  return (
    <Pagination
      page={3}
      totalPages={12}
      disabled
      accessibilityLabel="Results pages, loading"
    />
  );
}`,
    rust: ``,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Pagination } from "nsh-ui";

const results = Array.from({ length: 96 }, (_, i) => ({
  title: \`Quarterly report \${String(i + 1).padStart(2, "0")}\`,
  detail: \`Finance · updated \${(i % 28) + 1} days ago\`,
}));

const perPage = 4;

const pages = Math.ceil(results.length / perPage);

export function PaginationOverview() {
  const page = signal(5);
  const shown = () => results.slice((page() - 1) * perPage, page() * perPage);
  return (
    <View class="w-full sm:max-w-[560px] self-center gap-6">
      <Text class="-mb-3 text-sm text-muted-foreground">{\`\${results.length} results · page \${page()} of \${pages}\`}</Text>
      <View class="rounded-lg border border-border">
        {shown().map((r) => (
          <View class="gap-0.5 border-b border-border px-4 py-3 last:border-b-0">
            <Text class="text-sm font-medium text-foreground">{r.title}</Text>
            <Text class="text-xs text-muted-foreground">{r.detail}</Text>
          </View>
        ))}
      </View>
      <Pagination
        page={page()}
        totalPages={pages}
        compact={false}
        visiblePages={7}
        onChange={({ page: next }) => page.set(next)}
        accessibilityLabel="Results pages"
      ></Pagination>
    </View>
  );
}`,
    rust: ``,
  },

  compact: {
    tsx: `import { signal, Text, View } from "nsh";
import { Pagination } from "nsh-ui";

export function PaginationCompact() {
  const page = signal(3);
  return (
    <View class="w-full sm:max-w-[320px] self-center">
      <Pagination
        page={page()}
        totalPages={12}
        compact
        onChange={({ page: next }) => page.set(next)}
        accessibilityLabel="Photos"
      >
        <Text class="px-2 text-sm tabular-nums text-muted-foreground">{\`\${page()} / 12\`}</Text>
      </Pagination>
    </View>
  );
}`,
    rust: ``,
  },
};
