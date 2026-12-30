//! A string written directly in a part that holds the app's own content
//! (`<CardContent>Saved</CardContent>`), from TSX in a headless engine: it
//! shows, as the same words in a `Text`, which stays as the app wrote it.
//! NSH shows a string only in a text. The controls' and the texts' strings
//! are in their components' tests.

mod common;

use std::time::Duration;

use common::{bounds, size};
use nsh_core::{Size as Viewport, platform::Os, prelude::*};
use nsh_engine::EngineConfig;
use nsh_testing::Headless;

/// The parts of `string_content.tsx`, each there with "in <name>, a string"
/// and with "in <name>, a text" in a `Text`.
const PARTS: &[&str] = &[
    "Alert",
    "AlertAction",
    "AlertDialogContent",
    "AlertDialogHeader",
    "AlertDialogMedia",
    "Card",
    "CardAction",
    "CardContent",
    "CardFooter",
    "CardHeader",
    "DialogContent",
    "DialogHeader",
    "Empty",
    "EmptyContent",
    "EmptyHeader",
    "EmptyMedia",
    "Item",
    "ItemActions",
    "ItemContent",
    "ItemFooter",
    "ItemHeader",
    "ItemMedia",
    "KbdGroup",
    "PopoverHeader",
    "ResizablePanel",
    "ScrollArea",
    "ScrollArea across",
    "ScrollArea both",
    "SheetContent",
    "SheetHeader",
    "TabsContent",
    "ThemeScope",
];

