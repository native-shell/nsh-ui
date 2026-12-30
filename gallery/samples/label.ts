// Generated from `../pages/label.tsx` and `tests/samples/label.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Input,
  type InputRef,
  Label,
  Textarea,
  type TextareaRef,
} from "nsh-ui";

export function LabelOverview() {
  const name = signal<InputRef>();
  const slug = signal<InputRef>();
  const about = signal<TextareaRef>();
  return (
    <View class="w-full sm:max-w-[400px] gap-5">
      <View class="gap-2">
        <Label htmlFor={name()}>
          <Text>Project name</Text>
        </Label>
        <Input
          ref={name}
          placeholder="Acme Web"
          accessibilityLabel="Project name"
        />
      </View>
      <View class="gap-2">
        <Label htmlFor={slug()}>
          <Text>Address</Text>
          <Text class="font-normal text-muted-foreground">acme.app/</Text>
        </Label>
        <Input
          ref={slug}
          placeholder="acme-web"
          autoCapitalize="none"
          accessibilityLabel="Address"
        />
      </View>
      <View class="gap-2">
        <Label htmlFor={about()}>
          <Text>Description</Text>
        </Label>
        <Textarea
          ref={about}
          placeholder="What the project is for"
          accessibilityLabel="Description"
        />
      </View>
      <Text class="text-xs text-muted-foreground">
        Press a label: its field takes the focus.
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  withElements: {
    tsx: `import { Text, View } from "nsh";
import { Badge, Icon, Label } from "nsh-ui";

export function LabelWithElements() {
  return (
    <View class="flex-row flex-wrap items-center gap-10">
      <Label>
        <Icon name="plus" />
        <Text>New project</Text>
      </Label>
      <Label>
        <Text>API key</Text>
        <Text class="font-normal text-muted-foreground">(optional)</Text>
      </Label>
      <Label>
        <Text>Webhooks</Text>
        <Badge variant="secondary">
          <Text>Beta</Text>
        </Badge>
      </Label>
    </View>
  );
}`,
    rust: ``,
  },

  lineHeight: {
    tsx: `import { Text, View } from "nsh";
import { Label } from "nsh-ui";

const lineHeightSamples = [
  "Typography gjpqy",
  "显示名称",
  "表示名 · 표시 이름",
];

export function LabelLineHeight() {
  return (
    <View class="flex-row flex-wrap items-center gap-10">
      {lineHeightSamples.map((t) => (
        <View class="bg-muted">
          <Label>
            <Text>{t}</Text>
          </Label>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  locked: {
    tsx: `import { signal, Text, View } from "nsh";
import { Input, type InputRef, Label, Switch } from "nsh-ui";

export function LabelLocked() {
  const locked = signal(true);
  const field = signal<InputRef>();
  return (
    <View class="items-center gap-4">
      <View class="w-full sm:max-w-72 gap-2">
        <Label htmlFor={field()} disabled={locked()}>
          <Text>Account ID</Text>
        </Label>
        <Input
          ref={field}
          disabled={locked()}
          defaultValue="ACC-20931"
          accessibilityLabel="Account ID"
        />
      </View>
      <Switch
        checked={!locked()}
        onChange={(e) => locked.set(!e.checked)}
        size="sm"
      >
        <Text>Allow editing</Text>
      </Switch>
    </View>
  );
}`,
    rust: ``,
  },
};
