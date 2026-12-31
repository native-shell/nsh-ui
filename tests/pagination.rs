//! `Pagination` in a headless engine: the landmark and the items' names
//! and states, a press reporting the page, the current page's outline and
//! the others' ghost look (in a forced appearance too), the ends dimmed,
//! item heights on a pointer and on a touch screen, Previous's and
//! Next's padding and gap as a Button's with an icon at each size (and as a
//! plain one's under a theme that takes nothing off beside an icon), a
//! focused page's edge on a touch screen, the color of the app's words, and long
//! ones wrapping between the items.

mod common;

use std::time::Duration;

use common::{bounds, css, fill, light, start};
use nsh_core::{NodeId, platform::ColorScheme, prelude::*, tailwind::state};
use nsh_testing::Headless;
use nsh_ui::{
    ScopeTokens, Size, ThemeAppearance,
    components::button::{
        BUTTON_BORDER_FOCUS, BUTTON_GHOST_FOREGROUND, BUTTON_OUTLINE, BUTTON_OUTLINE_BORDER,
    },
    pagination,
    theme::semantic::FOREGROUND,
    theme_scope,
};

/// Ten pages, the app keeping the page; a second one forced to dark.
#[component]
fn Pages() -> impl IntoElement {
    let page = signal(1u32);
    view()
        .child(
            pagination()
                .page(page)
                .total_pages(10)
                .on_change(move |next: &u32| page.set(*next)),
        )
        .child(text(move || format!("page:{}", page.get())))
        .child(
            theme_scope()
                .appearance(ThemeAppearance::Dark)
                .tokens(ScopeTokens::new())
                .child(
                    pagination()
                        .page(2)
                        .total_pages(3)
                        .accessibility_label("Dark pages"),
                ),
        )
}

fn opacity(app: &Headless, selector: &str) -> f32 {
    app.screen().view_style(selector).unwrap().unwrap().opacity
}

#[test]
fn screen_readers_get_the_landmark_and_the_items() {
    let app = start::<Pages>(true);
    let screen = app.screen();
    assert!(screen.matches("role:navigation[Pagination]").unwrap());
    assert!(
        screen
            .matches("role:navigation[Pagination] >> role:button[Go to previous page]")
            .unwrap()
    );
    assert!(
        screen
            .matches("role:navigation[Pagination] >> role:button[Go to next page]")
            .unwrap()
    );
    let one = screen
        .accessibility_state("role:navigation[Pagination] >> role:button[1]")
        .unwrap();
    assert!(one.selected);
    assert!(
        screen
            .accessibility_state("role:navigation[Pagination] >> role:button[Go to previous page]")
            .unwrap()
            .disabled
    );
    assert!(screen.shows("Previous"), "the word shows in a wide window");
}

#[test]
fn a_press_reports_the_page() {
    let mut app = start::<Pages>(true);
    app.press("role:navigation[Pagination] >> role:button[3]")
        .unwrap();
    app.wait_for("text:page:3").unwrap();
    app.press("role:navigation[Pagination] >> role:button[Go to next page]")
        .unwrap();
    app.wait_for("text:page:4").unwrap();
}

/// ★ NSH gaps 1: the current page draws the outline look and the others
/// the ghost look, in a forced appearance too; Previous at page 1 is
/// dimmed.
#[test]
fn the_current_page_is_outlined_and_the_ends_dimmed() {
    let mut app = start::<Pages>(true);
    app.run_for(Duration::from_millis(300)).unwrap();
    let current = "role:navigation[Pagination] >> role:button[1]";
    let other = "role:navigation[Pagination] >> role:button[2]";
    assert_eq!(fill(&app, current), light(BUTTON_OUTLINE));
    assert_eq!(fill(&app, other), None);
    let previous = "role:navigation[Pagination] >> role:button[Go to previous page]";
    assert_eq!(opacity(&app, previous), 0.5);
    assert_eq!(
        opacity(
            &app,
            "role:navigation[Pagination] >> role:button[Go to next page]"
        ),
        1.0
    );
    let dark = fill(&app, "role:navigation[Dark pages] >> role:button[2]");
    assert_eq!(dark, Some(common::dark(BUTTON_OUTLINE).0));
}

