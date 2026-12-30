// Generated from `../pages/separator.tsx` and `tests/samples/separator.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Separator } from "nsh-ui";

const links = ["Blog", "Docs", "Source"];

export function SeparatorOverview() {
  return (
    <View class="w-full sm:max-w-[360px] gap-4">
      <View class="gap-1">
        <Text class="text-sm font-medium leading-none text-foreground">
          NSH Primitives
        </Text>
        <Text class="text-sm text-muted-foreground">
          Unstyled components for native apps.
        </Text>
      </View>
      <Separator />
      <View class="h-5 flex-row items-center gap-4">
        {links.flatMap((l, i) => [
          ...(i > 0 ? [<Separator orientation="vertical" />] : []),
          <Text class="text-sm text-foreground">{l}</Text>,
        ])}
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  short: {
    tsx: `import { Text, View } from "nsh";
import { Separator } from "nsh-ui";

const formats = ["Bold", "Italic", "Underline"];

export function SeparatorShort() {
  return (
    <View class="h-8 flex-row items-center gap-3 rounded-md border border-border px-3">
      {formats.flatMap((f, i) => [
        ...(i > 0
          ? [<Separator orientation="vertical" class="h-4 self-center" />]
          : []),
        <Text class="text-sm text-foreground">{f}</Text>,
      ])}
    </View>
  );
}`,
    rust: ``,
  },

  list: {
    tsx: `import { Text, View } from "nsh";
import { Separator } from "nsh-ui";

const settings = [
  { title: "Language", value: "English" },
  { title: "Time zone", value: "Europe/London" },
  { title: "Date format", value: "26 Nov 2026" },
];

export function SeparatorList() {
  return (
    <View class="w-full sm:max-w-64">
      {settings.map((s, i) => (
        <View>
          <If when={i > 0}>
            <Separator />
          </If>
          <View class="flex-row items-center justify-between py-3">
            <Text class="text-sm text-foreground">{s.title}</Text>
            <Text class="text-sm text-muted-foreground">{s.value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },
};
