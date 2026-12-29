//! `Label` in a headless engine: a press focuses the field `htmlFor` names
//! (from a ref made before the field), not while disabled; it is no button
//! and no Tab stop; a scope's tokens reach its text; a string child from
//! TSX is its words.

mod common;

use nsh_core::{Color, Command, Size as Viewport, platform::Os, prelude::*};
use nsh_engine::EngineConfig;
use nsh_testing::Headless;
use nsh_ui::{FieldRef, Input, ScopeTokens, Textarea, input, label, textarea, theme_scope};

fn start<C: Component<Props = ()>>(desktop: bool) -> Headless {
    let mut config = EngineConfig {
        viewport: Viewport::new(px(800.0), px(600.0)),
        ..EngineConfig::new(nsh_testing::windowed_root::<C>())
    };
    config.environment.os = if desktop { Os::MacOs } else { Os::Ios };
    let mut app = Headless::start(config).unwrap();
    app.first_render().unwrap();
    app
}

/// Labels before their fields: an input's, a textarea's, a disabled
/// label's and the label of a disabled field, each field counting its
/// focus.
#[component]
fn Form() -> impl IntoElement {
    let email = component_ref::<Input>();
    let notes = component_ref::<Textarea>();
    let locked = component_ref::<Input>();
    let off = component_ref::<Input>();
    let focus = signal(Vec::<&'static str>::new());
    let heard = move |name: &'static str| move || focus.update(|f| f.push(name));
    view()
        .child(label().html_for(email).child("Email address"))
        .child(
            input()
                .component_ref(&email)
                .on_focus(heard("email"))
                .accessibility_label("Email"),
        )
        .child(label().html_for(notes).child("Your notes"))
        .child(
            textarea()
                .component_ref(&notes)
                .on_focus(heard("notes"))
                .accessibility_label("Notes"),
        )
        .child(
            label()
                .html_for(locked)
                .disabled(true)
                .child("Locked label"),
        )
        .child(
            input()
                .component_ref(&locked)
                .on_focus(heard("locked"))
                .accessibility_label("Locked"),
        )
        .child(label().html_for(off).child("Off field"))
        .child(
            input()
                .component_ref(&off)
                .disabled(true)
                .on_focus(heard("off"))
                .accessibility_label("Off"),
        )
        .child(text(move || format!("focus:{}", focus.get().join(","))))
}

#[test]
fn a_press_focuses_the_field_it_names() {
    let mut app = start::<Form>(true);
    app.press("text:Email address").unwrap();
    app.wait_for("text:focus:email").unwrap();
    app.press("text:Your notes").unwrap();
    app.wait_for("text:/focus:email,notes/").unwrap();
}

#[test]
fn a_press_on_touch_screens_focuses_too() {
    let mut app = start::<Form>(false);
    app.press("text:Email address").unwrap();
    app.wait_for("text:focus:email").unwrap();
}

#[test]
fn a_disabled_label_or_field_takes_no_focus() {
    let mut app = start::<Form>(true);
    let _ = app.press("text:Locked label");
    let _ = app.press("text:Off field");
    app.press("text:Email address").unwrap();
    app.wait_for("text:focus:email").unwrap();
}

#[test]
fn a_label_is_text_not_a_button() {
    let app = start::<Form>(true);
    let screen = app.screen();
    assert!(!screen.matches("role:button[Email address]").unwrap());
    assert!(screen.shows("Email address"));
}

/// Labels written before the fields they name: one whose field is
/// disabled, one whose field the app disables later, and one in a set the
/// app disables.
#[component]
fn Follows() -> impl IntoElement {
    let off = component_ref::<Input>();
    let later = component_ref::<Input>();
    let lock = signal(false);
    view()
        .child(label().test_id("off").html_for(off).child("Off field"))
        .child(
            input()
                .component_ref(&off)
                .disabled(true)
                .accessibility_label("Off"),
        )
        .child(
            label()
                .test_id("later")
                .html_for(later)
                .child("Later field"),
        )
        .child(
            input()
                .component_ref(&later)
                .disabled(lock)
                .accessibility_label("Later"),
        )
        .child(view().on_press(move || lock.set(true)).child(text("Lock")))
        .child(text(move || format!("locked:{}", lock.get())))
}

fn opacity(app: &Headless, selector: &str) -> f32 {
    app.screen()
        .view_style(selector)
        .unwrap()
        .map_or(1.0, |s| s.opacity)
}

#[test]
fn a_label_dims_with_the_field_it_names() {
    let mut app = start::<Follows>(true);
    assert_eq!(opacity(&app, "id:off"), 0.5);
    assert!(!app.screen().enabled("id:off").unwrap());
    assert_eq!(opacity(&app, "id:later"), 1.0);
    app.press("text:Lock").unwrap();
    app.wait_for("text:locked:true").unwrap();
    assert_eq!(opacity(&app, "id:later"), 0.5);
}

/// A field named by its host node, as a TSX ref's `node` gives it.
#[component]
fn ByNode() -> impl IntoElement {
    let field = component_ref::<Input>();
    let target = signal(FieldRef::NONE);
    let focuses = signal(0u32);
    view()
        .child(label().html_for(move || target.get()).child("Name"))
        .child(
            input()
                .component_ref(&field)
                .on_focus(move || focuses.update(|n| *n += 1))
                .accessibility_label("Full name"),
        )
        .child(
            view()
                .on_press(move || {
                    if let Some(node) = field.node() {
                        target.set(FieldRef::node(node));
                    }
                })
                .child(text("Link")),
        )
        .child(text(move || format!("focus:{}", focuses.get())))
}

#[test]
fn a_node_target_set_later_is_followed() {
    let mut app = start::<ByNode>(true);
    app.press("text:Name").unwrap();
    app.press("text:Link").unwrap();
    app.press("text:Name").unwrap();
    app.wait_for("text:focus:1").unwrap();
}

/// A label's text outside and inside a scope that changes
/// `label-foreground`, and its default type.
#[component]
fn Scoped() -> impl IntoElement {
    view().child(label().child("Outside")).child(
        theme_scope()
            .tokens(ScopeTokens::new().set("label-foreground", "#2563eb"))
            .child(label().child("Inside")),
    )
}

#[test]
fn a_scope_label_foreground_reaches_the_text() {
    let app = start::<Scoped>(true);
    let screen = app.screen();
    let inside = screen.span_style("text:Inside").unwrap();
    let outside = screen.span_style("text:Outside").unwrap();
    let blue = Color::parse("#2563eb").unwrap();
    assert_eq!(inside.color, blue);
    assert_ne!(outside.color, blue);
    assert_eq!(outside.font_size.0, 14.0);
    assert_eq!(outside.line_height.0, 14.0);
    assert_eq!(outside.font_weight, 500);
}

/// A label above its field with the class that widens its hit area (as
/// the spec's Pointer and touch says).
#[component]
fn Widened() -> impl IntoElement {
    let email = component_ref::<Input>();
    let focus = signal(0u32);
    view()
        .child(
            label()
                .test_id("label")
                .html_for(email)
                .app_class(Some("-my-1 py-1".into()))
                .child("Email address"),
        )
        .child(
            input()
                .component_ref(&email)
                .on_focus(move || focus.update(|n| *n += 1))
                .accessibility_label("Email"),
        )
        .child(text(move || format!("focus:{}", focus.get())))
}

#[test]
fn a_negative_margin_and_padding_widen_the_hit_area_without_moving_anything() {
    for desktop in [true, false] {
        let mut app = start::<Widened>(desktop);
        let at = |app: &Headless, selector: &str| {
            let b = app.screen().layout(selector).unwrap().unwrap().bounds;
            (b.origin.y.0, b.size.height.0)
        };
        assert_eq!(at(&app, "id:label"), (-4.0, 22.0));
        assert_eq!(at(&app, "text:Email address"), (0.0, 14.0));
        assert_eq!(at(&app, "label:Email").0, 14.0);
        app.press("id:label").unwrap();
        app.wait_for("text:focus:1").unwrap();
    }
}

#[test]
fn from_tsx_a_string_child_is_its_words() {
    let mut app = common::start_tsx("tests/tsx/string_children.tsx", true);
    // In the look a `Text` child has.
    let words = app.screen().span_style("text:Project name").unwrap();
    assert_eq!(
        words,
        app.screen().span_style("text:Wrapped label").unwrap()
    );
    assert_eq!((words.font_size, words.line_height), (px(14.0), px(14.0)));
    assert_eq!(words.font_weight, 500);
    assert!(app.screen().shows("Locked"));
    let locked = app.screen().view_style("id:locked").unwrap().unwrap();
    assert_eq!(locked.opacity, 0.5);
    common::assert_beside_words(&app, "id:mark", "Marked");
    // Pressing the words focuses the control.
    app.press("text:Project name").unwrap();
    app.run_for(std::time::Duration::from_millis(50)).unwrap();
    let input = app.screen().id("label:Name box").unwrap();
    assert!(
        app.screen()
            .commands()
            .iter()
            .any(|(id, c)| *id == input && matches!(c, Command::Focus))
    );
    // A string that follows a signal.
    app.press("role:button[Next]").unwrap();
    app.wait_for("text:New label").unwrap();
    assert!(!app.shows("Old label"));
}

/// A string longer than its box wraps in it: alone, in a column that does
/// not stretch it, beside an element, inside a word, beside a control.
#[test]
fn from_tsx_a_long_string_wraps() {
    for app in [
        common::start_tsx("tests/tsx/long_words.tsx", true),
        common::start_tsx_rtl("tests/tsx/long_words.tsx"),
    ] {
        for words in [
            "Who may open the shared reports of this project",
            "Who may change the shared reports of this project",
            "Who may delete the shared reports of this project",
            "Donaudampfschifffahrtsgesellschaft",
            "Share the reports of this project with everyone",
        ] {
            let selector = format!("text:{words}");
            let label = common::parent_of(&app, &selector);
            let label = format!("view:{label}");
            common::assert_within(&app, &selector, &label);
            assert!(common::size(&app, &label).0 <= 200.0, "{words}");
            // Whole lines of the label's own height.
            let height = common::size(&app, &selector).1;
            assert!(height >= 28.0 && height % 14.0 == 0.0, "{words}: {height}");
        }
        // An element beside the words, or a control beside the label, keeps
        // its size and its place in the row.
        assert_eq!(common::size(&app, "id:mark"), (12.0, 12.0));
        let label = |words: &str| common::bounds(&app, &format!("text:{words}"));
        let delete = label("Who may delete the shared reports of this project");
        assert_eq!(delete.size.width, px(200.0 - 12.0 - 8.0));
        let share = label("Share the reports of this project with everyone");
        let switch = common::bounds(&app, "id:switch");
        assert!(share.size.width + switch.size.width < px(200.0));
        assert!(
            share.origin.x + share.size.width <= switch.origin.x
                || switch.origin.x + switch.size.width <= share.origin.x,
            "{share:?} {switch:?}"
        );
    }
}

/// A short label is as wide as its words and on one line, also where the
/// control beside it leaves it no room.
#[test]
fn from_tsx_a_short_label_keeps_its_line() {
    let app = common::start_tsx("tests/tsx/long_words.tsx", true);
    for (id, words) in [
        ("id:short", "Short name"),
        ("id:plan", "Plan"),
        ("id:project", "Project name"),
    ] {
        let (width, height) = common::size(&app, &format!("text:{words}"));
        assert_eq!(height, 14.0, "{words}");
        assert!(width > 20.0 && width < 120.0, "{words}: {width}");
        assert_eq!(common::size(&app, id).0, width, "{words}");
    }
}