/// The border grows from zero width. An opaque starting color would
/// show through as the new page takes the outline.
#[test]
fn the_page_border_fades_from_transparent_to_the_outline_color() {
    let mut app = start::<Pages>(true);
    let page = "role:navigation[Pagination] >> role:button[2]";
    let border = |app: &Headless| {
        app.screen()
            .view_style(page)
            .unwrap()
            .unwrap()
            .border_colors[0]
    };
    assert_eq!(border(&app) & 0xff, 0);
    app.press(page).unwrap();
    app.wait_for("text:page:2").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert_eq!(Some(border(&app)), light(BUTTON_OUTLINE_BORDER));
}

/// Pages whose items' class sets their text, one forced to dark.
#[component]
fn ClassPages() -> impl IntoElement {
    let colored = |label: &'static str| {
        pagination()
            .page(2)
            .total_pages(3)
            .item_class(Some("text-[#16a34a]".into()))
            .accessibility_label(label)
    };
    view()
        .child(colored("Class pages"))
        .child(
            pagination()
                .page(2)
                .total_pages(3)
                .accessibility_label("Own pages"),
        )
        .child(
            theme_scope()
                .appearance(ThemeAppearance::Dark)
                .tokens(ScopeTokens::new())
                .child(colored("Forced pages")),
        )
}

/// The app's `itemClass` goes over an item's text color in the dark
/// appearance too (a forced one included), and as the appearance changes;
/// the library's own color follows it.
#[test]
fn the_apps_class_goes_over_the_items_text_in_both_appearances() {
    let check = |app: &Headless, appearance: &str| {
        let text = |label: &str| {
            let item = format!("role:navigation[{label}] >> role:button[3] >> text:3");
            Some(app.screen().span_style(&item).unwrap().color.0)
        };
        for label in ["Class pages", "Forced pages"] {
            assert_eq!(text(label), common::css("#16a34a"), "{label}, {appearance}");
        }
        let own = if appearance.starts_with("dark") {
            Some(common::dark(BUTTON_GHOST_FOREGROUND).0)
        } else {
            light(BUTTON_GHOST_FOREGROUND)
        };
        assert_eq!(text("Own pages"), own, "{appearance}");
    };
    let mut app = start::<ClassPages>(true);
    check(&app, "light");
    app.set_environment("dark", |e| e.color_scheme = ColorScheme::Dark)
        .unwrap();
    check(&app, "dark, switched");
    app.set_environment("light", |e| e.color_scheme = ColorScheme::Light)
        .unwrap();
    check(&app, "light, switched back");
    let (app, _) = common::start_dark::<ClassPages>();
    check(&app, "dark, from the start");
}

#[test]
fn items_are_the_button_height() {
    let desktop = start::<Pages>(true);
    let page = "role:navigation[Pagination] >> role:button[2]";
    assert_eq!(bounds(&desktop, page).size.height.0, 32.0);
    assert_eq!(bounds(&desktop, page).size.width.0, 32.0);
    let touch = start::<Pages>(false);
    assert_eq!(bounds(&touch, page).size.height.0, 40.0);
}

/// A pager of each size.
#[component]
fn Sizes() -> impl IntoElement {
    let one = |size: Size, name: &'static str| {
        pagination()
            .page(2)
            .total_pages(3)
            .size(size)
            .accessibility_label(name)
    };
    view()
        .child(one(Size::Xs, "xs"))
        .child(one(Size::Sm, "sm"))
        .child(one(Size::Md, "md"))
        .child(one(Size::Lg, "lg"))
}

/// The start and end of `node`.
fn span(app: &Headless, node: NodeId) -> (f32, f32) {
    let b = bounds(app, &format!("view:{node}"));
    (b.origin.x.0, b.origin.x.0 + b.size.width.0)
}

/// The row holding the word `word` in the pager `name`, and the views in
/// it in order (the chevron and the word).
fn step(app: &Headless, name: &str, word: &str) -> (NodeId, Vec<NodeId>) {
    let screen = app.screen();
    let word = screen
        .id(&format!("role:navigation[{name}] >> text:{word}"))
        .unwrap();
    let nodes = screen.layout_nodes();
    let row = nodes.iter().find(|n| n.id == word).unwrap().parent;
    let parts = nodes
        .iter()
        .filter(|n| n.parent == row)
        .map(|n| n.id)
        .collect();
    (row, parts)
}

