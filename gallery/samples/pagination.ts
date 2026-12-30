// Generated from `../pages/pagination.tsx` and `tests/samples/pagination.rs` by `website/scripts/samples.ts`.

export default {
  sizes: {
    tsx: `import { signal, View } from "nsh";
import { Pagination, type Size } from "nsh-ui";

const sizes: Size[] = ["xs", "sm", "md", "lg"];

function SizedPager(props: { size: Size }) {
  const page = signal(2);
  return (
    <Pagination
      size={props.size}
      page={page()}
      totalPages={10}
      class="justify-start"
      onChange={({ page: next }) => page.set(next)}
      accessibilityLabel={\`Pages, \${props.size}\`}
    />
  );
}

export function PaginationSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <View class="flex-row flex-wrap items-center gap-3">
          <SizedPager size={size} />
        </View>
      ))}
    </View>
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::{Size, pagination};

const SIZES: [(Size, &str); 4] = [
    (Size::Xs, "xs"),
    (Size::Sm, "sm"),
    (Size::Md, "md"),
    (Size::Lg, "lg"),
];

fn sized_pager(size: Size, name: &str) -> impl IntoElement {
    let page = signal(2);
    pagination()
        .size(size)
        .page(page)
        .total_pages(10u32)
        .justify_start()
        .on_change(move |next: &u32| page.set(*next))
        .accessibility_label(format!("Pages, {name}"))
}

#[component]
pub fn PaginationSizes() -> impl IntoElement {
    view().gap_4().children(SIZES.map(|(size, name)| {
        view()
            .flex_row()
            .flex_wrap()
            .items_center()
            .gap_3()
            .child(sized_pager(size, name))
    }))
}`,
  },

  disabled: {
    tsx: `import { Pagination } from "nsh-ui";

export function PaginationDisabled() {
  return (
    <Pagination
      page={3}
      totalPages={12}
      disabled
      accessibilityLabel="Results pages, loading"
    />
  );
}`,
    rust: `use nsh_core::prelude::*;
use nsh_ui::pagination;

#[component]
pub fn PaginationDisabled() -> impl IntoElement {
    pagination()
        .page(3u32)
        .total_pages(12u32)
        .disabled(true)
        .accessibility_label("Results pages, loading")
}`,
  },

  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import { Pagination } from "nsh-ui";

const results = Array.from({ length: 96 }, (_, i) => ({
  title: \`Quarterly report \${String(i + 1).padStart(2, "0")}\`,
  detail: \`Finance · updated \${(i % 28) + 1} days ago\`,
}));

const perPage = 4;

const pages = Math.ceil(results.length / perPage);

export function PaginationOverview() {
  const page = signal(5);
  const shown = () => results.slice((page() - 1) * perPage, page() * perPage);
  return (
    <View class="w-full sm:max-w-[560px] self-center gap-6">
      <Text class="-mb-3 text-sm text-muted-foreground">{\`\${results.length} results · page \${page()} of \${pages}\`}</Text>
      <View class="rounded-lg border border-border">
        {shown().map((r) => (
          <View class="gap-0.5 border-b border-border px-4 py-3 last:border-b-0">
            <Text class="text-sm font-medium text-foreground">{r.title}</Text>
            <Text class="text-xs text-muted-foreground">{r.detail}</Text>
          </View>
        ))}
      </View>
      <Pagination
        page={page()}
        totalPages={pages}
        compact={false}
        visiblePages={7}
        onChange={({ page: next }) => page.set(next)}
        accessibilityLabel="Results pages"
      ></Pagination>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::pagination;

const RESULTS: u32 = 96;
const PER_PAGE: u32 = 4;
const PAGES: u32 = RESULTS.div_ceil(PER_PAGE);

fn result(i: u32) -> impl IntoElement {
    view()
        .gap_0p5()
        .border_color(move || theme().border)
        .when(!(i + 1).is_multiple_of(PER_PAGE), |row| row.border_b_1())
        .px_4()
        .py_3()
        .child(
            text(format!("Quarterly report {:02}", i + 1))
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(move || theme().foreground),
        )
        .child(
            text(format!("Finance · updated {} days ago", i % 28 + 1))
                .text_xs()
                .text_color(move || theme().muted_foreground),
        )
}

#[component]
pub fn PaginationOverview() -> impl IntoElement {
    let page = signal(5);
    let shown = move || {
        let end = page.get() * PER_PAGE;
        (end - PER_PAGE..end.min(RESULTS)).collect::<Vec<_>>()
    };
    view()
        .w_full()
        .max_w(px(560.0))
        .self_center()
        .gap_6()
        .child(
            text(move || {
                format!("{RESULTS} results · page {} of {PAGES}", page.get())
            })
            .mb(px(-12.0))
            .text_sm()
            .text_color(move || theme().muted_foreground),
        )
        .child(
            view()
                .rounded_lg()
                .border_1()
                .border_color(move || theme().border)
                .child(each(shown, |i| *i, |i, _| result(i.get()))),
        )
        .child(
            pagination()
                .page(page)
                .total_pages(PAGES)
                .compact(false)
                .visible_pages(7u32)
                .on_change(move |next: &u32| page.set(*next))
                .accessibility_label("Results pages"),
        )
}`,
  },

  compact: {
    tsx: `import { signal, Text, View } from "nsh";
import { Pagination } from "nsh-ui";

export function PaginationCompact() {
  const page = signal(3);
  return (
    <View class="w-full sm:max-w-[320px] self-center">
      <Pagination
        page={page()}
        totalPages={12}
        compact
        onChange={({ page: next }) => page.set(next)}
        accessibilityLabel="Photos"
      >
        <Text class="px-2 text-sm tabular-nums text-muted-foreground">{\`\${page()} / 12\`}</Text>
      </Pagination>
    </View>
  );
}`,
    rust: `use nsh_base::theme;
use nsh_core::prelude::*;
use nsh_ui::pagination;

#[component]
pub fn PaginationCompact() -> impl IntoElement {
    let page = signal(3);
    view().w_full().max_w(px(320.0)).self_center().child(
        pagination()
            .page(page)
            .total_pages(12u32)
            .compact(true)
            .on_change(move |next: &u32| page.set(*next))
            .accessibility_label("Photos")
            .child(
                text(move || format!("{} / 12", page.get()))
                    .px_2()
                    .text_sm()
                    .tabular_nums()
                    .text_color(move || theme().muted_foreground),
            ),
    )
}`,
  },
};
