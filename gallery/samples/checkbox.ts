// Generated from `../pages/checkbox.tsx` and `tests/samples/checkbox.rs` by `website/scripts/samples.ts`.

export default {
  round: {
    tsx: `import { signal } from "nsh";
import { Checkbox, ThemeScope } from "nsh-ui";

export function CheckboxRound() {
  const on = signal(true);
  return (
    <ThemeScope class="flex-row gap-4" tokens={{ "checkbox-radius": "9999px" }}>
      <Checkbox checked={on()} onChange={({ checked }) => on.set(checked)}>
        Round
      </Checkbox>
      <Checkbox indeterminate>Some</Checkbox>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{ScopeTokens, checkbox, theme_scope};

#[component]
pub fn CheckboxRound() -> impl IntoElement {
    let on = signal(true);
    theme_scope()
        .flex_row()
        .gap_4()
        .tokens(ScopeTokens::new().set("checkbox-radius", "9999px"))
        .child(
            checkbox()
                .checked(on)
                .on_change(move |checked: &bool| on.set(*checked))
                .child("Round"),
        )
        .child(checkbox().indeterminate(true).child("Some"))
}`,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "nsh-ui";

export function CheckboxOverview() {
  const agreed = signal(false);
  const news = signal(true);
  return (
    <View class="w-full sm:max-w-[360px] gap-6">
      <Checkbox checked={agreed()} onChange={(e) => agreed.set(e.checked)}>
        <Text>Accept terms and conditions</Text>
      </Checkbox>
      <Field orientation="horizontal">
        <Checkbox
          checked={news()}
          onChange={(e) => news.set(e.checked)}
          accessibilityLabel="Product updates"
        />
        <FieldContent>
          <FieldLabel>
            <Text>Product updates</Text>
          </FieldLabel>
          <FieldDescription>
            <Text>
              A short email when something new ships, once a month at most.
            </Text>
          </FieldDescription>
        </FieldContent>
      </Field>
      <Checkbox disabled>
        <Text>Share usage data (managed by your organization)</Text>
      </Checkbox>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    FieldOrientation, checkbox, field, field_content, field_description,
    field_label,
};

#[component]
pub fn CheckboxOverview() -> impl IntoElement {
    let agreed = signal(false);
    let news = signal(true);
    view()
        .w_full()
        .max_w(px(360.0))
        .gap_6()
        .child(
            checkbox()
                .checked(agreed)
                .on_change(move |checked: &bool| agreed.set(*checked))
                .child("Accept terms and conditions"),
        )
        .child(
            field()
                .orientation(FieldOrientation::Horizontal)
                .child(
                    checkbox()
                        .checked(news)
                        .on_change(move |checked: &bool| news.set(*checked))
                        .accessibility_label("Product updates"),
                )
                .child(
                    field_content()
                        .child(field_label().child("Product updates"))
                        .child(field_description().child(
                            "A short email when something new ships, once a \\
                             month at most.",
                        )),
                ),
        )
        .child(
            checkbox()
                .disabled(true)
                .child("Share usage data (managed by your organization)"),
        )
}`,
  },

  states: {
    tsx: `import { signal, Text, View } from "nsh";
import { Checkbox } from "nsh-ui";

const states: {
  label: string;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}[] = [
  { label: "Unchecked" },
  { label: "Checked", checked: true },
  { label: "Indeterminate", indeterminate: true },
  { label: "Invalid", invalid: true },
  { label: "Disabled", disabled: true },
  { label: "Disabled, checked", disabled: true, checked: true },
];

export function CheckboxStates() {
  const checked = signal(states.filter((s) => s.checked).map((s) => s.label));
  const indeterminate = signal(
    states.filter((s) => s.indeterminate).map((s) => s.label),
  );
  return (
    <View class="flex-row flex-wrap gap-x-10 gap-y-4 self-center">
      {states.map((s) => (
        <View class="w-full sm:w-44">
          <Checkbox
            checked={checked().includes(s.label)}
            indeterminate={indeterminate().includes(s.label)}
            invalid={s.invalid}
            disabled={s.disabled}
            onChange={(e) => {
              indeterminate.set(indeterminate().filter((x) => x !== s.label));
              checked.set(
                e.checked
                  ? [...checked(), s.label]
                  : checked().filter((x) => x !== s.label),
              );
            }}
          >
            <Text>{s.label}</Text>
          </Checkbox>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::checkbox;

#[derive(Clone, Copy, Default)]
struct State {
    label: &'static str,
    checked: bool,
    indeterminate: bool,
    disabled: bool,
    invalid: bool,
}

fn states() -> [State; 6] {
    let state = |label| State {
        label,
        ..State::default()
    };
    [
        state("Unchecked"),
        State {
            checked: true,
            ..state("Checked")
        },
        State {
            indeterminate: true,
            ..state("Indeterminate")
        },
        State {
            invalid: true,
            ..state("Invalid")
        },
        State {
            disabled: true,
            ..state("Disabled")
        },
        State {
            disabled: true,
            checked: true,
            ..state("Disabled, checked")
        },
    ]
}

#[component]
pub fn CheckboxStates() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .gap_x_10()
        .gap_y_4()
        .self_center()
        .children(states().map(|state| {
            let checked = signal(state.checked);
            let indeterminate = signal(state.indeterminate);
            view().w_44().child(
                checkbox()
                    .checked(checked)
                    .indeterminate(indeterminate)
                    .invalid(state.invalid)
                    .disabled(state.disabled)
                    .on_change(move |next: &bool| {
                        indeterminate.set(false);
                        checked.set(*next);
                    })
                    .child(state.label),
            )
        }))
}`,
  },

  sizes: {
    tsx: `import { signal, Text, View } from "nsh";
import { Checkbox, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

export function CheckboxSizes() {
  const copy = signal(true);
  const files = signal<boolean | "some">("some");
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <View class="flex-row items-center gap-8">
            <Checkbox
              size={size}
              checked={copy()}
              onChange={(e) => copy.set(e.checked)}
            >
              <Text>Email me a copy</Text>
            </Checkbox>
            <Checkbox
              size={size}
              checked={files() === true}
              indeterminate={files() === "some"}
              onChange={(e) => files.set(e.checked)}
            >
              <Text>Some files</Text>
            </Checkbox>
          </View>
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, checkbox};

#[component]
pub fn CheckboxSizes() -> impl IntoElement {
    let copy = signal(true);
    // \`None\` while only some of the files are chosen.
    let files = signal(None::<bool>);
    view()
        .gap_4()
        .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
            view().flex_row().flex_wrap().items_center().gap_3().child(
                view()
                    .flex_row()
                    .items_center()
                    .gap_8()
                    .child(
                        checkbox()
                            .size(size)
                            .checked(copy)
                            .on_change(move |checked: &bool| copy.set(*checked))
                            .child("Email me a copy"),
                    )
                    .child(
                        checkbox()
                            .size(size)
                            .checked(move || files.get() == Some(true))
                            .indeterminate(move || files.get().is_none())
                            .on_change(move |checked: &bool| {
                                files.set(Some(*checked))
                            })
                            .child("Some files"),
                    ),
            )
        }))
}`,
  },

  selectAll: {
    tsx: `import { signal, Text, View } from "nsh";
import { Checkbox } from "nsh-ui";

const notifications = ["Mentions", "Approvals", "Weekly summary"];

export function CheckboxSelectAll() {
  const selected = signal<string[]>(["Mentions"]);
  const toggle = (item: string, on: boolean) =>
    selected.set(
      on ? [...selected(), item] : selected().filter((s) => s !== item),
    );
  return (
    <View class="w-full sm:w-64 gap-3">
      <Checkbox
        checked={selected().length === notifications.length}
        indeterminate={
          selected().length > 0 && selected().length < notifications.length
        }
        onChange={({ checked }) =>
          selected.set(checked ? [...notifications] : [])
        }
      >
        <Text>All notifications</Text>
      </Checkbox>
      <View class="ml-6 gap-3">
        {notifications.map((item) => (
          <Checkbox
            checked={selected().includes(item)}
            onChange={({ checked }) => toggle(item, checked)}
          >
            <Text>{item}</Text>
          </Checkbox>
        ))}
      </View>
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::checkbox;

const NOTIFICATIONS: [&str; 3] = ["Mentions", "Approvals", "Weekly summary"];

#[component]
pub fn CheckboxSelectAll() -> impl IntoElement {
    let selected = signal(vec!["Mentions"]);
    let count = move || selected.with(Vec::len);
    let toggle = move |item: &'static str, on: bool| {
        selected.update(|all| {
            if on {
                all.push(item)
            } else {
                all.retain(|s| *s != item)
            }
        });
    };
    view()
        .w_64()
        .gap_3()
        .child(
            checkbox()
                .checked(move || count() == NOTIFICATIONS.len())
                .indeterminate(move || {
                    (1..NOTIFICATIONS.len()).contains(&count())
                })
                .on_change(move |checked: &bool| {
                    selected.set(if *checked {
                        NOTIFICATIONS.to_vec()
                    } else {
                        Vec::new()
                    })
                })
                .child("All notifications"),
        )
        .child(view().ml_6().gap_3().children(NOTIFICATIONS.map(|item| {
            checkbox()
                .checked(move || selected.with(|all| all.contains(&item)))
                .on_change(move |checked: &bool| toggle(item, *checked))
                .child(item)
        })))
}`,
  },

  table: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  Badge,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "nsh-ui";

const rows = [
  { id: "INV-001", customer: "Sofia Davis", amount: "$250.00", status: "Paid" },
  {
    id: "INV-002",
    customer: "Jackson Lee",
    amount: "$150.00",
    status: "Pending",
  },
  {
    id: "INV-003",
    customer: "Isabella Nguyen",
    amount: "$350.00",
    status: "Paid",
  },
];

export function CheckboxTable() {
  const picked = signal<string[]>(["INV-002"]);
  const all = () => picked().length === rows.length;
  return (
    <View class="gap-4">
      <View class="w-full sm:max-w-[560px] self-center overflow-hidden rounded-lg border border-border">
        <Table size="lg" accessibilityLabel="Invoices">
          <TableHeader>
            <TableRow>
              <TableHead class="flex-none pl-4">
                <Checkbox
                  accessibilityLabel="Select all"
                  checked={all()}
                  indeterminate={picked().length > 0 && !all()}
                  onChange={(e) =>
                    picked.set(e.checked ? rows.map((r) => r.id) : [])
                  }
                />
              </TableHead>
              <TableHead class="w-24 flex-none">
                <Text>Invoice</Text>
              </TableHead>
              <TableHead>
                <Text>Customer</Text>
              </TableHead>
              <TableHead class="w-24 flex-none items-end pr-4">
                <Text>Amount</Text>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow selected={picked().includes(r.id)}>
                <TableCell class="flex-none pl-4">
                  <Checkbox
                    accessibilityLabel={\`Select \${r.id}\`}
                    checked={picked().includes(r.id)}
                    onChange={(e) =>
                      picked.set(
                        e.checked
                          ? [...picked(), r.id]
                          : picked().filter((x) => x !== r.id),
                      )
                    }
                  />
                </TableCell>
                <TableCell class="w-24 flex-none">
                  <Text>{r.id}</Text>
                </TableCell>
                <TableCell>
                  <View class="w-full flex-row items-center gap-2">
                    <Text class="min-w-0 shrink truncate">{r.customer}</Text>
                    <If when={r.status === "Pending"}>
                      <Badge variant="secondary">
                        <Text>Pending</Text>
                      </Badge>
                    </If>
                  </View>
                </TableCell>
                <TableCell class="w-24 flex-none items-end pr-4">
                  <Text class="tabular-nums">{r.amount}</Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </View>
      <Text class="self-center text-xs text-muted-foreground">{\`\${picked().length} of \${rows.length} selected\`}</Text>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, Size, badge, checkbox, table, table_body, table_cell,
    table_head, table_header, table_row,
};

struct Row {
    id: &'static str,
    customer: &'static str,
    amount: &'static str,
    status: &'static str,
}

const ROWS: [Row; 3] = [
    Row {
        id: "INV-001",
        customer: "Sofia Davis",
        amount: "$250.00",
        status: "Paid",
    },
    Row {
        id: "INV-002",
        customer: "Jackson Lee",
        amount: "$150.00",
        status: "Pending",
    },
    Row {
        id: "INV-003",
        customer: "Isabella Nguyen",
        amount: "$350.00",
        status: "Paid",
    },
];

#[component]
pub fn CheckboxTable() -> impl IntoElement {
    let picked = signal(vec!["INV-002"]);
    let count = move || picked.with(Vec::len);
    let row = move |r: Row| {
        let chosen = move || picked.with(|ids| ids.contains(&r.id));
        table_row()
            .selected(chosen)
            .child(
                table_cell().flex_none().basis(auto()).pl_4().child(
                    checkbox()
                        .accessibility_label(format!("Select {}", r.id))
                        .checked(chosen)
                        .on_change(move |checked: &bool| {
                            picked.update(|ids| {
                                if *checked {
                                    ids.push(r.id)
                                } else {
                                    ids.retain(|id| *id != r.id)
                                }
                            });
                        }),
                ),
            )
            .child(table_cell().flex_none().basis_24().child(r.id))
            .child(
                table_cell().child(
                    view()
                        .w_full()
                        .flex_row()
                        .items_center()
                        .gap_2()
                        .child(
                            text(r.customer)
                                .min_w_0()
                                .flex_shrink_1()
                                .truncate(),
                        )
                        .child((r.status == "Pending").then(|| {
                            badge()
                                .variant(BadgeVariant::Secondary)
                                .child("Pending")
                        })),
                ),
            )
            .child(
                table_cell()
                    .flex_none()
                    .basis_24()
                    .items_end()
                    .pr_4()
                    .child(text(r.amount).tabular_nums()),
            )
    };
    let header = table_header().child(
        table_row()
            .child(
                table_head().flex_none().basis(auto()).pl_4().child(
                    checkbox()
                        .accessibility_label("Select all")
                        .checked(move || count() == ROWS.len())
                        .indeterminate(move || {
                            (1..ROWS.len()).contains(&count())
                        })
                        .on_change(move |checked: &bool| {
                            picked.set(if *checked {
                                ROWS.iter().map(|r| r.id).collect()
                            } else {
                                Vec::new()
                            });
                        }),
                ),
            )
            .child(table_head().flex_none().basis_24().child("Invoice"))
            .child(table_head().child("Customer"))
            .child(
                table_head()
                    .flex_none()
                    .basis_24()
                    .items_end()
                    .pr_4()
                    .child("Amount"),
            ),
    );
    view()
        .gap_4()
        .child(
            view()
                .w_full()
                .max_w(px(560.0))
                .self_center()
                .overflow_hidden()
                .rounded_lg()
                .border_1()
                .border_color(move || theme().border)
                .child(
                    table()
                        .size(Size::Lg)
                        .accessibility_label("Invoices")
                        .child(header)
                        .child(table_body().children(ROWS.map(row))),
                ),
        )
        .child(
            text(move || format!("{} of {} selected", count(), ROWS.len()))
                .self_center()
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}`,
  },
};