/// The app of `string_content.tsx`, in a window as tall as it is.
fn parts(desktop: bool) -> Headless {
    let sets = vec![nsh_base::registry(), nsh_ui::registry()];
    let entry = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/tsx/string_content.tsx");
    let bundle = nsh_testing::compile_tsx(entry, &sets).unwrap();
    let mut config = EngineConfig {
        viewport: Viewport::new(px(800.0), px(5000.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ui_sets: sets,
        ..EngineConfig::new(bundle)
    };
    config.environment.os = if desktop { Os::MacOs } else { Os::Ios };
    let mut app = Headless::start(config).unwrap();
    app.first_render().unwrap();
    app
}

fn settle(app: &mut Headless) {
    app.run_for(Duration::from_millis(600)).unwrap();
}

/// Each on a desktop and a phone, whose scroll areas are made another way.
#[test]
fn a_string_shows_as_a_text_child_does() {
    for desktop in [true, false] {
        let app = parts(desktop);
        let missing: Vec<_> = PARTS
            .iter()
            .filter(|name| !app.shows(&format!("in {name}, a string")))
            .collect();
        assert!(missing.is_empty(), "not shown: {missing:?}");
        for name in PARTS {
            let (string, text) = (
                format!("text:in {name}, a string"),
                format!("text:in {name}, a text"),
            );
            let style = |selector: &str| app.screen().span_style(selector).unwrap();
            assert_eq!(style(&string), style(&text), "{name}");
            // At the same place in its part, on lines as tall (a point apart
            // where layout rounds a line between two pixels).
            let place = |selector: &str| {
                let part = common::parent_of(&app, selector);
                let nodes = app.screen().layout_nodes();
                let part = nodes.iter().find(|n| n.id == part).unwrap().bounds;
                let words = bounds(&app, selector);
                (words.origin.y - part.origin.y, words.size.height)
            };
            let ((y, height), (text_y, text_height)) = (place(&string), place(&text));
            assert!((y - text_y).0.abs() <= 1.0, "{name}: at {y} and {text_y}");
            assert!(
                (height - text_height).0.abs() <= 1.0,
                "{name}: {height} and {text_height}"
            );
        }
    }
}

/// Beside elements a string keeps its place among them, follows a signal,
/// and elements that come and go leave it there.
#[test]
fn a_string_keeps_its_place_and_follows_a_signal() {
    let mut app = parts(true);
    let below = |app: &Headless, above: &str, selector: &str| {
        let (a, b) = (bounds(app, above), bounds(app, selector));
        // The part's own `gap-1` between its children.
        assert_eq!(b.origin.y, a.origin.y + a.size.height + px(4.0));
    };
    below(&app, "id:first", "text:Old words");
    below(&app, "text:Old words", "id:last");
    app.press("role:button[Next]").unwrap();
    settle(&mut app);
    assert!(!app.shows("Old words"));
    below(&app, "id:first", "text:New words");
    below(&app, "text:New words", "id:last");
    below(&app, "id:last", "id:added");
    // Between two caps, in their row.
    let [ctrl, plus, b] = ["text:Ctrl", "text:+", "text:B"].map(|s| bounds(&app, s));
    assert!(ctrl.origin.x < plus.origin.x && plus.origin.x < b.origin.x);
}

/// A string longer than its part wraps in it, in a row too.
#[test]
fn a_long_string_wraps() {
    let app = parts(true);
    for words in [
        "Every report of this project was saved a minute ago",
        "Reports are kept for thirty days after a project ends",
        "Everyone in this project can read the shared reports",
        "The reports that this project shared in the last week",
        "Last changed by the owner of this project on Monday",
        "Nothing was found in the shared reports of this project",
        "Ask the owner of this project to share a report with you",
        "The terms of this project apply to every shared report",
    ] {
        let selector = format!("text:{words}");
        // Its box is 200 wide, at the window's start.
        let right = bounds(&app, &selector).origin.x.0 + size(&app, &selector).0;
        let height = size(&app, &selector).1;
        assert!(
            right <= 200.0 && height >= 32.0,
            "{words}: to {right}, {height} high"
        );
    }
}

#[test]
fn a_string_shows_in_an_overlays_panel() {
    let mut app = common::start_tsx("tests/tsx/string_content_overlays.tsx", true);
    for (name, words) in [
        ("popover", "Anyone with the link"),
        ("hover", "Joined in December"),
        ("dialog", "Saved to your account"),
        ("alert", "Delete three files?"),
        ("sheet", "Filters of this list"),
    ] {
        assert!(!app.shows(words), "{name} is closed");
        // A modal covers the buttons: each test of one starts anew.
        app.press(&format!("role:button[{name}]")).unwrap();
        settle(&mut app);
        assert!(app.shows(words), "{name}");
        app = common::start_tsx("tests/tsx/string_content_overlays.tsx", true);
    }
}

/// A panel's string is there only while its tab is selected, as its
/// elements are, and what is inside the panel keeps its state.
#[test]
fn a_tabs_panel_shows_its_string_while_selected() {
    let mut app = common::start_tsx("tests/tsx/tabs_string_content.tsx", true);
    assert!(app.shows("Your account"));
    assert!(!app.shows("Members: 1") && !app.shows("Open requests"));

    app.press("role:tab[Team]").unwrap();
    settle(&mut app);
    assert!(!app.shows("Your account"));
    let gap = px(12.0);
    let [before, words, after] =
        ["id:before", "text:Members: 1", "id:after"].map(|s| bounds(&app, s));
    assert_eq!(words.origin.y, before.origin.y + before.size.height + gap);
    assert_eq!(after.origin.y, words.origin.y + words.size.height + gap);
    app.press("role:tab[Closed]").unwrap();
    settle(&mut app);
    assert!(app.shows("Closed requests") && !app.shows("Open requests"));

    // Away, changed meanwhile, and back.
    app.press("role:tab[Account]").unwrap();
    app.press("id:more").unwrap();
    settle(&mut app);
    assert!(app.shows("Your account"));
    assert!(!app.shows("Members: 2") && !app.shows("Closed requests"));
    app.press("role:tab[Team]").unwrap();
    settle(&mut app);
    assert!(app.shows("Members: 2") && !app.shows("Your account"));
    assert!(app.shows("Closed requests") && !app.shows("Open requests"));
    let words = bounds(&app, "text:Members: 2");
    assert_eq!(
        words.origin.y,
        bounds(&app, "id:before").origin.y + before.size.height + gap
    );
}