/// Previous and Next are drawn as a ghost Button with an icon of their
/// size: its padding (6 / 10 / 12 / 16) and its gap (4 / 4 / 8 / 8).
#[test]
fn previous_and_next_take_a_button_with_an_icons_padding_and_gap() {
    let app = start::<Sizes>(true);
    for (name, padding, gap) in [
        ("xs", 6.0, 4.0),
        ("sm", 10.0, 4.0),
        ("md", 12.0, 8.0),
        ("lg", 16.0, 8.0),
    ] {
        let (row, parts) = step(&app, name, "Previous");
        let (row, chevron, word) = (span(&app, row), span(&app, parts[0]), span(&app, parts[1]));
        assert_eq!(chevron.0 - row.0, padding, "{name}: Previous's padding");
        assert_eq!(word.0 - chevron.1, gap, "{name}: Previous's gap");
        assert_eq!(row.1 - word.1, padding, "{name}: Previous's end padding");
        let (row, parts) = step(&app, name, "Next");
        let (row, word, chevron) = (span(&app, row), span(&app, parts[0]), span(&app, parts[1]));
        assert_eq!(word.0 - row.0, padding, "{name}: Next's padding");
        assert_eq!(chevron.0 - word.1, gap, "{name}: Next's gap");
        assert_eq!(row.1 - chevron.1, padding, "{name}: Next's end padding");
    }
}

/// The pagers of [`Sizes`] under a theme whose buttons have one padding with
/// and without an icon.
#[component]
fn UnreducedSizes() -> impl IntoElement {
    theme_scope()
        .tokens(
            ScopeTokens::new()
                .set("button-with-icon-padding-x-reduction-xs", "0px")
                .set("button-with-icon-padding-x-reduction-sm", "0px")
                .set("button-with-icon-padding-x-reduction-md", "0px")
                .set("button-with-icon-padding-x-reduction-lg", "0px"),
        )
        .child(Sizes::element(()))
}

#[test]
fn previous_and_next_follow_the_buttons_icon_padding_reduction() {
    let app = start::<UnreducedSizes>(true);
    for (name, padding) in [("xs", 8.0), ("sm", 12.0), ("md", 16.0), ("lg", 24.0)] {
        for word in ["Previous", "Next"] {
            let (row, parts) = step(&app, name, word);
            let (row, first, last) = (span(&app, row), span(&app, parts[0]), span(&app, parts[1]));
            assert_eq!(first.0 - row.0, padding, "{name}: {word}'s padding");
            assert_eq!(row.1 - last.1, padding, "{name}: {word}'s end padding");
        }
    }
}

/// The inside edge the host last got for `node`: an inset shadow that
/// spreads, in a color that shows.
fn inset_edge(styles: &common::Styles, node: NodeId) -> Option<nsh_core::BoxShadow> {
    let styles = styles.lock().unwrap();
    styles
        .get(&node)?
        .effects
        .as_ref()?
        .box_shadows
        .iter()
        .find(|b| b.inset && b.spread > px(0.0) && b.color.0 & 0xff != 0)
        .cloned()
}

/// On a touch screen focus is the edge alone: a ghost page, which has
/// none, takes a `border-width` edge of `button-border-focus` inside it
/// while focused, taking no room; the current page keeps its own edge,
/// turned `button-border-focus`, and no second one. (Tab on a phone moves
/// between fields only, so the focus is given as the platform reports
/// it: an iPad's keyboard reaches pages.)
#[test]
fn a_focused_page_shows_an_edge_on_a_touch_screen() {
    let (mut app, styles) = common::start_styled::<Pages>(false);
    let page = |n: u32| format!("role:navigation[Pagination] >> role:button[{n}]");
    let current = app.screen().id(&page(1)).unwrap();
    let other = app.screen().id(&page(2)).unwrap();
    let size = common::size(&app, &page(2));
    assert_eq!(inset_edge(&styles, other), None);
    let focused = state::FOCUSED | state::FOCUS_VISIBLE;
    app.engine().control().set_states(other, focused);
    app.run_for(Duration::from_millis(300)).unwrap();
    let edge = inset_edge(&styles, other).expect("an edge while focused");
    assert_eq!(edge.spread.0, 1.0);
    assert_eq!(Some(edge.color.0), light(BUTTON_BORDER_FOCUS));
    assert_eq!(common::size(&app, &page(2)), size, "no room taken");
    app.engine().control().set_states(other, 0);
    app.engine()
        .control()
        .set_states(current, state::SELECTED | focused);
    app.run_for(Duration::from_millis(300)).unwrap();
    assert_eq!(inset_edge(&styles, other), None);
    assert_eq!(inset_edge(&styles, current), None, "its own edge only");
    let edge = common::style(&app, &styles, &page(1)).borders;
    assert_eq!(Some(edge.colors[0].0), light(BUTTON_BORDER_FOCUS));
}

