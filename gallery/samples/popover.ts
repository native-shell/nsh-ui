// Generated from `../pages/popover.tsx` and `tests/samples/popover.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Input,
  type InputRef,
  Label,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-ui";

function DimensionsPopover() {
  const fields = [
    { label: "Width", value: "100%" },
    { label: "Max. width", value: "300px" },
    { label: "Height", value: "25px" },
    { label: "Max. height", value: "none" },
  ];
  const open = signal(true);
  return (
    <Popover
      open={open()}
      onOpenChange={(e) => open.set(e.open)}
      class="w-80"
      trigger={
        <Button variant="outline">
          <Text>Open popover</Text>
        </Button>
      }
    >
      <View class="gap-4">
        <PopoverHeader>
          <PopoverTitle>
            <Text>Dimensions</Text>
          </PopoverTitle>
          <PopoverDescription>
            <Text>Set the dimensions for the layer.</Text>
          </PopoverDescription>
        </PopoverHeader>
        <View class="gap-2">
          {fields.map((f) => {
            const field = signal<InputRef>();
            return (
              <View class="flex-row items-center gap-4">
                <View class="w-24">
                  <Label htmlFor={field()}>
                    <Text>{f.label}</Text>
                  </Label>
                </View>
                <View class="flex-1">
                  <Input ref={field} size="sm" defaultValue={f.value} />
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </Popover>
  );
}

export function PopoverOverview() {
  return <DimensionsPopover />;
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Input, PopoverEvent, Size, button, input, label, popover,
    popover_description, popover_header, popover_title,
};

const FIELDS: [(&str, &str); 4] = [
    ("Width", "100%"),
    ("Max. width", "300px"),
    ("Height", "25px"),
    ("Max. height", "none"),
];

#[component]
pub fn PopoverOverview() -> impl IntoElement {
    let open = signal(true);
    popover()
        .open(move || Some(open.get()))
        .on_open_change(move |e: &PopoverEvent| {
            if let PopoverEvent::OpenChange(next, _) = e {
                open.set(*next);
            }
        })
        .style(|s| s.w_80())
        .trigger(
            button()
                .variant(ButtonVariant::Outline)
                .child("Open popover"),
        )
        .child(
            view()
                .gap_4()
                .child(
                    popover_header()
                        .child(popover_title().child("Dimensions"))
                        .child(
                            popover_description()
                                .child("Set the dimensions for the layer."),
                        ),
                )
                .child(view().gap_2().children(FIELDS.map(|(name, value)| {
                    let field = component_ref::<Input>();
                    view()
                        .flex_row()
                        .items_center()
                        .gap_4()
                        .child(
                            view()
                                .w_24()
                                .child(label().html_for(field).child(name)),
                        )
                        .child(
                            view().flex_1().child(
                                input()
                                    .component_ref(&field)
                                    .size(Size::Sm)
                                    .default_value(value),
                            ),
                        )
                }))),
        )
}`,
  },

  placement: {
    tsx: `import { Text, View } from "nsh";
import {
  Button,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "nsh-ui";

const sides = ["top", "right", "bottom", "left"] as const;

const title = (s: string) => s[0].toUpperCase() + s.slice(1);

export function PopoverPlacement() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sides.map((p) => (
        <Popover
          placement={p}
          trigger={
            <Button variant="outline">
              <Text>{title(p)}</Text>
            </Button>
          }
        >
          <PopoverHeader>
            <PopoverTitle>
              <Text>{\`Placed \${p}\`}</Text>
            </PopoverTitle>
            <PopoverDescription>
              <Text>It moves 8 points toward the trigger as it opens.</Text>
            </PopoverDescription>
          </PopoverHeader>
        </Popover>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, button, popover, popover_description, popover_header,
    popover_title,
};

const SIDES: [(Placement, &str, &str); 4] = [
    (Placement::Top, "Top", "Placed top"),
    (Placement::Right, "Right", "Placed right"),
    (Placement::Bottom, "Bottom", "Placed bottom"),
    (Placement::Left, "Left", "Placed left"),
];

#[component]
pub fn PopoverPlacement() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(SIDES.map(|(side, name, title)| {
            popover()
                .placement(side)
                .trigger(button().variant(ButtonVariant::Outline).child(name))
                .child(
                    popover_header().child(popover_title().child(title)).child(
                        popover_description().child(
                            "It moves 8 points toward the trigger as it opens.",
                        ),
                    ),
                )
        }))
}`,
  },

  align: {
    tsx: `import { Text, View } from "nsh";
import { Button, Popover } from "nsh-ui";

const aligns = ["start", "center", "end"] as const;

const title = (s: string) => s[0].toUpperCase() + s.slice(1);

export function PopoverAlign() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {aligns.map((a) => (
        <Popover
          align={a}
          class="w-56"
          trigger={
            <Button variant="outline">
              <Text>{title(a)}</Text>
            </Button>
          }
        >
          <Text class="text-sm">{\`Aligned to the trigger's \${a}.\`}</Text>
        </Popover>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ButtonVariant, button, popover};

const ALIGNS: [(Align, &str, &str); 3] = [
    (Align::Start, "Start", "Aligned to the trigger's start."),
    (Align::Center, "Center", "Aligned to the trigger's center."),
    (Align::End, "End", "Aligned to the trigger's end."),
];

#[component]
pub fn PopoverAlign() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children(ALIGNS.map(|(align, name, note)| {
            popover()
                .align(align)
                .style(|s| s.w_56())
                .trigger(button().variant(ButtonVariant::Outline).child(name))
                .child(text(note).text_sm())
        }))
}`,
  },

  share: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Button,
  Input,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  Separator,
} from "nsh-ui";

const people = [
  { initials: "SD", name: "Sofia Davis", access: "Can edit" },
  { initials: "JL", name: "Jackson Lee", access: "Can view" },
];

export function PopoverShare() {
  return (
    <View class="w-full gap-3 rounded-lg border border-border p-4">
      <View class="flex-row items-center gap-3">
        <View class="flex-1 gap-0.5">
          <Text class="text-sm font-medium text-foreground">Q3 planning</Text>
          <Text class="text-xs text-muted-foreground">
            Edited 5 minutes ago
          </Text>
        </View>
        <Popover
          align="end"
          class="w-80"
          trigger={
            <Button size="sm" icon="plus">
              <Text>Share</Text>
            </Button>
          }
        >
          <View class="gap-4">
            <PopoverHeader>
              <PopoverTitle>
                <Text>Share this document</Text>
              </PopoverTitle>
              <PopoverDescription>
                <Text>Anyone with the link can view it.</Text>
              </PopoverDescription>
            </PopoverHeader>
            <View class="flex-row gap-2">
              <View class="flex-1">
                <Input
                  size="sm"
                  defaultValue="https://example.com/d/q3-plan"
                  accessibilityLabel="Link"
                  readonly
                />
              </View>
              <Button size="sm" variant="secondary">
                <Text>Copy</Text>
              </Button>
            </View>
            <Separator />
            <View class="gap-3">
              <Text class="text-sm font-medium">People with access</Text>
              {people.map((p) => (
                <View class="flex-row items-center gap-3">
                  <Badge
                    variant="secondary"
                    class="size-8 rounded-full px-0 py-0"
                  >
                    <Text>{p.initials}</Text>
                  </Badge>
                  <Text class="flex-1 text-sm">{p.name}</Text>
                  <Text class="text-xs text-muted-foreground">{p.access}</Text>
                </View>
              ))}
            </View>
          </View>
        </Popover>
      </View>
      <View class="gap-2">
        <View class="h-2.5 w-3/4 rounded-full bg-muted" />
        <View class="h-2.5 w-2/3 rounded-full bg-muted" />
        <View class="h-2.5 w-1/2 rounded-full bg-muted" />
      </View>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, ButtonVariant, IconName, Size, badge, button, input, popover,
    popover_description, popover_header, popover_title, separator,
};

const PEOPLE: [(&str, &str, &str); 2] = [
    ("SD", "Sofia Davis", "Can edit"),
    ("JL", "Jackson Lee", "Can view"),
];

fn share_popover() -> impl IntoElement {
    popover()
        .align(Align::End)
        .style(|s| s.w_80())
        .trigger(button().size(Size::Sm).icon(IconName::Plus).child("Share"))
        .child(
            view()
                .gap_4()
                .child(
                    popover_header()
                        .child(popover_title().child("Share this document"))
                        .child(
                            popover_description()
                                .child("Anyone with the link can view it."),
                        ),
                )
                .child(
                    view()
                        .flex_row()
                        .gap_2()
                        .child(
                            view().flex_1().child(
                                input()
                                    .size(Size::Sm)
                                    .default_value(
                                        "https://example.com/d/q3-plan",
                                    )
                                    .accessibility_label("Link")
                                    .readonly(true),
                            ),
                        )
                        .child(
                            button()
                                .size(Size::Sm)
                                .variant(ButtonVariant::Secondary)
                                .child("Copy"),
                        ),
                )
                .child(separator())
                .child(
                    view()
                        .gap_3()
                        .child(
                            text("People with access")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM),
                        )
                        .children(PEOPLE.map(|(initials, name, access)| {
                            view()
                                .flex_row()
                                .items_center()
                                .gap_3()
                                .child(
                                    badge()
                                        .variant(BadgeVariant::Secondary)
                                        .size_8()
                                        .rounded_full()
                                        .p_0()
                                        .child(initials),
                                )
                                .child(text(name).flex_1().text_sm())
                                .child(text(access).text_xs().text_color(
                                    move || theme().muted_foreground,
                                ))
                        })),
                ),
        )
}

#[component]
pub fn PopoverShare() -> impl IntoElement {
    view()
        .w_full()
        .gap_3()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .p_4()
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_3()
                .child(
                    view()
                        .flex_1()
                        .gap_0p5()
                        .child(
                            text("Q3 planning")
                                .text_sm()
                                .font_weight(FontWeight::MEDIUM)
                                .text_color(move || theme().foreground),
                        )
                        .child(
                            text("Edited 5 minutes ago")
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        ),
                )
                .child(share_popover()),
        )
        .child(
            view()
                .gap_2()
                .children([3.0 / 4.0, 2.0 / 3.0, 1.0 / 2.0].map(|width| {
                    view()
                        .h_2p5()
                        .w(relative(width))
                        .rounded_full()
                        .bg(move || theme().muted)
                })),
        )
}`,
  },

  filter: {
    tsx: `import { signal, Text, View } from "nsh";
import { Badge, Button, Checkbox, Popover, Separator } from "nsh-ui";

const statuses = ["Backlog", "In progress", "In review", "Done"];

export function PopoverFilter() {
  const picked = signal<string[]>(["In progress", "In review"]);
  return (
    <View class="w-full gap-3 rounded-lg border border-border p-4">
      <View class="flex-row items-center gap-2">
        <Text class="flex-1 text-sm font-medium text-foreground">Issues</Text>
        <Popover
          align="end"
          class="w-56 p-2"
          trigger={
            <Button size="sm" variant="outline" iconEnd="chevron-down">
              <Text>
                {picked().length === 0
                  ? "Status"
                  : \`Status · \${picked().length}\`}
              </Text>
            </Button>
          }
        >
          <View class="gap-1">
            {statuses.map((s) => (
              <View class="rounded-sm px-2 py-1.5">
                <Checkbox
                  size="sm"
                  checked={picked().includes(s)}
                  onChange={(e) =>
                    picked.set(
                      e.checked
                        ? [...picked(), s]
                        : picked().filter((x) => x !== s),
                    )
                  }
                >
                  <Text>{s}</Text>
                </Checkbox>
              </View>
            ))}
            <Separator class="my-1" />
            <Button size="xs" variant="ghost" onPress={() => picked.set([])}>
              <Text>Clear filters</Text>
            </Button>
          </View>
        </Popover>
      </View>
      {statuses
        .filter((s) => picked().length === 0 || picked().includes(s))
        .map((s, i) => (
          <View class="flex-row items-center gap-2">
            <Text class="font-mono text-xs text-muted-foreground">{\`ENG-\${120 + i}\`}</Text>
            <Text class="flex-1 text-sm text-foreground">{\`A task that is \${s.toLowerCase()}\`}</Text>
            <Badge variant="outline">
              <Text>{s}</Text>
            </Badge>
          </View>
        ))}
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, ButtonVariant, IconName, Size, badge, button, checkbox,
    popover, separator,
};

const STATUSES: [&str; 4] = ["Backlog", "In progress", "In review", "Done"];

#[component]
pub fn PopoverFilter() -> impl IntoElement {
    let picked = signal(vec!["In progress", "In review"]);
    let shown = move || {
        let picked = picked.get();
        let mut shown = STATUSES.to_vec();
        shown.retain(|status| picked.is_empty() || picked.contains(status));
        shown
    };
    view()
        .w_full()
        .gap_3()
        .rounded_lg()
        .border_1()
        .border_color(move || theme().border)
        .p_4()
        .child(
            view()
                .flex_row()
                .items_center()
                .gap_2()
                .child(
                    text("Issues")
                        .flex_1()
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(move || theme().foreground),
                )
                .child(
                    popover()
                        .align(Align::End)
                        .style(|s| s.w_56().p_2())
                        .trigger(
                            button()
                                .size(Size::Sm)
                                .variant(ButtonVariant::Outline)
                                .icon_end(IconName::ChevronDown)
                                .child(text(move || {
                                    match picked.with(Vec::len) {
                                        0 => "Status".to_owned(),
                                        n => format!("Status · {n}"),
                                    }
                                })),
                        )
                        .child(
                            view()
                                .gap_1()
                                .children(STATUSES.map(|status| {
                                    view().rounded_sm().px_2().py_1p5().child(
                                        checkbox()
                                            .size(Size::Sm)
                                            .checked(move || {
                                                picked.with(|p| {
                                                    p.contains(&status)
                                                })
                                            })
                                            .on_change(move |checked: &bool| {
                                                picked.update(|picked| {
                                                    if *checked {
                                                        picked.push(status);
                                                    } else {
                                                        picked.retain(|s| {
                                                            *s != status
                                                        });
                                                    }
                                                });
                                            })
                                            .child(status),
                                    )
                                }))
                                .child(separator().my_1())
                                .child(
                                    button()
                                        .size(Size::Xs)
                                        .variant(ButtonVariant::Ghost)
                                        .on_press(move |_: &_| {
                                            picked.set(vec![])
                                        })
                                        .child("Clear filters"),
                                ),
                        ),
                ),
        )
        .child(each(
            shown,
            |status| *status,
            |status, i| {
                let status = status.get();
                view()
                    .flex_row()
                    .items_center()
                    .gap_2()
                    .child(
                        text(move || format!("ENG-{}", 120 + i.get()))
                            .font_family(move || {
                                theme()
                                    .font_mono
                                    .clone()
                                    .unwrap_or("monospace".into())
                            })
                            .text_xs()
                            .text_color(move || theme().muted_foreground),
                    )
                    .child(
                        text(format!(
                            "A task that is {}",
                            status.to_lowercase()
                        ))
                        .flex_1()
                        .text_sm()
                        .text_color(move || theme().foreground),
                    )
                    .child(badge().variant(BadgeVariant::Outline).child(status))
            },
        ))
}`,
  },

  anchor: {
    tsx: `import { signal, Text, View, type ViewRef } from "nsh";
import {
  Checkbox,
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Popover,
} from "nsh-ui";

export function PopoverAnchor() {
  const field = signal<ViewRef | null>(null);
  const archived = signal(false);
  const comments = signal(true);
  return (
    <View ref={(r: ViewRef) => field.set(r)} class="w-full max-w-80">
      <InputGroup>
        <InputGroupAddon>
          <Icon name="search" />
        </InputGroupAddon>
        <Input placeholder="Search issues" accessibilityLabel="Search issues" />
        <InputGroupAddon align="inlineEnd">
          <Popover
            anchor={field()}
            align="start"
            class="w-80 gap-3"
            trigger={
              <InputGroupButton
                iconOnly
                icon="chevron-down"
                accessibilityLabel="Search options"
              />
            }
          >
            <Checkbox
              checked={comments()}
              onChange={(e) => comments.set(e.checked)}
            >
              <Text>Search in comments</Text>
            </Checkbox>
            <Checkbox
              checked={archived()}
              onChange={(e) => archived.set(e.checked)}
            >
              <Text>Include archived issues</Text>
            </Checkbox>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    IconName, InputGroupAlign, checkbox, icon, input, input_group,
    input_group_addon, input_group_button, popover,
};

#[component]
pub fn PopoverAnchor() -> impl IntoElement {
    let field = element_ref();
    let archived = signal(false);
    let comments = signal(true);
    view().element_ref(&field).w_full().max_w_80().child(
        input_group()
            .child(input_group_addon().child(icon().name(IconName::Search)))
            .child(
                input()
                    .placeholder("Search issues")
                    .accessibility_label("Search issues"),
            )
            .child(
                input_group_addon().align(InputGroupAlign::InlineEnd).child(
                    popover()
                        .anchor(move || field)
                        .align(Align::Start)
                        .style(|s| s.w_80().gap_3())
                        .trigger(
                            input_group_button()
                                .icon_only(true)
                                .icon(IconName::ChevronDown)
                                .accessibility_label("Search options"),
                        )
                        .child(
                            checkbox()
                                .checked(comments)
                                .on_change(move |checked: &bool| {
                                    comments.set(*checked);
                                })
                                .child("Search in comments"),
                        )
                        .child(
                            checkbox()
                                .checked(archived)
                                .on_change(move |checked: &bool| {
                                    archived.set(*checked);
                                })
                                .child("Include archived issues"),
                        ),
                ),
            ),
    )
}`,
  },

  controlled: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  Popover,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  Switch,
} from "nsh-ui";

export function PopoverControlled() {
  const open = signal(false);
  const reason = signal("—");
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <Popover
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          reason.set(e.reason);
        }}
        trigger={
          <Button variant="outline">
            <Text>Notifications</Text>
          </Button>
        }
      >
        <PopoverHeader>
          <PopoverTitle>
            <Text>3 unread</Text>
          </PopoverTitle>
          <PopoverDescription>
            <Text>Escape or a press outside closes it.</Text>
          </PopoverDescription>
        </PopoverHeader>
      </Popover>
      <Switch checked={open()} onChange={(e) => open.set(e.checked)}>
        <Text>Open</Text>
      </Switch>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, PopoverEvent, button, popover, popover_description,
    popover_header, popover_title, switch,
};

#[component]
pub fn PopoverControlled() -> impl IntoElement {
    let open = signal(false);
    let reason = signal("—");
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_6()
        .child(
            popover()
                .open(move || Some(open.get()))
                .on_open_change(move |e: &PopoverEvent| {
                    if let PopoverEvent::OpenChange(next, why) = e {
                        open.set(*next);
                        reason.set(why.js_name());
                    }
                })
                .trigger(
                    button()
                        .variant(ButtonVariant::Outline)
                        .child("Notifications"),
                )
                .child(
                    popover_header()
                        .child(popover_title().child("3 unread"))
                        .child(
                            popover_description()
                                .child("Escape or a press outside closes it."),
                        ),
                ),
        )
        .child(
            switch()
                .checked(open)
                .on_change(move |checked: &bool| open.set(*checked))
                .child("Open"),
        )
}`,
  },
};
