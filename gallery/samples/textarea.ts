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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, Size, Textarea, button, label, textarea};

#[component]
pub fn TextareaOverview() -> impl IntoElement {
    let feedback = signal(SharedString::default());
    let field = component_ref::<Textarea>();
    let topic = signal("Bug");
    view()
        .w_full()
        .max_w(px(420.0))
        .gap_4()
        .child(
            view()
                .gap_2()
                .child(label().html_for(field).child("Feedback"))
                .child(view().flex_row().flex_wrap().gap_1().children(
                    ["Bug", "Idea", "Question"].map(|name| {
                        button()
                            .size(Size::Xs)
                            .variant(move || {
                                if topic.get() == name {
                                    ButtonVariant::Secondary
                                } else {
                                    ButtonVariant::Ghost
                                }
                            })
                            .on_press(move |_: &_| topic.set(name))
                            .child(name)
                    }),
                ))
                .child(
                    textarea()
                        .component_ref(&field)
                        .value(move || Some(feedback.get()))
                        .on_change(move |value: &String| {
                            feedback.set(value.clone().into());
                        })
                        .placeholder(
                            "Tell us what happened, and what you expected. \\
                             Press Return for new lines: the field \\
                             grows with them.",
                        )
                        .max_length(500)
                        .accessibility_label("Feedback"),
                ),
        )
        .child(
            view()
                .flex_row()
                .items_center()
                .justify_between()
                .child(
                    text(move || {
                        let used = feedback.with(|f| f.encode_utf16().count());
                        format!("{used} / 500")
                    })
                    .text_xs()
                    .tabular_nums()
                    .text_color(move || theme().muted_foreground),
                )
                .child(
                    button()
                        .size(Size::Sm)
                        .disabled(move || feedback.get().trim().is_empty())
                        .child("Send feedback"),
                ),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{Size, input, textarea};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

#[component]
pub fn TextareaSizes() -> impl IntoElement {
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_6()
        .children(SIZES.map(|(size, name)| {
            view()
                .flex_1()
                .min_w_40()
                .gap_2()
                .child(
                    text(name)
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    input()
                        .size(size)
                        .placeholder("Title")
                        .accessibility_label(format!("Title, {name}")),
                )
                .child(
                    textarea()
                        .size(size)
                        .placeholder("Notes")
                        .accessibility_label(format!("Notes, {name}")),
                )
        }))
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{label, textarea};

#[derive(Default)]
struct State {
    label: &'static str,
    note: &'static str,
    value: &'static str,
    invalid: bool,
    readonly: bool,
    disabled: bool,
}

#[component]
pub fn TextareaStates() -> impl IntoElement {
    let states = [
        State {
            label: "Summary",
            note: "At least 20 characters.",
            value: "Too short",
            invalid: true,
            ..State::default()
        },
        State {
            label: "Build log",
            note: "Read-only: focusable, selectable",
            value: "✓ compiled 214 files\\n✓ 38 tests passed",
            readonly: true,
            ..State::default()
        },
        State {
            label: "Notes",
            note: "Disabled",
            value: "Archived with the project.",
            disabled: true,
            ..State::default()
        },
    ];
    view()
        .w_full()
        .flex_row()
        .flex_wrap()
        .gap_6()
        .children(states.map(|state| {
            view()
                .flex_1()
                .min_w_48()
                .gap_2()
                .child(label().disabled(state.disabled).child(state.label))
                .child(
                    view()
                        .gap_1()
                        .child(
                            textarea()
                                .default_value(state.value)
                                .invalid(state.invalid)
                                .readonly(state.readonly)
                                .disabled(state.disabled)
                                .accessibility_label(state.label),
                        )
                        .child(text(state.note).text_xs().text_color(
                            move || {
                                if state.invalid {
                                    theme().destructive
                                } else {
                                    theme().muted_foreground
                                }
                            },
                        )),
                )
        }))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::textarea;

#[component]
pub fn TextareaCapped() -> impl IntoElement {
    view().w_full().max_w_64().child(
        textarea()
            .max_h_28()
            .default_value(
                "Monday: plan\\nTuesday: build\\nWednesday: review\\n\\
                 Thursday: fix\\nFriday: ship\\nSaturday: rest\\nSunday: rest",
            )
            .accessibility_label("Capped"),
    )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::textarea;

#[component]
pub fn TextareaFixed() -> impl IntoElement {
    view().w_full().max_w_64().child(
        textarea()
            .h_32()
            .placeholder("Fixed at 128")
            .accessibility_label("Fixed"),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::textarea;

#[component]
pub fn TextareaControlled() -> impl IntoElement {
    let note = signal(SharedString::from("Draft notes for the weekly review."));
    view()
        .w_full()
        .max_w_72()
        .gap_2()
        .child(
            textarea()
                .cleanable(true)
                .value(move || Some(note.get()))
                .on_change(move |value: &String| note.set(value.clone().into()))
                .placeholder("Notes")
                .accessibility_label("Controlled notes, with a clear button"),
        )
        .child(
            text(move || format!("value: \\"{}\\"", note.get()))
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::textarea;

#[component]
pub fn TextareaUncontrolled() -> impl IntoElement {
    view().w_full().max_w_72().child(
        textarea()
            .cleanable(true)
            .default_value("First line\\nSecond line")
            .placeholder("Notes")
            .accessibility_label("Notes, with a clear button"),
    )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{button, kbd, kbd_group, textarea};

fn message(first: bool, message: SharedString) -> impl IntoElement {
    view()
        .max_w(relative(0.8))
        .rounded_lg()
        .px_3()
        .py_2()
        .map(|bubble| {
            if first {
                bubble.self_start().bg(move || theme().muted)
            } else {
                bubble.self_end().bg(move || theme().primary)
            }
        })
        .child(text(message).text_sm().text_color(move || {
            if first {
                theme().foreground
            } else {
                theme().primary_foreground
            }
        }))
}

#[component]
pub fn TextareaComposer() -> impl IntoElement {
    let draft = signal(SharedString::default());
    let sent = signal(vec![(
        0,
        SharedString::from("Is the release still on for Friday?"),
    )]);
    let send = move |value: &str| {
        let value = value.trim();
        if value.is_empty() {
            return;
        }
        sent.update(|sent| sent.push((sent.len(), value.to_owned().into())));
        draft.set("".into());
    };
    view()
        .w_full()
        .max_w(px(440.0))
        .self_center()
        .gap_3()
        .child(view().gap_2().child(each(
            sent,
            |(id, _)| *id,
            |row, _| {
                let (id, text) = row.get();
                message(id == 0, text)
            },
        )))
        .child(
            view()
                .flex_row()
                .items_end()
                .gap_2()
                .child(
                    view().flex_1().child(
                        textarea()
                            .submit_behavior(SubmitBehavior::Submit)
                            .value(move || Some(draft.get()))
                            .on_change(move |value: &String| {
                                draft.set(value.clone().into());
                            })
                            .on_submit(move |value: &String| send(value))
                            .placeholder("Write a reply")
                            .accessibility_label("Message"),
                    ),
                )
                .child(
                    button()
                        .on_press(move |_: &_| send(&draft.get()))
                        .disabled(move || draft.with(|d| d.trim().is_empty()))
                        .child("Send"),
                ),
        )
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(kbd().child("Return"))
                .child(
                    text("sends ·")
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                )
                .child(
                    kbd_group()
                        .child(kbd().child("Shift"))
                        .child(kbd().child("Return")),
                )
                .child(
                    text("breaks the line")
                        .text_xs()
                        .text_color(move || theme().muted_foreground),
                ),
        )
}`,
  },
};
