//! The Pagination page's examples.

samples! {
    sizes: PaginationSizes,
    disabled: PaginationDisabled,
    overview: PaginationOverview,
    compact: PaginationCompact,
}

mod sizes {
    use nsh_core::prelude::*;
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
    }
}

mod disabled {
    use nsh_core::prelude::*;
    use nsh_ui::pagination;

    #[component]
    pub fn PaginationDisabled() -> impl IntoElement {
        pagination()
            .page(3u32)
            .total_pages(12u32)
            .disabled(true)
            .accessibility_label("Results pages, loading")
    }
}

mod overview {
    use nsh_base::theme;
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
    }
}

mod compact {
    use nsh_base::theme;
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
    }
}
