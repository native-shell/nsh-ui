// Generated from `../pages/shimmer.tsx` and `tests/samples/shimmer.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { effect, signal, Text, untracked, View } from "nsh";
import { Button, Card, CardContent, Shimmer } from "nsh-ui";

const steps = ["Thinking…", "Searching 4 sources…", "Writing the answer…"];

export function ShimmerOverview() {
  const step = signal(0);
  const round = signal(0);
  // Each round's timers go with it: Ask again starts over, and leaving the
  // page stops them.
  effect(() => {
    round();
    untracked(() => step.set(0));
    const timers = [1, 2, 3].map((n) =>
      setTimeout(() => step.set(n), n * 2400),
    );
    return () => timers.forEach(clearTimeout);
  });
  const run = () => round.set(round() + 1);
  return (
    <View class="w-full sm:max-w-[440px] gap-4">
      <View class="self-end rounded-lg bg-secondary px-3 py-2">
        <Text class="text-sm text-secondary-foreground">
          How did revenue change last quarter?
        </Text>
      </View>
      <Card class="w-full">
        <CardContent class="gap-3">
          {step() < 3 ? (
            <Shimmer class="text-sm">{steps[step()]}</Shimmer>
          ) : (
            <Text class="text-sm text-card-foreground">
              Revenue grew 12% over the quarter before, led by the new
              subscription plans.
            </Text>
          )}
        </CardContent>
      </Card>
      <View class="flex-row justify-end">
        <Button size="sm" variant="outline" onPress={run}>
          <Text>Ask again</Text>
        </Button>
      </View>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, Size, button, card, card_content, shimmer};

const STEPS: [&str; 3] =
    ["Thinking…", "Searching 4 sources…", "Writing the answer…"];

#[component]
pub fn ShimmerOverview() -> impl IntoElement {
    let step = signal(0);
    let round = signal(0);
    // Each round's timers go with it: Ask again starts over, and leaving the
    // page stops them.
    effect(move || {
        round.get();
        step.set(0);
        for n in 1..=STEPS.len() {
            set_timeout(Duration::from_millis(2400 * n as u64), move || {
                step.set(n);
            });
        }
    });
    view()
        .w_full()
        .max_w(px(440.0))
        .gap_4()
        .child(
            view()
                .self_end()
                .rounded_lg()
                .bg(move || theme().secondary)
                .px_3()
                .py_2()
                .child(
                    text("How did revenue change last quarter?")
                        .text_sm()
                        .text_color(move || theme().secondary_foreground),
                ),
        )
        .child(card().w_full().child(card_content().gap_3().child(dynamic(
            move || {
                match STEPS.get(step.get()) {
                Some(now) => shimmer().text_sm().children(*now).into_element(),
                None => text(
                    "Revenue grew 12% over the quarter before, led by the new \\
                     subscription plans.",
                )
                .text_sm()
                .text_color(move || theme().card_foreground)
                .into_element(),
            }
            },
        ))))
        .child(
            view().flex_row().justify_end().child(
                button()
                    .size(Size::Sm)
                    .variant(ButtonVariant::Outline)
                    .on_press(move |_: &_| round.set(round.get() + 1))
                    .child("Ask again"),
            ),
        )
}`,
  },

  small: {
    tsx: `import { View } from "nsh";
import { Shimmer } from "nsh-ui";

const sizes = ["text-xs", "text-sm", "text-base", "text-lg"];

export function ShimmerSmall() {
  return (
    <View class="items-start gap-3">
      {sizes.map((s) => (
        <Shimmer class={s}>Generating…</Shimmer>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::shimmer;

#[component]
pub fn ShimmerSmall() -> impl IntoElement {
    view().items_start().gap_3().children(
        [
            shimmer().text_xs(),
            shimmer().text_sm(),
            shimmer().text_base(),
            shimmer().text_lg(),
        ]
        .map(|line| line.children("Generating…")),
    )
}`,
  },

  medium: {
    tsx: `import { View } from "nsh";
import { Shimmer } from "nsh-ui";

export function ShimmerMedium() {
  return (
    <View class="items-start gap-3">
      <Shimmer class="text-sm font-medium">Thinking…</Shimmer>
      <View class="w-[220px]">
        <Shimmer class="text-sm">
          Reading the quarterly report and the notes from last week’s review…
        </Shimmer>
      </View>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::shimmer;

#[component]
pub fn ShimmerMedium() -> impl IntoElement {
    view()
        .items_start()
        .gap_3()
        .child(
            shimmer()
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .children("Thinking…"),
        )
        .child(view().w(px(220.0)).child(shimmer().text_sm().children(
            "Reading the quarterly report and the notes \\
             from last week’s review…",
        )))
}`,
  },

  statusLine: {
    tsx: `import { View } from "nsh";
import { Shimmer, Spinner, ThemeScope } from "nsh-ui";

export function ShimmerStatusLine() {
  return (
    <View class="items-start gap-3">
      <View class="flex-row items-center gap-2">
        <Spinner size="sm" class="text-muted-foreground" />
        <Shimmer class="text-sm">Syncing 3 of 12 files…</Shimmer>
      </View>
      <ThemeScope tokens={{ "shimmer-animate": 0 }}>
        <Shimmer class="text-sm">Syncing 3 of 12 files…</Shimmer>
      </ThemeScope>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{ScopeTokens, Size, shimmer, spinner, theme_scope};

#[component]
pub fn ShimmerStatusLine() -> impl IntoElement {
    view()
        .items_start()
        .gap_3()
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(
                    spinner()
                        .size(Size::Sm)
                        .text_color(move || theme().muted_foreground),
                )
                .child(shimmer().text_sm().children("Syncing 3 of 12 files…")),
        )
        .child(
            theme_scope()
                .tokens(ScopeTokens::new().set("shimmer-animate", 0))
                .child(shimmer().text_sm().children("Syncing 3 of 12 files…")),
        )
}`,
  },

  card: {
    tsx: `import { Card, CardContent, Shimmer } from "nsh-ui";

export function ShimmerCard() {
  return (
    <Card class="w-full sm:max-w-[320px]">
      <CardContent>
        <Shimmer class="text-sm">Preparing your report…</Shimmer>
      </CardContent>
    </Card>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{card, card_content, shimmer};

#[component]
pub fn ShimmerCard() -> impl IntoElement {
    card().w_full().max_w(px(320.0)).child(
        card_content()
            .child(shimmer().text_sm().children("Preparing your report…")),
    )
}`,
  },
};
