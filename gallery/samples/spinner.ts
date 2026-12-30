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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_icon::icon as glyph;
use nsh_icon_lucide::Lucide;
use nsh_ui::{BadgeVariant, IconName, Size, badge, icon, spinner};

enum State {
    Done,
    Uploading,
    Waiting,
}

const UPLOADS: [(&str, &str, State); 3] = [
    ("quarterly-report.pdf", "2.4 MB", State::Done),
    ("design-review.fig", "18.1 MB", State::Uploading),
    ("team-photo.jpg", "4.7 MB", State::Waiting),
];

fn note(content: &'static str) -> Text {
    text(content)
        .text_xs()
        .text_color(move || theme().muted_foreground)
}

#[component]
pub fn SpinnerOverview() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(400.0))
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .children(UPLOADS.into_iter().enumerate().map(
            |(i, (name, size, state))| {
                view()
                    .h_14()
                    .flex_row()
                    .items_center()
                    .gap_3()
                    .px_4()
                    .when(i > 0, |row| {
                        row.border_t_1().border_color(move || theme().border)
                    })
                    .child(
                        view()
                            .size_8()
                            .items_center()
                            .justify_center()
                            .rounded_md()
                            .bg(move || theme().muted)
                            .child(
                                glyph(Lucide::FileText).text_color(move || {
                                    theme().muted_foreground
                                }),
                            ),
                    )
                    .child(
                        view()
                            .flex_1()
                            .gap_0p5()
                            .child(
                                text(name)
                                    .truncate()
                                    .text_sm()
                                    .font_weight(FontWeight::MEDIUM)
                                    .text_color(move || theme().foreground),
                            )
                            .child(note(size)),
                    )
                    .child(match state {
                        State::Done => badge()
                            .variant(BadgeVariant::Secondary)
                            .child(icon().name(IconName::Check))
                            .child("Uploaded")
                            .into_element(),
                        State::Uploading => {
                            view()
                                .flex_row()
                                .items_center()
                                .gap_2()
                                .child(spinner().size(Size::Xs).text_color(
                                    move || theme().muted_foreground,
                                ))
                                .child(note("Uploading"))
                                .into_element()
                        }
                        State::Waiting => note("Waiting").into_element(),
                    })
            },
        ))
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, spinner};

const SIZES: [Size; 4] = [Size::Xs, Size::Sm, Size::Md, Size::Lg];

#[component]
pub fn SpinnerSizes() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_8()
        .children(SIZES.map(|size| spinner().size(size)))
        .child(spinner().size_8())
}`,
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
    rust: `use nsh_base::{Theme, theme};
use nsh_core::prelude::*;
use nsh_ui::spinner;

const COLORS: [fn(&Theme) -> AdaptiveColor; 4] = [
    |theme| theme.foreground,
    |theme| theme.muted_foreground,
    |theme| theme.primary,
    |theme| theme.destructive,
];

#[component]
pub fn SpinnerColors() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_8()
        .children(
            COLORS.map(|color| spinner().text_color(move || color(&theme()))),
        )
}`,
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
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{Size, spinner};

#[component]
pub fn SpinnerStatusLine() -> impl IntoElement {
    view()
        .flex_row()
        .items_center()
        .gap_2()
        .child(
            spinner()
                .size(Size::Sm)
                .text_color(move || theme().muted_foreground),
        )
        .child(
            text("Syncing 3 of 12 files…")
                .text_sm()
                .text_color(move || theme().muted_foreground),
        )
}`,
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
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, Size, button, spinner};

#[component]
pub fn SpinnerInButtons() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(
            button()
                .variant(ButtonVariant::Outline)
                .size(Size::Sm)
                .disabled(true)
                .child(spinner())
                .child("Please wait"),
        )
        .child(button().size(Size::Sm).loading(true).child("Deploying"))
}`,
  },
};
