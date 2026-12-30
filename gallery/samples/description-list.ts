// Generated from `../pages/description-list.tsx` and `tests/samples/description_list.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { Text, View } from "nsh";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Tooltip,
} from "nsh-ui";

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListOverview() {
  return (
    <Card class="w-full sm:max-w-[440px]">
      <CardHeader>
        <CardTitle>
          <Text>Order A-1024</Text>
        </CardTitle>
        <CardDescription>
          <Text>Placed on Dec 12, 2026.</Text>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DescriptionList accessibilityLabel="Order details">
          <DescriptionItem>
            <DescriptionTerm>
              <Text>Status</Text>
            </DescriptionTerm>
            <DescriptionDetails>
              <Badge variant="secondary">
                <Text>Shipped</Text>
              </Badge>
            </DescriptionDetails>
          </DescriptionItem>
          <Pair term="Customer" details="Ada Lovelace" />
          <DescriptionItem>
            <DescriptionTerm>
              <Text>Tracking</Text>
            </DescriptionTerm>
            <DescriptionDetails>
              <View class="w-full flex-row items-center gap-2">
                <Text class="min-w-0 shrink tabular-nums">
                  1Z 999 AA1 0123 4567 84
                </Text>
                <Button
                  size="xs"
                  variant="ghost"
                  icon="copy"
                  iconOnly
                  accessibilityLabel="Copy tracking number"
                  tooltip={
                    <Tooltip>
                      <Text>Copy tracking number</Text>
                    </Tooltip>
                  }
                />
              </View>
            </DescriptionDetails>
          </DescriptionItem>
          <Pair
            term="Shipping address"
            details="12 St James's Square, London SW1Y 4LB, United Kingdom"
          />
          <DescriptionItem>
            <DescriptionTerm>
              <Text>Total</Text>
            </DescriptionTerm>
            <DescriptionDetails>
              <Text class="font-medium tabular-nums">$1,280.00</Text>
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </CardContent>
    </Card>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    BadgeVariant, ButtonVariant, IconName, Size, badge, button, card,
    card_content, card_description, card_header, card_title,
    description_details, description_item, description_list, description_term,
    tooltip,
};

fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
    description_item()
        .child(description_term().child(term))
        .child(description_details().child(details))
}

#[component]
pub fn DescriptionListOverview() -> impl IntoElement {
    card()
        .w_full()
        .max_w(px(440.0))
        .child(
            card_header()
                .child(card_title().child("Order A-1024"))
                .child(card_description().child("Placed on Dec 12, 2026.")),
        )
        .child(
            card_content().child(
                description_list()
                    .accessibility_label("Order details")
                    .child(
                        description_item()
                            .child(description_term().child("Status"))
                            .child(
                                description_details().child(
                                    badge()
                                        .variant(BadgeVariant::Secondary)
                                        .child("Shipped"),
                                ),
                            ),
                    )
                    .child(pair("Customer", "Ada Lovelace"))
                    .child(
                        description_item()
                            .child(description_term().child("Tracking"))
                            .child(description_details().child(tracking())),
                    )
                    .child(pair(
                        "Shipping address",
                        "12 St James's Square, London SW1Y 4LB, United Kingdom",
                    ))
                    .child(
                        description_item()
                            .child(description_term().child("Total"))
                            .child(
                                description_details().child(
                                    text("$1,280.00")
                                        .font_weight(FontWeight::MEDIUM)
                                        .tabular_nums(),
                                ),
                            ),
                    ),
            ),
        )
}

fn tracking() -> impl IntoElement {
    view()
        .w_full()
        .flex_row()
        .items_center()
        .gap_2()
        .child(
            text("1Z 999 AA1 0123 4567 84")
                .min_w_0()
                .flex_shrink_1()
                .tabular_nums(),
        )
        .child(
            button()
                .size(Size::Xs)
                .variant(ButtonVariant::Ghost)
                .icon(IconName::Copy)
                .icon_only(true)
                .accessibility_label("Copy tracking number")
                .tooltip(tooltip().child("Copy tracking number")),
        )
}`,
  },

  above: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListAbove() {
  return (
    <DescriptionList
      class="max-w-[520px]"
      orientation="vertical"
      columns={2}
      accessibilityLabel="Profile"
    >
      <Pair term="Name" details="Ada Lovelace" />
      <Pair term="Role" details="Analyst" />
      <Pair term="Email" details="ada@example.com" />
      <Pair term="Phone" details="+44 20 7946 0000" />
      <DescriptionItem class="col-span-2">
        <DescriptionTerm>
          <Text>About</Text>
        </DescriptionTerm>
        <DescriptionDetails>
          <Text>
            Writes the notes that explain how the engine computes, and which
            numbers it can reach.
          </Text>
        </DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  );
}`,
    rust: `use nsh_core::{geometry::Axis, prelude::*};
use nsh_ui::{
    description_details, description_item, description_list, description_term,
};

fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
    description_item()
        .child(description_term().child(term))
        .child(description_details().child(details))
}

#[component]
pub fn DescriptionListAbove() -> impl IntoElement {
    description_list()
        .max_w(px(520.0))
        .orientation(Axis::Vertical)
        .columns(2u32)
        .accessibility_label("Profile")
        .child(pair("Name", "Ada Lovelace"))
        .child(pair("Role", "Analyst"))
        .child(pair("Email", "ada@example.com"))
        .child(pair("Phone", "+44 20 7946 0000"))
        .child(
            description_item()
                .col_span(2)
                .child(description_term().child("About"))
                .child(description_details().child(
                    "Writes the notes that explain how the engine computes, \\
                     and which numbers it can reach.",
                )),
        )
}`,
  },

  sizes: {
    tsx: `import { Text, View } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

const sizes = ["xs", "sm", "md", "lg"] as const;

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-x-10 gap-y-6">
      {sizes.map((size) => (
        <DescriptionList class="w-full sm:w-[256px]" size={size}>
          <Pair term="Size" details="2.4 MB" />
          <Pair term="Modified" details="Dec 1, 2026" />
        </DescriptionList>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    Size, description_details, description_item, description_list,
    description_term,
};

fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
    description_item()
        .child(description_term().child(term))
        .child(description_details().child(details))
}

#[component]
pub fn DescriptionListSizes() -> impl IntoElement {
    view()
        .flex_row()
        .flex_wrap()
        .items_center()
        .gap_x_10()
        .gap_y_6()
        .children([Size::Xs, Size::Sm, Size::Md, Size::Lg].map(|size| {
            description_list()
                .w_64()
                .size(size)
                .child(pair("Size", "2.4 MB"))
                .child(pair("Modified", "Dec 1, 2026"))
        }))
}`,
  },

  edgesBetweenRows: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

