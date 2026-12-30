// Generated from `../pages/spinner.tsx` and `tests/samples/spinner.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import { Icon as Glyph } from "nsh-icon";
import { FileText } from "nsh-icon-lucide";
import { Badge, Icon, Spinner } from "nsh-ui";

const uploads = [
  { name: "quarterly-report.pdf", size: "2.4 MB", state: "done" },
  { name: "design-review.fig", size: "18.1 MB", state: "uploading" },
  { name: "team-photo.jpg", size: "4.7 MB", state: "waiting" },
];

export function SpinnerOverview() {
  return (
    <View class="w-full sm:max-w-[400px] rounded-lg border border-border">
      {uploads.map((u, i) => (
        <View
          class={\`h-14 flex-row items-center gap-3 px-4 \${i > 0 ? "border-t border-border" : ""}\`}
        >
          <View class="size-8 items-center justify-center rounded-md bg-muted">
            <Glyph icon={FileText} size={16} class="text-muted-foreground" />
          </View>
          <View class="flex-1 gap-0.5">
            <Text class="truncate text-sm font-medium text-foreground">
              {u.name}
            </Text>
            <Text class="text-xs text-muted-foreground">{u.size}</Text>
          </View>
          {u.state === "done" ? (
            <Badge variant="secondary">
              <Icon name="check" />
              <Text>Uploaded</Text>
            </Badge>
          ) : u.state === "uploading" ? (
            <View class="flex-row items-center gap-2">
              <Spinner size="xs" class="text-muted-foreground" />
              <Text class="text-xs text-muted-foreground">Uploading</Text>
            </View>
          ) : (
            <Text class="text-xs text-muted-foreground">Waiting</Text>
          )}
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import { type Size, Spinner } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function SpinnerSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-8">
      {sizes.map((s) => (
        <Spinner size={s} />
      ))}
      <Spinner class="size-8" />
    </View>
  );
}`,
    rust: ``,
  },

  colors: {
    tsx: `import { View } from "nsh";
import { Spinner } from "nsh-ui";

const colors = [
  { class: "text-foreground", label: "foreground" },
  { class: "text-muted-foreground", label: "muted" },
  { class: "text-primary", label: "primary" },
  { class: "text-destructive", label: "destructive" },
];

export function SpinnerColors() {
  return (
    <View class="flex-row flex-wrap items-center gap-8">
      {colors.map((c) => (
        <Spinner class={c.class} />
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  statusLine: {
    tsx: `import { Text, View } from "nsh";
import { Spinner } from "nsh-ui";

export function SpinnerStatusLine() {
  return (
    <View class="flex-row items-center gap-2">
      <Spinner size="sm" class="text-muted-foreground" />
      <Text class="text-sm text-muted-foreground">Syncing 3 of 12 files…</Text>
    </View>
  );
}`,
    rust: ``,
  },

  inButtons: {
    tsx: `import { Text, View } from "nsh";
import { Button, Spinner } from "nsh-ui";

export function SpinnerInButtons() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button variant="outline" size="sm" disabled>
        <Spinner />
        <Text>Please wait</Text>
      </Button>
      <Button size="sm" loading>
        <Text>Deploying</Text>
      </Button>
    </View>
  );
}`,
    rust: ``,
  },
};
