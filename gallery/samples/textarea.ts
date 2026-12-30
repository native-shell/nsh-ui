// Generated from `../pages/textarea.tsx` and `tests/samples/textarea.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Label, Textarea, type TextareaRef } from "nsh-ui";

export function TextareaOverview() {
  const text = signal("");
  const field = signal<TextareaRef>();
  const topic = signal("Bug");
  return (
    <View class="w-full sm:max-w-[420px] gap-4">
      <View class="gap-2">
        <Label htmlFor={field()}>
          <Text>Feedback</Text>
        </Label>
        <View class="flex-row flex-wrap gap-1">
          {["Bug", "Idea", "Question"].map((t) => (
            <Button
              size="xs"
              variant={topic() === t ? "secondary" : "ghost"}
              onPress={() => topic.set(t)}
            >
              <Text>{t}</Text>
            </Button>
          ))}
        </View>
        <Textarea
          ref={field}
          value={text()}
          onChange={({ value }) => text.set(value)}
          placeholder="Tell us what happened, and what you expected. Press Return for new lines: the field grows with them."
          maxLength={500}
          accessibilityLabel="Feedback"
        />
      </View>
      <View class="flex-row items-center justify-between">
        <Text class="text-xs tabular-nums text-muted-foreground">{\`\${text().length} / 500\`}</Text>
        <Button size="sm" disabled={text().trim() === ""}>
          <Text>Send feedback</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import { Input, type Size, Textarea } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function TextareaSizes() {
  return (
    <View class="w-full flex-row flex-wrap gap-6">
      {sizes.map((size) => (
        <View class="flex-1 min-w-40 gap-2">
          <Text class="text-xs text-muted-foreground">{size}</Text>
          <Input
            size={size}
            placeholder="Title"
            accessibilityLabel={\`Title, \${size}\`}
          />
          <Textarea
            size={size}
            placeholder="Notes"
            accessibilityLabel={\`Notes, \${size}\`}
          />
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  states: {
    tsx: `import { Text, View } from "nsh";
import { Label, Textarea } from "nsh-ui";

const states: {
  label: string;
  note: string;
  value: string;
  invalid?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}[] = [
  {
    label: "Summary",
    note: "At least 20 characters.",
    value: "Too short",
    invalid: true,
  },
  {
    label: "Build log",
    note: "Read-only: focusable, selectable",
    value: "✓ compiled 214 files\\n✓ 38 tests passed",
    readonly: true,
  },
  {
    label: "Notes",
    note: "Disabled",
    value: "Archived with the project.",
    disabled: true,
  },
];

export function TextareaStates() {
  return (
    <View class="w-full flex-row flex-wrap gap-6">
      {states.map((s) => (
        <View class="flex-1 min-w-48 gap-2">
          <Label disabled={s.disabled}>
            <Text>{s.label}</Text>
          </Label>
          <View class="gap-1">
            <Textarea
              defaultValue={s.value}
              invalid={s.invalid}
              readonly={s.readonly}
              disabled={s.disabled}
              accessibilityLabel={s.label}
            />
            <Text
              class={\`text-xs \${s.invalid ? "text-destructive" : "text-muted-foreground"}\`}
            >
              {s.note}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  capped: {
    tsx: `import { View } from "nsh";
import { Textarea } from "nsh-ui";

export function TextareaCapped() {
  return (
    <View class="w-full sm:max-w-64">
      <Textarea
        class="max-h-28"
        defaultValue={
          "Monday: plan\\nTuesday: build\\nWednesday: review\\nThursday: fix\\nFriday: ship\\nSaturday: rest\\nSunday: rest"
        }
        accessibilityLabel="Capped"
      />
    </View>
  );
}`,
    rust: ``,
  },

  fixed: {
    tsx: `import { View } from "nsh";
import { Textarea } from "nsh-ui";

export function TextareaFixed() {
  return (
    <View class="w-full sm:max-w-64">
      <Textarea
        class="h-32"
        placeholder="Fixed at 128"
        accessibilityLabel="Fixed"
      />
    </View>
  );
}`,
    rust: ``,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import { Textarea } from "nsh-ui";

export function TextareaControlled() {
  const note = signal("Draft notes for the weekly review.");
  return (
    <View class="w-full max-w-72 gap-2">
      <Textarea
        cleanable
        value={note()}
        onChange={({ value }) => note.set(value)}
        placeholder="Notes"
        accessibilityLabel="Controlled notes, with a clear button"
      />
      <Text class="text-xs text-muted-foreground">{\`value: "\${note()}"\`}</Text>
    </View>
  );
}`,
    rust: ``,
  },

  uncontrolled: {
    tsx: `import { View } from "nsh";
import { Textarea } from "nsh-ui";

export function TextareaUncontrolled() {
  return (
    <View class="w-full max-w-72">
      <Textarea
        cleanable
        defaultValue={"First line\\nSecond line"}
        placeholder="Notes"
        accessibilityLabel="Notes, with a clear button"
      />
    </View>
  );
}`,
    rust: ``,
  },

  composer: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Kbd, KbdGroup, Textarea } from "nsh-ui";

export function TextareaComposer() {
  const draft = signal("");
  const sent = signal<string[]>(["Is the release still on for Friday?"]);
  const send = (value: string) => {
    if (value.trim() === "") return;
    sent.update((list) => [...list, value.trim()]);
    draft.set("");
  };
  return (
    <View class="w-full sm:max-w-[440px] self-center gap-3">
      <View class="gap-2">
        {sent().map((m, i) => (
          <View
            class={\`max-w-[80%] rounded-lg px-3 py-2 \${i === 0 ? "self-start bg-muted" : "self-end bg-primary"}\`}
          >
            <Text
              class={\`text-sm \${i === 0 ? "text-foreground" : "text-primary-foreground"}\`}
            >
              {m}
            </Text>
          </View>
        ))}
      </View>
      <View class="flex-row items-end gap-2">
        <View class="flex-1">
          <Textarea
            submitBehavior="submit"
            value={draft()}
            onChange={({ value }) => draft.set(value)}
            onSubmit={({ value }) => send(value)}
            placeholder="Write a reply"
            accessibilityLabel="Message"
          />
        </View>
        <Button onPress={() => send(draft())} disabled={draft().trim() === ""}>
          <Text>Send</Text>
        </Button>
      </View>
      <View class="flex-row items-center gap-2">
        <Kbd>
          <Text>Return</Text>
        </Kbd>
        <Text class="text-xs text-muted-foreground">sends ·</Text>
        <KbdGroup>
          <Kbd>
            <Text>Shift</Text>
          </Kbd>
          <Kbd>
            <Text>Return</Text>
          </Kbd>
        </KbdGroup>
        <Text class="text-xs text-muted-foreground">breaks the line</Text>
      </View>
    </View>
  );
}`,
    rust: ``,
  },
};
