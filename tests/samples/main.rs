//! The Rust code the gallery shows under its examples, beside their TSX:
//! a file per page, a module per example, each a module of an app's own
//! (`website/scripts/samples.ts` writes them into `gallery/samples/`).
//!
//! The TSX is taken from the running example; the Rust is written by hand,
//! so it is held to it here: both are drawn, hovered and pressed in a
//! headless engine, and every view must have the same place, style, text
//! and drawing.

// An example has the name its page gives it (`customIcons`).
#![allow(non_snake_case, unreachable_pub)]

mod parity;

/// The examples of a page, as they are named in `gallery/samples/<page>.ts`,
/// each with the component its module has.
macro_rules! samples {
    ($($name:ident: $component:ident),* $(,)?) => {
        pub(crate) const SAMPLES: &[$crate::parity::Sample] = &[$(
            $crate::parity::Sample {
                name: stringify!($name),
                root: nsh_testing::windowed_root::<$crate::parity::Stage<$name::$component>>,
            }
        ),*];
    };
}

/// A page's test. The modules are declared by hand: rustfmt follows no `mod`
/// a macro makes.
macro_rules! pages {
    ($($page:ident),* $(,)?) => {
        $(
            #[test]
            fn $page() {
                parity::check(stringify!($page), $page::SAMPLES);
            }
        )*

        const PAGES: &[&str] = &[$(stringify!($page)),*];
    };
}

mod accordion;
mod alert;
mod alert_dialog;
mod avatar;
mod badge;
mod breadcrumb;
mod button;
mod button_group;
mod calendar;
mod card;
#[cfg(feature = "chart")]
mod chart;
#[cfg(feature = "chart")]
mod chart_area;
#[cfg(feature = "chart")]
mod chart_bar;
#[cfg(feature = "chart")]
mod chart_interaction;
#[cfg(feature = "chart")]
mod chart_line;
#[cfg(feature = "chart")]
mod chart_live;
mod checkbox;
mod combobox;
mod command;
mod context_menu;
mod data_table;
mod date_picker;
mod description_list;
mod dialog;
mod dropdown_menu;
mod empty;
mod field;
mod file_upload;
mod filter_chip;
mod glass;
mod home;
mod hover_card;
mod icons;
mod input;
mod input_group;
mod item;
mod kbd;
mod label;
mod number_input;
mod pagination;
mod popover;
mod progress;
mod radio_group;
mod resizable;
mod scroll_area;
mod select;
mod selection_bar;
mod separator;
mod sheet;
mod shimmer;
mod skeleton;
mod slider;
mod spinner;
mod stepper;
mod switch;
mod table;
mod tabs;
mod textarea;
mod time_field;
mod toast;
mod toggle;
mod toggle_group;
mod tooltip;
mod tree;

pages!(
    accordion,
    alert,
    alert_dialog,
    avatar,
    badge,
    breadcrumb,
    button,
    button_group,
    calendar,
    card,
    checkbox,
    combobox,
    command,
    context_menu,
    data_table,
    date_picker,
    description_list,
    dialog,
    dropdown_menu,
    empty,
    field,
    file_upload,
    filter_chip,
    glass,
    hover_card,
    icons,
    input,
    input_group,
    item,
    kbd,
    label,
    number_input,
    pagination,
    popover,
    progress,
    radio_group,
    resizable,
    scroll_area,
    select,
    selection_bar,
    separator,
    sheet,
    shimmer,
    skeleton,
    slider,
    spinner,
    stepper,
    switch,
    table,
    tabs,
    textarea,
    time_field,
    toast,
    toggle,
    toggle_group,
    tooltip,
    tree,
);

/// The charts' pages: they are a feature of the library.
macro_rules! chart_pages {
    ($($page:ident),* $(,)?) => {
        $(
            #[cfg_attr(
                not(feature = "chart"),
                ignore = "the charts are not checked: run with `--features chart`"
            )]
            #[test]
            fn $page() {
                #[cfg(feature = "chart")]
                parity::check(stringify!($page), $page::SAMPLES);
            }
        )*

        const CHART_PAGES: &[&str] = &[$(stringify!($page)),*];
    };
}

chart_pages!(
    chart,
    chart_area,
    chart_bar,
    chart_interaction,
    chart_line,
    chart_live,
);

/// Every page with samples has its Rust.
#[test]
fn every_page_is_here() {
    let mut shown = parity::pages();
    shown.retain(|page| {
        let page = page.as_str();
        !PAGES.contains(&page) && !CHART_PAGES.contains(&page)
    });
    assert!(
        shown.is_empty(),
        "no `tests/samples/<page>.rs` for {shown:?}"
    );
}

/// The home page's sample: its Rust draws what its TSX does, and is what the
/// page shows (`gallery/ui/sample-source.ts`), which leaves the imports out.
#[test]
fn the_home_pages_sample() {
    let sample = parity::Sample {
        name: "inviteCard",
        root: nsh_testing::windowed_root::<
            parity::Stage<home::inviteCard::InviteCard>,
        >,
    };
    let tsx = parity::read("gallery/ui/sample.tsx");
    // What it passes on to the page, not the sample's.
    let tsx = tsx.replace(
        "export { INVITE_FILE, INVITE_SOURCE } from \"./sample-source\";",
        "",
    );
    if let Err(e) = parity::compare("home", &sample, &tsx) {
        panic!("{e}");
    }

    let source = parity::read("tests/samples/home.rs");
    let body = &source
        [source.find("    #[component]").unwrap()..source.rfind("\n}").unwrap()];
    let body: Vec<&str> = body
        .lines()
        .map(|l| l.strip_prefix("    ").unwrap_or(l))
        .collect();
    assert!(
        parity::read("gallery/ui/sample-source.ts").contains(&body.join("\n")),
        "`INVITE_SOURCE.rust` is not `tests/samples/home.rs`"
    );
}
