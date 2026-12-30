// Generated from `../pages/filter-chip.tsx` and `tests/samples/filter_chip.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  FilterChip,
  Input,
} from "nsh-ui";

const statuses = ["Open", "Waiting", "Resolved", "Closed"];

const owners = ["Me", "Ana", "Kofi", "Lin"];

const periods = ["Today", "Last 7 days", "Last 30 days", "This year"];

export function FilterChipOverview() {
  const status = signal<string | null>("Open");
  const owners_ = signal<string[]>([]);
  const period = signal<string | null>(null);
  const applied = () =>
    (status() ? 1 : 0) + (owners_().length ? 1 : 0) + (period() ? 1 : 0);
  const ownerText = () => {
    const o = owners_();
    return o.length === 0
      ? null
      : o.length === 1
        ? o[0]
        : \`\${o.length} selected\`;
  };
  return (
    <View class="w-full sm:max-w-[640px] gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <View class="w-full sm:w-56">
          <Input size="md" placeholder="Search tickets" />
        </View>
        <DropdownMenu
          align="start"
          trigger={
            <FilterChip
              label="Status"
              valueText={status()}
              onClear={() => status.set(null)}
            />
          }
        >
          <DropdownMenuRadioGroup
            value={status() ?? ""}
            onChange={(e) => status.set(e.value)}
          >
            {statuses.map((s) => (
              <DropdownMenuRadioItem value={s}>
                <Text>{s}</Text>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenu>
        <DropdownMenu
          align="start"
          trigger={
            <FilterChip
              label="Owner"
              valueText={ownerText()}
              onClear={() => owners_.set([])}
            />
          }
        >
          {owners.map((o) => (
            <DropdownMenuCheckboxItem
              checked={owners_().includes(o)}
              onChange={(e) =>
                owners_.set(
                  e.checked
                    ? [...owners_(), o]
                    : owners_().filter((x) => x !== o),
                )
              }
            >
              <Text>{o}</Text>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenu>
        <DropdownMenu
          align="start"
          trigger={
            <FilterChip
              label="Created"
              valueText={period()}
              onClear={() => period.set(null)}
            />
          }
        >
          <DropdownMenuRadioGroup
            value={period() ?? ""}
            onChange={(e) => period.set(e.value)}
          >
            {periods.map((p) => (
              <DropdownMenuRadioItem value={p}>
                <Text>{p}</Text>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenu>
        {applied() >= 2 ? (
          <Button
            size="sm"
            variant="link"
            onPress={() => {
              status.set(null);
              owners_.set([]);
              period.set(null);
            }}
          >
            <Text>Clear filters</Text>
          </Button>
        ) : null}
      </View>
      <Text class="text-sm text-muted-foreground">
        {applied() === 0
          ? "All tickets"
          : \`\${applied()} filter\${applied() > 1 ? "s" : ""} applied\`}
      </Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    ButtonVariant, Size, button, dropdown_menu, dropdown_menu_checkbox_item,
    dropdown_menu_radio_group, dropdown_menu_radio_item, filter_chip, input,
};

const STATUSES: [&str; 4] = ["Open", "Waiting", "Resolved", "Closed"];
const OWNERS: [&str; 4] = ["Me", "Ana", "Kofi", "Lin"];
const PERIODS: [&str; 4] =
    ["Today", "Last 7 days", "Last 30 days", "This year"];

#[component]
pub fn FilterChipOverview() -> impl IntoElement {
    let status = signal(Some(SharedString::from("Open")));
    let owners = signal(Vec::<&str>::new());
    let period = signal(None::<SharedString>);
    let applied = computed(move || {
        usize::from(status.get().is_some())
            + usize::from(owners.with(|o| !o.is_empty()))
            + usize::from(period.get().is_some())
    });
    let owner_text = move || {
        owners.with(|o| match o[..] {
            [] => None,
            [one] => Some(SharedString::from(one)),
            _ => Some(format!("{} selected", o.len()).into()),
        })
    };
    view()
        .w_full()
        .max_w(px(640.0))
        .gap_3()
        .child(
            view()
                .flex_row()
                .flex_wrap()
                .items_center()
                .gap_2()
                .child(view().w_56().child(
                    input().size(Size::Md).placeholder("Search tickets"),
                ))
                .child(
                    dropdown_menu()
                        .align(Align::Start)
                        .trigger(
                            filter_chip()
                                .label("Status")
                                .value_text(status)
                                .on_clear(move || status.set(None)),
                        )
                        .child(
                            dropdown_menu_radio_group()
                                .value(move || {
                                    Some(status.get().unwrap_or_default())
                                })
                                .on_change(move |value: &SharedString| {
                                    status.set(Some(value.clone()));
                                })
                                .children(STATUSES.map(|s| {
                                    dropdown_menu_radio_item().value(s).child(s)
                                })),
                        ),
                )
                .child(
                    dropdown_menu()
                        .align(Align::Start)
                        .trigger(
                            filter_chip()
                                .label("Owner")
                                .value_text(owner_text)
                                .on_clear(move || owners.set(vec![])),
                        )
                        .children(OWNERS.map(|o| {
                            dropdown_menu_checkbox_item()
                                .checked(move || {
                                    owners.with(|owners| owners.contains(&o))
                                })
                                .on_change(move |checked: &bool| {
                                    owners.update(|owners| {
                                        if *checked {
                                            owners.push(o);
                                        } else {
                                            owners.retain(|x| *x != o);
                                        }
                                    });
                                })
                                .child(o)
                        })),
                )
                .child(
                    dropdown_menu()
                        .align(Align::Start)
                        .trigger(
                            filter_chip()
                                .label("Created")
                                .value_text(period)
                                .on_clear(move || period.set(None)),
                        )
                        .child(
                            dropdown_menu_radio_group()
                                .value(move || {
                                    Some(period.get().unwrap_or_default())
                                })
                                .on_change(move |value: &SharedString| {
                                    period.set(Some(value.clone()));
                                })
                                .children(PERIODS.map(|p| {
                                    dropdown_menu_radio_item().value(p).child(p)
                                })),
                        ),
                )
                .child(when(
                    move || applied.get() >= 2,
                    move || {
                        button()
                            .size(Size::Sm)
                            .variant(ButtonVariant::Link)
                            .on_press(move |_: &_| {
                                status.set(None);
                                owners.set(vec![]);
                                period.set(None);
                            })
                            .child("Clear filters")
                    },
                )),
        )
        .child(
            text(move || match applied.get() {
                0 => "All tickets".to_owned(),
                1 => "1 filter applied".to_owned(),
                n => format!("{n} filters applied"),
            })
            .text_sm()
            .text_color(move || theme().muted_foreground),
        )
}`,
  },

  notApplied: {
    tsx: `import { View } from "nsh";
import { FilterChip } from "nsh-ui";

export function FilterChipNotApplied() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <FilterChip label="Owner" />
      <FilterChip label="Status" valueText="Resolved" />
      <View class="w-44">
        <FilterChip label="Tags" valueText="Billing, Refunds, Escalated" />
      </View>
      <FilterChip label="Region" valueText="EU" disabled />
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::filter_chip;

#[component]
pub fn FilterChipNotApplied() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .child(filter_chip().label("Owner"))
        .child(filter_chip().label("Status").value_text("Resolved"))
        .child(
            view().w_44().child(
                filter_chip()
                    .label("Tags")
                    .value_text("Billing, Refunds, Escalated"),
            ),
        )
        .child(
            filter_chip()
                .label("Region")
                .value_text("EU")
                .disabled(true),
        )
}`,
  },

  cleanable: {
    tsx: `import { FilterChip } from "nsh-ui";

export function FilterChipCleanable() {
  return (
    <FilterChip label="Period" valueText="Last 30 days" cleanable={false} />
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::filter_chip;

#[component]
pub fn FilterChipCleanable() -> impl IntoElement {
    filter_chip()
        .label("Period")
        .value_text("Last 30 days")
        .cleanable(false)
}`,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import { FilterChip, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function FilterChipSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {sizes.map((size) => (
        <FilterChip size={size} label="Status" valueText="Open" />
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, filter_chip};

#[component]
pub fn FilterChipSizes() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_3()
        .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
            filter_chip().size(size).label("Status").value_text("Open")
        }))
}`,
  },
};
