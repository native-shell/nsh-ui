// Generated from `../pages/skeleton.tsx` and `tests/samples/skeleton.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Button, Card, CardContent, CardHeader, Skeleton } from "nsh-ui";

const posts = [
  {
    initials: "OM",
    name: "Olivia Martin",
    text: "Shipped the new billing page. Thanks for the reviews, everyone!",
  },
  {
    initials: "JL",
    name: "Jackson Lee",
    text: "The staging database moves to the new cluster on Friday.",
  },
];

export function SkeletonOverview() {
  const loading = signal(true);
  const reload = () => {
    loading.set(true);
    setTimeout(() => loading.set(false), 1800);
  };
  return (
    <View class="w-full sm:max-w-[400px] gap-4">
      <Card class="w-full">
        <CardHeader>
          <View class="flex-row items-center justify-between">
            <Text class="text-sm font-semibold text-card-foreground">
              Team updates
            </Text>
            <Button
              size="xs"
              variant="outline"
              onPress={() => (loading() ? loading.set(false) : reload())}
            >
              <Text>{loading() ? "Show posts" : "Reload"}</Text>
            </Button>
          </View>
        </CardHeader>
        <CardContent class="gap-5">
          {posts.map((p) => (
            <View class="flex-row items-start gap-3">
              {loading() ? (
                <>
                  <Skeleton class="size-9 rounded-full" />
                  <View
                    class="flex-1 gap-2 pt-1"
                    accessibilityLabel="Loading post"
                    accessibilityState={{ busy: true }}
                  >
                    <Skeleton class="h-3.5 w-28" />
                    <Skeleton class="h-3 w-full" />
                    <Skeleton class="h-3 w-3/5" />
                  </View>
                </>
              ) : (
                <>
                  <View class="size-9 items-center justify-center rounded-full bg-muted">
                    <Text class="text-xs font-medium text-muted-foreground">
                      {p.initials}
                    </Text>
                  </View>
                  <View class="flex-1 gap-1">
                    <Text class="text-sm font-medium text-card-foreground">
                      {p.name}
                    </Text>
                    <Text class="text-sm text-muted-foreground">{p.text}</Text>
                  </View>
                </>
              )}
            </View>
          ))}
        </CardContent>
      </Card>
    </View>
  );
}`,
    rust: `use std::time::Duration;

use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, button, card, card_content, card_header, skeleton,
};

struct Post {
    initials: &'static str,
    name: &'static str,
    text: &'static str,
}

const POSTS: [Post; 2] = [
    Post {
        initials: "OM",
        name: "Olivia Martin",
        text: "Shipped the new billing page. Thanks for the reviews, everyone!",
    },
    Post {
        initials: "JL",
        name: "Jackson Lee",
        text: "The staging database moves to the new cluster on Friday.",
    },
];

fn placeholder() -> [AnyElement; 2] {
    [
        skeleton().size_9().rounded_full().into_element(),
        view()
            .flex_1()
            .gap_2()
            .pt_1()
            .label("Loading post")
            .accessibility_state(AccessibilityState {
                busy: true,
                ..Default::default()
            })
            .child(skeleton().h_3p5().w_28())
            .child(skeleton().h_3().w_full())
            .child(skeleton().h_3().w(relative(0.6)))
            .into_element(),
    ]
}

fn content(post: &Post) -> [AnyElement; 2] {
    [
        view()
            .size_9()
            .items_center()
            .justify_center()
            .rounded_full()
            .bg(move || theme().muted)
            .child(
                text(post.initials)
                    .text_xs()
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(move || theme().muted_foreground),
            )
            .into_element(),
        view()
            .flex_1()
            .gap_1()
            .child(
                text(post.name)
                    .text_sm()
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(move || theme().card_foreground),
            )
            .child(
                text(post.text)
                    .text_sm()
                    .text_color(move || theme().muted_foreground),
            )
            .into_element(),
    ]
}

#[component]
pub fn SkeletonOverview() -> impl IntoElement {
    let loading = signal(true);
    let toggle = move |_: &_| {
        if loading.get() {
            loading.set(false);
        } else {
            loading.set(true);
            set_timeout(Duration::from_millis(1800), move || {
                loading.set(false)
            });
        }
    };
    view().w_full().max_w(px(400.0)).gap_4().child(
        card()
            .w_full()
            .child(
                card_header().child(
                    view()
                        .flex_row()
                        .items_center()
                        .justify_between()
                        .child(
                            text("Team updates")
                                .text_sm()
                                .font_weight(FontWeight::SEMIBOLD)
                                .text_color(move || theme().card_foreground),
                        )
                        .child(
                            button()
                                .size(Size::Xs)
                                .variant(ButtonVariant::Outline)
                                .on_press(toggle)
                                .child(text(move || {
                                    if loading.get() {
                                        "Show posts"
                                    } else {
                                        "Reload"
                                    }
                                })),
                        ),
                ),
            )
            .child(card_content().gap_5().children(POSTS.map(|post| {
                view().flex_row().items_start().gap_3().child(
                    when(move || loading.get(), placeholder)
                        .otherwise(move || content(&post)),
                )
            }))),
    )
}`,
  },

  profile: {
    tsx: `import { View } from "nsh";