#[test]
fn from_tsx_a_string_child_is_the_page_in_words() {
    let mut app = common::start_tsx("tests/tsx/string_children.tsx", true);
    let words = bounds(&app, "text:3 / 12");
    let previous = bounds(&app, "role:button[Go to previous page]");
    let next = bounds(&app, "role:button[Go to next page]");
    assert!(previous.origin.x + previous.size.width < words.origin.x);
    assert!(words.origin.x + words.size.width < next.origin.x);
    // In the root's text style.
    let style = app.screen().span_style("text:3 / 12").unwrap();
    assert_eq!((style.font_size, style.line_height), (px(14.0), px(20.0)));
    app.press("role:button[Next]").unwrap();
    app.wait_for("text:4 / 12").unwrap();
}

/// A string longer than the room the items leave wraps in it: between
/// Previous and Next, beside an element, with the pages shown. The items keep
/// their size, and short words their line.
#[test]
fn from_tsx_a_long_string_wraps_between_the_items() {
    for app in [
        common::start_tsx("tests/tsx/pagination_long_words.tsx", true),
        common::start_tsx_rtl("tests/tsx/pagination_long_words.tsx"),
    ] {
        let size = |selector: &str| common::size(&app, selector);
        let line = size("text:3 / 12").1;
        assert!(line < 24.0, "short words on one line: {line}");
        for (id, words) in [
            (
                "alone",
                "Page 3 of 12, sorted by the date of the last change",
            ),
            ("beside", "Page 3 of 12, sorted by the name of the owner"),
            (
                "pages",
                "Three pages, sorted by the date of the last change",
            ),
        ] {
            let (pager, words) = (format!("id:{id}"), format!("text:{words}"));
            common::assert_within(&app, &words, &pager);
            assert!(size(&words).1 > 1.5 * line, "{words}: {:?}", size(&words));
            for step in ["Go to previous page", "Go to next page"] {
                let item = format!("{pager} >> role:button[{step}]");
                common::assert_within(&app, &item, &pager);
                let short = format!("id:short >> role:button[{step}]");
                assert_eq!(size(&item), size(&short), "{item}");
            }
        }
        assert_eq!(size("id:mark"), (12.0, 12.0));
        for page in 1..=3 {
            let page = format!("id:pages >> role:button[{page}]");
            assert_eq!(size(&page), (32.0, 32.0), "{page}");
        }
    }
}

/// Where the items leave no room, the words are as wide as their longest
/// word: they are not broken into letters.
#[test]
fn from_tsx_words_without_room_are_not_broken_into_letters() {
    let app = common::start_tsx("tests/tsx/pagination_long_words.tsx", true);
    let line = common::size(&app, "text:3 / 12").1;
    let (width, height) = common::size(&app, "text:Page 7 of 12");
    assert!(
        width > 20.0 && height < 3.5 * line,
        "{width} x {height}, a line is {line}"
    );
}

/// The app's words among the items are `foreground` in both appearances
/// (not NSH's black), a scope's own included; the app's color goes over it,
/// and inside a part that colors its text they keep that color. An icon
/// among them is in their color.
#[test]
fn its_words_are_foreground_unless_colored() {
    let (mut app, strokes) = common::start_tsx_dark("tests/tsx/string_child_colors.tsx");
    let color = |app: &Headless, words: &str| {
        let words = format!("text:{words}");
        Some(app.screen().span_style(&words).unwrap().color.0)
    };
    for (scheme, foreground) in [
        (ColorScheme::Dark, Some(common::dark(FOREGROUND).0)),
        (ColorScheme::Light, light(FOREGROUND)),
    ] {
        app.set_environment("appearance", |e| e.color_scheme = scheme)
            .unwrap();
        for (words, expected) in [
            ("Pages plain", foreground),
            ("Pages in a Text", foreground),
            ("Pages by class", css("#e11d48")),
            ("Pages by style", css("#e11d48")),
            ("Pages by their Text", css("#e11d48")),
            ("Pages in a card", css("#2563eb")),
            ("Pages in a scope", css("#16a34a")),
            ("Pages in the inner scope", css("#7c3aed")),
        ] {
            assert_eq!(color(&app, words), expected, "{words}, {scheme:?}");
        }
        let icon = common::stroke(&app, &strokes, "id:pages-icon");
        assert_eq!(Some(icon.0), foreground, "{scheme:?}");
    }
}