const file = [
  { term: "Size", details: "2.4 MB" },
  { term: "Created", details: "Mar 12, 2026" },
  { term: "Modified", details: "Dec 1, 2026" },
  { term: "Owner", details: "Ada Lovelace" },
];

export function DescriptionListEdgesBetweenRows() {
  return (
    <DescriptionList class="max-w-[440px]">
      {file.map((f) => (
        <DescriptionItem class="border-b border-border pb-3 last:border-b-0 last:pb-0">
          <DescriptionTerm>
            <Text>{f.term}</Text>
          </DescriptionTerm>
          <DescriptionDetails>
            <Text>{f.details}</Text>
          </DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::{
    description_details, description_item, description_list, description_term,
};

const FILE: [(&str, &str); 4] = [
    ("Size", "2.4 MB"),
    ("Created", "Mar 12, 2026"),
    ("Modified", "Dec 1, 2026"),
    ("Owner", "Ada Lovelace"),
];

#[component]
pub fn DescriptionListEdgesBetweenRows() -> impl IntoElement {
    description_list()
        .max_w(px(440.0))
        .children(FILE.iter().enumerate().map(|(i, (term, details))| {
            description_item()
                .border_color(move || theme().border)
                .when(i + 1 < FILE.len(), |item| item.border_b_1().pb_3())
                .child(description_term().child(*term))
                .child(description_details().child(*details))
        }))
}`,
  },

  plain: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "nsh-ui";

const file = [
  { term: "Size", details: "2.4 MB" },
  { term: "Created", details: "Mar 12, 2026" },
  { term: "Modified", details: "Dec 1, 2026" },
  { term: "Owner", details: "Ada Lovelace" },
];

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListPlain() {
  return (
    <DescriptionList class="w-full sm:w-[280px]">
      {file.map((f) => (
        <Pair term={f.term} details={f.details} />
      ))}
    </DescriptionList>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    description_details, description_item, description_list, description_term,
};

const FILE: [(&str, &str); 4] = [
    ("Size", "2.4 MB"),
    ("Created", "Mar 12, 2026"),
    ("Modified", "Dec 1, 2026"),
    ("Owner", "Ada Lovelace"),
];

fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
    description_item()
        .child(description_term().child(term))
        .child(description_details().child(details))
}

#[component]
pub fn DescriptionListPlain() -> impl IntoElement {
    description_list()
        .w(px(280.0))
        .children(FILE.map(|(term, details)| pair(term, details)))
}`,
  },

  dense: {
    tsx: `import { Text } from "nsh";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  ThemeScope,
} from "nsh-ui";

const file = [
  { term: "Size", details: "2.4 MB" },
  { term: "Created", details: "Mar 12, 2026" },
  { term: "Modified", details: "Dec 1, 2026" },
  { term: "Owner", details: "Ada Lovelace" },
];

function Pair(props: { term: string; details: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>
        <Text>{props.term}</Text>
      </DescriptionTerm>
      <DescriptionDetails>
        <Text>{props.details}</Text>
      </DescriptionDetails>
    </DescriptionItem>
  );
}

export function DescriptionListDense() {
  return (
    <ThemeScope
      tokens={{
        "description-list-term-width": "80px",
        "description-list-row-gap": "4px",
      }}
    >
      <DescriptionList class="w-full sm:w-[280px]">
        {file.map((f) => (
          <Pair term={f.term} details={f.details} />
        ))}
      </DescriptionList>
    </ThemeScope>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{
    ScopeTokens, description_details, description_item, description_list,
    description_term, theme_scope,
};

const FILE: [(&str, &str); 4] = [
    ("Size", "2.4 MB"),
    ("Created", "Mar 12, 2026"),
    ("Modified", "Dec 1, 2026"),
    ("Owner", "Ada Lovelace"),
];

fn pair(term: &'static str, details: &'static str) -> impl IntoElement {
    description_item()
        .child(description_term().child(term))
        .child(description_details().child(details))
}

#[component]
pub fn DescriptionListDense() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("description-list-term-width", "80px")
                .set("description-list-row-gap", "4px"),
        )
        .child(
            description_list()
                .w(px(280.0))
                .children(FILE.map(|(term, details)| pair(term, details))),
        )
}`,
  },
};