import { Skeleton } from "nsh-ui";

const lines = ["w-full sm:w-[250px]", "w-4/5 sm:w-[200px]"];

export function SkeletonProfile() {
  return (
    <View
      class="w-full flex-row items-center gap-4 sm:w-auto"
      accessibilityLabel="Loading profile"
      accessibilityState={{ busy: true }}
    >
      <Skeleton class="size-12 rounded-full" />
      <View class="flex-1 gap-2 sm:flex-none">
        {lines.map((w) => (
          <Skeleton class={\`h-4 \${w}\`} />
        ))}
      </View>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::skeleton;

#[component]
pub fn SkeletonProfile() -> impl IntoElement {
    view()
        .w(auto())
        .flex_row()
        .items_center()
        .gap_4()
        .label("Loading profile")
        .accessibility_state(AccessibilityState {
            busy: true,
            ..Default::default()
        })
        .child(skeleton().size_12().rounded_full())
        .child(
            view()
                .flex_none()
                .gap_2()
                .children([250.0, 200.0].map(|w| skeleton().h_4().w(px(w)))),
        )
}`,
  },

  card: {
    tsx: `import { View } from "nsh";
import { Skeleton } from "nsh-ui";

const lines = ["w-full sm:w-[250px]", "w-4/5 sm:w-[200px]"];

export function SkeletonCard() {
  return (
    <View
      class="w-full gap-3 sm:w-auto"
      accessibilityLabel="Loading card"
      accessibilityState={{ busy: true }}
    >
      <Skeleton class="h-[125px] w-full sm:w-[250px] rounded-xl" />
      <View class="gap-2">
        {lines.map((w) => (
          <Skeleton class={\`h-4 \${w}\`} />
        ))}
      </View>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::skeleton;

#[component]
pub fn SkeletonCard() -> impl IntoElement {
    view()
        .w(auto())
        .gap_3()
        .label("Loading card")
        .accessibility_state(AccessibilityState {
            busy: true,
            ..Default::default()
        })
        .child(skeleton().h(px(125.0)).w(px(250.0)).rounded_xl())
        .child(
            view()
                .gap_2()
                .children([250.0, 200.0].map(|w| skeleton().h_4().w(px(w)))),
        )
}`,
  },

  table: {
    tsx: `import { Text, View } from "nsh";
import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-ui";

const columns = ["w-24", "flex-1", "w-28"];

export function SkeletonTable() {
  return (
    <View
      class="w-full sm:max-w-[560px] self-center overflow-hidden rounded-lg border border-border"
      accessibilityState={{ busy: true }}
    >
      <Table size="lg" accessibilityLabel="Loading invoices">
        <TableHeader>
          <TableRow>
            <TableHead class={\`\${columns[0]} flex-none pl-4\`}>
              <Text>Invoice</Text>
            </TableHead>
            <TableHead class={columns[1]}>
              <Text>Customer</Text>
            </TableHead>
            <TableHead class={\`\${columns[2]} flex-none items-end pr-4\`}>
              <Text>Amount</Text>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[0, 1, 2, 3].map((i) => (
            <TableRow>
              <TableCell class={\`\${columns[0]} flex-none pl-4\`}>
                <Skeleton class="h-3.5 w-full" />
              </TableCell>
              <TableCell class={columns[1]}>
                <Skeleton class={\`h-3.5 \${i % 2 ? "w-1/2" : "w-2/3"}\`} />
              </TableCell>
              <TableCell class={\`\${columns[2]} flex-none items-end pr-4\`}>
                <Skeleton class="h-3.5 w-full" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    Size, skeleton, table, table_body, table_cell, table_head, table_header,
    table_row,
};

#[component]
pub fn SkeletonTable() -> impl IntoElement {
    view()
        .w_full()
        .max_w(px(560.0))
        .self_center()
        .overflow_hidden()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .accessibility_state(AccessibilityState {
            busy: true,
            ..Default::default()
        })
        .child(
            table()
                .size(Size::Lg)
                .accessibility_label("Loading invoices")
                .child(
                    table_header().child(
                        table_row()
                            .child(
                                table_head()
                                    .flex_none()
                                    .basis_24()
                                    .pl_4()
                                    .child("Invoice"),
                            )
                            .child(table_head().flex_1().child("Customer"))
                            .child(
                                table_head()
                                    .flex_none()
                                    .basis_28()
                                    .items_end()
                                    .pr_4()
                                    .child("Amount"),
                            ),
                    ),
                )
                .child(table_body().children(
                    [2.0 / 3.0, 0.5, 2.0 / 3.0, 0.5].map(|width| {
                        table_row()
                            .child(
                                table_cell()
                                    .flex_none()
                                    .basis_24()
                                    .pl_4()
                                    .child(skeleton().h_3p5().w_full()),
                            )
                            .child(
                                table_cell().flex_1().child(
                                    skeleton().h_3p5().w(relative(width)),
                                ),
                            )
                            .child(
                                table_cell()
                                    .flex_none()
                                    .basis_28()
                                    .items_end()
                                    .pr_4()
                                    .child(skeleton().h_3p5().w_full()),
                            )
                    }),
                )),
        )
}`,
  },
};
