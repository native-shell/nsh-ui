// Generated from `../pages/progress.tsx` and `tests/samples/progress.rs` by `website/scripts/samples.ts`.

export default {
  unknownLength: {
    tsx: `import { Text, View } from "nsh";
import { Progress } from "nsh-ui";

export function ProgressUnknownLength() {
  return (
    <View class="w-full sm:max-w-[420px] self-center gap-2">
      <Progress indeterminate accessibilityLabel="Connecting to the server" />
      <Text class="text-sm text-muted-foreground">
        Connecting to the server…
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::progress;

#[component]
pub fn ProgressUnknownLength() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(420.0))
        .self_center()
        .gap_2()
        .child(
            progress()
                .indeterminate(true)
                .accessibility_label("Connecting to the server"),
        )
        .child(
            text("Connecting to the server…")
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },

  label: {
    tsx: `import { Text, View } from "nsh";
import { Progress } from "nsh-ui";

export function ProgressLabel() {
  return (
    <View class="w-full sm:max-w-[420px] self-center gap-6">
      <Progress value={66}>
        <View class="flex-row justify-between">
          <Text class="text-sm text-muted-foreground">2 of 3 files</Text>
          <Text class="text-sm font-medium tabular-nums text-foreground">
            66%
          </Text>
        </View>
      </Progress>
      <Progress value={100}>
        <Text class="text-sm text-muted-foreground">Backup complete</Text>
      </Progress>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::progress;

#[component]
pub fn ProgressLabel() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(420.0))
        .self_center()
        .gap_6()
        .child(
            progress().value(66.0).child(
                view()
                    .flex_row()
                    .justify_between()
                    .child(
                        text("2 of 3 files")
                            .text_sm()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        text("66%")
                            .text_sm()
                            .font_weight(FontWeight::MEDIUM)
                            .tabular_nums()
                            .text_color(move || theme().foreground),
                    ),
            ),
        )
        .child(
            progress().value(100.0).child(
                text("Backup complete")
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            ),
        )
}`,
  },

  heightsColors: {
    tsx: `import { Text, View } from "nsh";
import { Progress } from "nsh-ui";

function StorageRow(props: {
  label: string;
  value: number;
  indicator: string;
}) {
  return (
    <View class="gap-2">
      <View class="flex-row justify-between">
        <Text class="text-sm text-foreground">{props.label}</Text>
        <Text class="text-sm tabular-nums text-muted-foreground">{\`\${props.value}%\`}</Text>
      </View>
      <Progress
        value={props.value}
        trackClass="h-1"
        indicatorClass={props.indicator}
        accessibilityLabel={props.label}
      />
    </View>
  );
}

export function ProgressHeightsColors() {
  return (
    <View class="w-full sm:max-w-[420px] self-center gap-6">
      <StorageRow label="Photos" value={72} indicator="bg-blue-600" />
      <StorageRow label="Documents" value={38} indicator="bg-green-600" />
      <StorageRow label="Storage used" value={91} indicator="bg-destructive" />
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::progress;

fn storage_row(
    label: &'static str,
    value: f32,
    indicator: &'static str,
) -> impl IntoElement {
    view()
        .gap_2()
        .child(
            view()
                .flex_row()
                .justify_between()
                .child(
                    text(label)
                        .text_sm()
                        .text_color(move || theme().foreground),
                )
                .child(
                    text(format!("{value}%"))
                        .text_sm()
                        .tabular_nums()
                        .text_color(move || theme().muted_foreground),
                ),
        )
        .child(
            progress()
                .value(value)
                .track_class("h-1")
                .indicator_class(indicator)
                .accessibility_label(label),
        )
}

#[component]
pub fn ProgressHeightsColors() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(420.0))
        .self_center()
        .gap_6()
        .child(storage_row("Photos", 72.0, "bg-blue-600"))
        .child(storage_row("Documents", 38.0, "bg-green-600"))
        .child(storage_row("Storage used", 91.0, "bg-destructive"))
}`,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
} from "nsh-ui";

const files = [
  { name: "report-2026.pdf", size: "2.4 MB" },
  { name: "screenshots.zip", size: "18.1 MB" },
  { name: "notes.md", size: "12 KB" },
];

export function ProgressOverview() {
  const done = signal([13, 48, 100]);
  const step = () =>
    done.set(done().map((v, i) => Math.min(100, v + [21, 17, 0][i])));
  const reset = () => done.set([0, 0, 0]);
  return (
    <Card class="w-full sm:max-w-[420px]">
      <CardHeader>
        <CardTitle>
          <Text>Uploading</Text>
        </CardTitle>
        <CardDescription>
          <Text>{\`\${done().filter((v) => v === 100).length} of \${files.length} files done\`}</Text>
        </CardDescription>
      </CardHeader>
      <CardContent class="gap-5">
        {files.map((f, i) => (
          <View class="gap-2">
            <View class="flex-row justify-between gap-3">
              <Text class="truncate text-sm font-medium">{f.name}</Text>
              <Text class="text-sm tabular-nums text-muted-foreground">
                {done()[i] === 100 ? f.size : \`\${done()[i]}%\`}
              </Text>
            </View>
            <Progress
              value={done()[i]}
              accessibilityLabel={\`Uploading \${f.name}\`}
            />
          </View>
        ))}
        <View class="flex-row gap-2">
          <Button
            size="sm"
            onPress={step}
            disabled={done().every((v) => v === 100)}
          >
            <Text>Continue</Text>
          </Button>
          <Button size="sm" variant="outline" onPress={reset}>
            <Text>Start over</Text>
          </Button>
        </View>
      </CardContent>
    </Card>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, button, card, card_content, card_description,
    card_header, card_title, progress,
};

const FILES: [(&str, &str); 3] = [
    ("report-2026.pdf", "2.4 MB"),
    ("screenshots.zip", "18.1 MB"),
    ("notes.md", "12 KB"),
];

#[component]
pub fn ProgressOverview() -> impl IntoElement {
    let done = signal([13.0_f32, 48.0, 100.0]);
    let step = move |_: &_| {
        let [a, b, c] = done.get();
        done.set([a + 21.0, b + 17.0, c].map(|v| v.min(100.0)));
    };
    let finished = move || done.get().iter().filter(|v| **v == 100.0).count();
    card()
        .w_full()
        .max_w(px(420.0))
        .child(card_header().child(card_title().child("Uploading")).child(
            card_description().child(text(move || {
                format!("{} of {} files done", finished(), FILES.len())
            })),
        ))
        .child(
            card_content()
                .gap_5()
                .children(FILES.into_iter().enumerate().map(
                    |(i, (name, size))| {
                        view()
                            .gap_2()
                            .child(
                                view()
                                    .flex_row()
                                    .justify_between()
                                    .gap_3()
                                    .child(
                                        text(name)
                                            .truncate()
                                            .text_sm()
                                            .font_weight(FontWeight::MEDIUM),
                                    )
                                    .child(
                                        text(move || match done.get()[i] {
                                            100.0 => size.to_owned(),
                                            v => format!("{v}%"),
                                        })
                                        .text_sm()
                                        .tabular_nums()
                                        .text_color(move || {
                                            theme().muted_foreground
                                        }),
                                    ),
                            )
                            .child(
                                progress()
                                    .value(move || done.get()[i])
                                    .accessibility_label(format!(
                                        "Uploading {name}"
                                    )),
                            )
                    },
                ))
                .child(
                    view()
                        .flex_row()
                        .gap_2()
                        .child(
                            button()
                                .size(Size::Sm)
                                .on_press(step)
                                .disabled(move || finished() == FILES.len())
                                .child("Continue"),
                        )
                        .child(
                            button()
                                .size(Size::Sm)
                                .variant(ButtonVariant::Outline)
                                .on_press(move |_: &_| done.set([0.0; 3]))
                                .child("Start over"),
                        ),
                ),
        )
}`,
  },
};
