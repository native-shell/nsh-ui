//! `DatePicker` in a headless engine: the field opens the calendar and a
//! day picks and closes it, controlled and uncontrolled, a range, the
//! presets, the time row, Delete and Backspace clearing nothing; what
//! screen readers get; the field's sizes on pointer and touch screens (a
//! sheet on touch screens); joining a `Field`; a token changed while the
//! popup is open reaching the popup, a day and a segment; the time field's
//! focus edge and ring; the time label's color; the presets' rows drawn as
//! a menu's; the popup in a dialog, with and without `confirm`.

mod common;

use std::{
    collections::HashMap,
    sync::{Arc, Mutex},
    time::Duration,
};

use common::{
    assert_within, bounds, css, dark, drawn_over, length, light, parent_of, radius, size, start,
    start_dark, start_rtl, start_styled,
};
use nsh_core::{
    Command, MountItem, NodeId, element::Placement, platform::InputModality, prelude::*,
    tailwind::state,
};
use nsh_testing::Headless;
use nsh_ui::{
    DatePicker, DatePickerEvent, DateRangePreset, DateTime, HourCycle, PickedDate, ScopeTokens,
    Size, TimePrecision, button,
    chrono::NaiveDate,
    components::{
        button::BUTTON_OUTLINE_BORDER, calendar::CALENDAR_SELECTED,
        date_picker::DATE_PICKER_SEGMENT_FOCUS,
    },
    date_picker, dialog, dialog_content, dialog_title, field, field_label,
    foundation::{
        field::{INPUT_BORDER, INPUT_BORDER_FOCUS, INPUT_PLACEHOLDER_FOREGROUND},
        menu::{MENU_ITEM_FOCUS, MENU_ITEM_RADIUS},
    },
    label,
    theme::semantic::{POPOVER, POPOVER_FOREGROUND, RING},
    theme_scope,
};

fn d(y: i32, m: u32, day: u32) -> NaiveDate {
    NaiveDate::from_ymd_opt(y, m, day).unwrap()
}

fn day(iso: &str) -> String {
    format!("role:button[{iso}]")
}

fn combobox(name: &str) -> String {
    format!("role:combobox[{name}]")
}

fn open(app: &mut Headless, name: &str) {
    app.press(&combobox(name)).unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
}

/// A controlled picker writing down what it reports, an uncontrolled range
/// one with presets, and a date and time.
#[component]
fn Pickers() -> impl IntoElement {
    let due = signal(DateTime::from(d(2026, 10, 5)));
    let log = signal(Vec::<String>::new());
    let note = move |s: String| log.update(|l| l.push(s));
    view()
        .pt(px(40.0))
        .pl(px(40.0))
        .items_start()
        .gap(px(8.0))
        .child(
            date_picker()
                .first_day_of_week(Some(0))
                .value(move || due.get())
                .accessibility_label("Due")
                .on_change(move |picked: &PickedDate| {
                    note(format!(
                        "change:{:?}",
                        picked.value.start().map(|v| v.date())
                    ));
                    due.set(picked.value);
                })
                .on_open_change(move |e: &DatePickerEvent| {
                    if let DatePickerEvent::OpenChange(open, reason) = e {
                        note(format!("open:{open}:{reason:?}"));
                    }
                }),
        )
        .child(
            date_picker()
                .range(true)
                .default_value(DateTime::from((d(2026, 12, 20), d(2027, 1, 3))))
                .presets(vec![
                    DateRangePreset::single("Launch", d(2026, 12, 1)),
                    DateRangePreset::range("Holidays", d(2026, 12, 24), d(2026, 12, 26)),
                ])
                .accessibility_label("Stay"),
        )
        .child(
            date_picker()
                .time_precision(Some(TimePrecision::Minute))
                .hour_cycle(Some(HourCycle::H23))
                .date_format(Some("%Y-%m-%d".into()))
                .default_value(DateTime::from(
                    d(2026, 11, 26).and_hms_opt(9, 30, 0).unwrap(),
                ))
                .accessibility_label("Meeting"),
        )
        .child(date_picker().accessibility_label("Empty"))
        .child(view().test_id("away").w(px(200.0)).h(px(40.0)))
        .child(text(move || format!("log:{}", log.get().join(","))))
}

#[test]
fn a_day_picks_and_closes_the_popup() {
    let mut app = start::<Pickers>(true);
    assert!(app.shows("Oct 5, 2026"));
    open(&mut app, "Due");
    app.press(&day("2026-10-14")).unwrap();
    app.wait_for("text:log:open:true:TriggerPress,change:Some(2026-10-14),open:false:Select")
        .unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches(&day("2026-10-14")).unwrap());
    assert!(app.shows("Oct 14, 2026"));
}

#[test]
fn an_uncontrolled_range_keeps_its_own_value() {
    let mut app = start::<Pickers>(true);
    assert!(app.shows("Dec 20, 2026 – Jan 3, 2027"));
    open(&mut app, "Stay");
    app.press(&day("2026-12-07")).unwrap();
    app.press(&day("2026-12-09")).unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.shows("Dec 7, 2026 – Dec 9, 2026"));
}

/// What screen readers hear as the value of the combobox `name`.
fn value_of(app: &Headless, name: &str) -> Option<String> {
    app.screen()
        .accessibility(Some(&combobox(name)))
        .unwrap()
        .unwrap()
        .value
}

#[test]
fn a_range_reads_with_the_value_range_dash() {
    let app = start::<Pickers>(true);
    // The field's ends joined by `value-range` (`{start} – {end}`), as a
    // slider's two values; a single date unchanged.
    assert!(app.shows("Dec 20, 2026 – Jan 3, 2027"));
    assert!(!app.shows("Dec 20, 2026 - Jan 3, 2027"));
    assert!(app.shows("Oct 5, 2026"));
    // `nsh/base` writes its combobox's value itself, with ` - ` (NSH gaps
    // 15): this fails once it takes the library's words, and the gap goes.
    assert_eq!(
        value_of(&app, "Stay").as_deref(),
        Some("Dec 20, 2026 - Jan 3, 2027")
    );
}

/// The ranges of a default and a `confirm` picker, under a translator of
/// `value-range`.
#[component]
fn TranslatedRanges() -> impl IntoElement {
    nsh_ui::set_translator(|label| {
        (label == nsh_ui::labels::Label::ValueRange).then(|| "{start} to {end}".into())
    });
    view()
        .pt(px(40.0))
        .pl(px(40.0))
        .items_start()
        .gap(px(8.0))
        .child(
            date_picker()
                .range(true)
                .default_value(DateTime::from((d(2026, 12, 20), d(2027, 1, 3))))
                .accessibility_label("Stay"),
        )
        .child(
            date_picker()
                .range(true)
                .confirm(true)
                .default_value(DateTime::from((d(2026, 10, 5), d(2026, 10, 9))))
                .presets(vec![DateRangePreset::range(
                    "Holidays",
                    d(2026, 12, 24),
                    d(2026, 12, 26),
                )])
                .accessibility_label("Period"),
        )
}

#[test]
fn a_ranges_dash_is_translatable() {
    let mut app = start::<TranslatedRanges>(true);
    assert!(app.shows("Dec 20, 2026 to Jan 3, 2027"));
    assert!(app.shows("Oct 5, 2026 to Oct 9, 2026"));
    // With `confirm` the library makes the combobox: its value too.
    assert_eq!(
        value_of(&app, "Period").as_deref(),
        Some("Oct 5, 2026 to Oct 9, 2026")
    );
    // A preset's dates under its label.
    open(&mut app, "Period");
    assert!(app.shows("Dec 24, 2026 to Dec 26, 2026"));
}

#[test]
fn a_preset_sets_the_value_and_closes_it() {
    let mut app = start::<Pickers>(true);
    open(&mut app, "Stay");
    assert!(app.screen().matches("role:button[Launch]").unwrap());
    app.press("role:button[Holidays]").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches("role:button[Holidays]").unwrap());
    assert!(app.shows("Dec 24, 2026 – Dec 26, 2026"));
}

/// A picker with one preset on each side of the calendar, with and without
/// `confirm`.
#[component]
fn PlacedPresets() -> impl IntoElement {
    let sides = [
        Placement::Left,
        Placement::Right,
        Placement::Top,
        Placement::Bottom,
    ];
    view().items_start().children(
        [false, true]
            .into_iter()
            .flat_map(|confirm| sides.map(|side| (confirm, side)))
            .map(|(confirm, side)| {
                date_picker()
                    .confirm(confirm)
                    .default_value(DateTime::from(d(2026, 10, 14)))
                    .presets(vec![DateRangePreset::single("Launch", d(2026, 12, 1))])
                    .presets_placement(side)
                    .accessibility_label(format!("{side:?} {confirm}"))
                    .into_element()
            })
            .collect::<Vec<_>>(),
    )
}

#[test]
fn the_presets_go_on_the_side_presets_placement_names() {
    for confirm in [false, true] {
        for side in ["Left", "Right", "Top", "Bottom"] {
            let mut app = start::<PlacedPresets>(true);
            open(&mut app, &format!("{side} {confirm}"));
            let preset = bounds(&app, "text:Launch");
            let first = bounds(&app, &day("2026-10-01"));
            let last = bounds(&app, &day("2026-10-31"));
            let there = match side {
                "Left" => preset.right() < last.left().min(first.left()),
                "Right" => preset.left() > last.right().max(first.right()),
                "Top" => preset.bottom() < first.top(),
                _ => preset.top() > last.bottom(),
            };
            assert!(there, "{side}, confirm {confirm}: {preset:?}, {first:?}");
        }
    }
}

/// Rows of presets whose labels together are longer than the calendar is
/// wide: a range picker's eight and a date and time picker's three.
#[component]
fn ManyPresets() -> impl IntoElement {
    let range = [
        "Today",
        "Yesterday",
        "Last 7 days",
        "Last 30 days",
        "This month",
        "Last month",
        "This quarter",
        "This year",
    ];
    let time = ["Start of today", "Start of tomorrow", "Start of next week"];
    let sides = [Placement::Left, Placement::Top, Placement::Bottom];
    view().items_start().children(
        [false, true]
            .into_iter()
            .flat_map(|confirm| sides.map(|side| (confirm, side)))
            .flat_map(|(confirm, side)| {
                [
                    date_picker()
                        .confirm(confirm)
                        .range(true)
                        .default_value(DateTime::from((d(2026, 10, 5), d(2026, 10, 9))))
                        .presets(
                            range
                                .map(|name| DateRangePreset::single(name, d(2026, 10, 1)))
                                .to_vec(),
                        )
                        .presets_placement(side)
                        .accessibility_label(format!("Range {side:?} {confirm}"))
                        .into_element(),
                    date_picker()
                        .confirm(confirm)
                        .time_precision(Some(TimePrecision::Minute))
                        .default_value(DateTime::from(
                            d(2026, 10, 14).and_hms_opt(9, 30, 0).unwrap(),
                        ))
                        .presets(
                            time.map(|name| DateRangePreset::single(name, d(2026, 10, 1)))
                                .to_vec(),
                        )
                        .presets_placement(side)
                        .accessibility_label(format!("Time {side:?} {confirm}"))
                        .into_element(),
                ]
            })
            .collect::<Vec<_>>(),
    )
}

/// `C` on a Mac in a window tall enough for any popup to open whole: one
/// that the window cuts ends above what it draws.
fn start_tall<C: Component<Props = ()>>() -> Headless {
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(1200.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..nsh_engine::EngineConfig::new(nsh_testing::windowed_root::<C>())
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    let mut app = Headless::start(config).unwrap();
    app.first_render().unwrap();
    app
}

#[test]
fn a_row_of_presets_wraps_and_does_not_widen_the_calendar() {
    for confirm in [false, true] {
        for (kind, first) in [("Range", "Today"), ("Time", "Start of today")] {
            let measure = |side: &str| {
                let mut app = start_tall::<ManyPresets>();
                open(&mut app, &format!("{kind} {side} {confirm}"));
                let row = format!("view:{}", parent_of(&app, &format!("role:button[{first}]")));
                let lines: std::collections::BTreeSet<i32> = app
                    .screen()
                    .layout_nodes()
                    .iter()
                    .filter(|n| format!("view:{}", n.parent) == row)
                    .map(|n| n.bounds.top().0 as i32)
                    .collect();
                // The popup holds all it draws: every wrapped line, and what
                // is under the row.
                let nodes = app.screen().layout_nodes();
                let node = |id| nodes.iter().find(|n| n.id == id);
                let mut chain = vec![node(app.screen().id(&day("2026-10-14")).unwrap()).unwrap()];
                while let Some(parent) = node(chain.last().unwrap().parent)
                    && parent.id != chain.last().unwrap().id
                {
                    chain.push(parent);
                }
                // The last is the window, the one before it the popup.
                let popup = chain[chain.len() - 2];
                let in_popup = |mut id| loop {
                    if id == popup.id {
                        break true;
                    }
                    match node(id) {
                        Some(n) if n.parent != n.id => id = n.parent,
                        _ => break false,
                    }
                };
                let lowest = nodes
                    .iter()
                    .filter(|n| in_popup(n.parent))
                    .map(|n| n.bounds.bottom().0)
                    .fold(0.0, f32::max);
                (
                    size(&app, &day("2026-10-14")).0,
                    lines.len(),
                    (lowest, popup.bounds.bottom().0),
                )
            };
            let (width, ..) = measure("Left");
            for side in ["Top", "Bottom"] {
                let (under, lines, (lowest, popup)) = measure(side);
                assert_eq!(under, width, "{kind} {side}, confirm {confirm}: a day");
                assert!(lines > 1, "{kind} {side}, confirm {confirm}: {lines} line");
                assert!(
                    lowest <= popup,
                    "{kind} {side}, confirm {confirm}: drawn to {lowest}, the popup ends at {popup}"
                );
            }
        }
    }
}

/// A field wider than the calendar, its presets under it.
#[component]
fn WideField() -> impl IntoElement {
    view().items_start().child(
        date_picker()
            .default_value(DateTime::from(d(2026, 10, 14)))
            .presets(vec![DateRangePreset::single("Today", d(2026, 10, 14))])
            .presets_placement(Placement::Bottom)
            .accessibility_label("Wide")
            .w(px(400.0)),
    )
}

#[test]
fn a_row_of_presets_is_as_wide_as_a_wider_popup() {
    let mut app = start::<WideField>(true);
    open(&mut app, "Wide");
    let row = format!("view:{}", parent_of(&app, "role:button[Today]"));
    let content = format!("view:{}", parent_of(&app, &row));
    assert_eq!(size(&app, &row).0, size(&app, &content).0, "the row's edge");
    assert!(size(&app, &content).0 > 300.0, "not the field's width");
}

const LONG_PRESET: &str =
    "Every day from the start of the previous financial year until the end of today";

/// A preset whose label is longer than the calendar is wide, in a row.
#[component]
fn LongPreset() -> impl IntoElement {
    let sides = [Placement::Left, Placement::Top, Placement::Bottom];
    view().items_start().children(
        [false, true]
            .into_iter()
            .flat_map(|confirm| sides.map(|side| (confirm, side)))
            .map(|(confirm, side)| {
                date_picker()
                    .confirm(confirm)
                    .default_value(DateTime::from(d(2026, 10, 14)))
                    .presets(vec![DateRangePreset::single(LONG_PRESET, d(2026, 10, 1))])
                    .presets_placement(side)
                    .accessibility_label(format!("{side:?} {confirm}"))
                    .into_element()
            })
            .collect::<Vec<_>>(),
    )
}

#[test]
fn a_long_preset_in_a_row_is_cut_at_the_calendars_width() {
    let preset = format!("role:button[{LONG_PRESET}]");
    for confirm in [false, true] {
        let measure = |side: &str| {
            let (mut app, styles) = start_styled::<LongPreset>(true);
            open(&mut app, &format!("{side} {confirm}"));
            let width = size(&app, &day("2026-10-14")).0;
            (app, styles, width)
        };
        // Beside the calendar the column is as wide as the label, and a day
        // keeps the calendar's own width.
        let (.., width) = measure("Left");
        for side in ["Top", "Bottom"] {
            let (app, styles, under) = measure(side);
            assert_eq!(under, width, "{side}, confirm {confirm}: a day");
            let row = format!("view:{}", parent_of(&app, &preset));
            assert_within(&app, &preset, &row);
            let id = app.screen().id(&preset).unwrap();
            assert!(
                styles.lock().unwrap()[&id].overflow_hidden,
                "{side}, confirm {confirm}: not cut"
            );
        }
    }
}

#[test]
fn a_columns_edge_is_between_the_presets_and_the_calendar() {
    for rtl in [false, true] {
        for confirm in [false, true] {
            for side in ["Left", "Right"] {
                let mut app = if rtl {
                    start_rtl::<PlacedPresets>()
                } else {
                    start::<PlacedPresets>(true)
                };
                let styles = watch_styles(&mut app);
                open(&mut app, &format!("{side} {confirm}"));
                let column = parent_of(&app, "role:button[Launch]");
                // Unlike a `Sheet`'s sides, these two mirror.
                let before = (side == "Left") != rtl;
                let preset = bounds(&app, "text:Launch");
                let first = bounds(&app, &day("2026-10-01"));
                assert_eq!(
                    preset.left() < first.left(),
                    before,
                    "rtl {rtl}, {side}, confirm {confirm}: the column"
                );
                let widths = styles.lock().unwrap()[&column].borders.widths;
                let edges = if before { (0.0, 1.0) } else { (1.0, 0.0) };
                assert_eq!(
                    (widths.left.0, widths.right.0),
                    edges,
                    "rtl {rtl}, {side}, confirm {confirm}: the edge"
                );
            }
        }
    }
}

#[test]
fn the_sheet_keeps_the_presets_above_the_calendar() {
    let mut app = start::<PlacedPresets>(false);
    open(&mut app, "Bottom false");
    let preset = bounds(&app, "text:Launch");
    assert!(preset.bottom() < bounds(&app, &day("2026-10-01")).top());
}

#[test]
fn the_time_row_edits_the_time_and_the_field_shows_it() {
    let mut app = start::<Pickers>(true);
    assert!(app.shows("2026-11-26 09:30"));
    open(&mut app, "Meeting");
    assert!(app.shows("Time"));
    assert!(app.screen().matches("label:Time").unwrap());
    // On a desktop the popup stays open for the time.
    app.press(&day("2026-11-27")).unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(app.screen().matches(&day("2026-11-27")).unwrap());
    app.type_text("label:Time", "1").unwrap();
    app.type_text("label:Time", "4").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(app.shows("2026-11-27 14:30"), "{:?}", app.screen().texts());
}

/// The time row's label takes the popup's text color, in the dark
/// appearance too (by default a text is black).
#[test]
fn the_time_label_takes_the_popup_foreground() {
    let (mut app, _) = start_dark::<Pickers>();
    open(&mut app, "Meeting");
    let label = app.screen().span_style("text:Time").unwrap();
    assert_eq!(label.color, dark(POPOVER_FOREGROUND));
}

#[test]
fn screen_readers_get_a_combobox_with_the_value() {
    let mut app = start::<Pickers>(true);
    let state = app.screen().accessibility_state(&combobox("Due")).unwrap();
    assert_eq!(state.expanded, Some(false));
    assert!(state.has_popup);
    let node = app
        .screen()
        .accessibility(Some(&combobox("Due")))
        .unwrap()
        .unwrap();
    assert_eq!(node.value.as_deref(), Some("Oct 5, 2026"));
    open(&mut app, "Due");
    assert_eq!(
        app.screen()
            .accessibility_state(&combobox("Due"))
            .unwrap()
            .expanded,
        Some(true)
    );
    assert!(app.screen().matches("role:columnheader").unwrap());
}

/// Delete and Backspace on the closed field clear nothing: `nsh/base`
/// clears with them only a `cleanable` picker, which the library's is not
/// yet (NSH gaps 16).
#[test]
fn delete_and_backspace_do_not_clear_it() {
    let mut app = start::<Pickers>(true);
    // The first stop of Tab.
    app.press_key("tab").unwrap();
    app.press_key("delete").unwrap();
    app.press_key("backspace").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(app.shows("Oct 5, 2026"));
    assert!(app.shows("log:"), "nothing reported");
    assert!(!app.screen().matches("text:/change:/").unwrap());
}

#[test]
fn without_a_value_the_field_shows_the_placeholder_muted() {
    let app = start::<Pickers>(true);
    assert!(app.shows("Pick a date"));
    let color = app
        .screen()
        .span_style(&format!("{} >> text:Pick a date", combobox("Empty")))
        .unwrap()
        .color;
    assert_eq!(Some(color.0), light(INPUT_PLACEHOLDER_FOREGROUND));
}

/// Pickers of each size, open from the start (the medium one).
#[component]
fn Sizes() -> impl IntoElement {
    view()
        .items_start()
        .child(date_picker().size(Size::Xs).accessibility_label("xs"))
        .child(date_picker().size(Size::Sm).accessibility_label("sm"))
        .child(
            date_picker()
                .default_value(DateTime::from(d(2026, 10, 5)))
                .default_open(true)
                .accessibility_label("md"),
        )
        .child(date_picker().size(Size::Lg).accessibility_label("lg"))
}

#[test]
fn the_field_takes_inputs_heights_and_the_cells_the_calendars() {
    let mut desktop = start::<Sizes>(true);
    desktop.run_for(Duration::from_millis(300)).unwrap();
    for (name, h) in [("xs", 24.0), ("sm", 28.0), ("md", 32.0), ("lg", 36.0)] {
        assert_eq!(size(&desktop, &combobox(name)).1, h, "{name}");
    }
    assert_eq!(size(&desktop, &day("2026-10-14")), (32.0, 32.0));
    let mut touch = start::<Sizes>(false);
    touch.run_for(Duration::from_millis(600)).unwrap();
    for (name, h) in [("xs", 32.0), ("sm", 36.0), ("md", 40.0), ("lg", 48.0)] {
        assert_eq!(size(&touch, &combobox(name)).1, h, "{name}");
    }
    assert_eq!(size(&touch, &day("2026-10-14")).1, 44.0);
}

/// Watches the views' styles: the latest of each.
fn watch_styles(app: &mut Headless) -> Arc<Mutex<HashMap<NodeId, nsh_core::ViewStyle>>> {
    let styles = Arc::new(Mutex::new(HashMap::new()));
    let seen = styles.clone();
    app.observe(move |_, batch| {
        for item in &batch.items {
            if let MountItem::ViewStyle { id, style } = item {
                seen.lock().unwrap().insert(*id, (**style).clone());
            }
        }
    });
    styles
}

/// The popup (or sheet) of `selector`: the nearest ancestor with a fill
/// and an edge.
fn popup_of(app: &Headless, selector: &str) -> NodeId {
    let nodes = app.screen().layout_nodes();
    let mut at = app.screen().id(selector).unwrap();
    loop {
        let parent = nodes.iter().find(|n| n.id == at).unwrap().parent;
        let style = app.screen().view_style(&format!("view:{parent}")).unwrap();
        if style.is_some_and(|s| s.background_color == light(POPOVER)) {
            return parent;
        }
        at = parent;
    }
}

#[test]
fn the_popup_is_the_popover_surface_at_the_field() {
    let mut app = start::<Pickers>(true);
    let styles = watch_styles(&mut app);
    open(&mut app, "Due");
    let popup = popup_of(&app, &day("2026-10-14"));
    let style = styles.lock().unwrap().get(&popup).cloned().unwrap();
    assert_eq!(Some(style.background_color.0), light(POPOVER));
    let b = bounds(&app, &format!("view:{popup}"));
    let field = bounds(&app, &combobox("Due"));
    // Below the field, from its start, at least as wide.
    assert_eq!(b.origin.x, field.origin.x);
    assert_eq!((b.origin.y - field.origin.y - field.size.height).0, 4.0);
    assert!(b.size.width >= field.size.width);
    // The calendar inside `calendar-padding` (12) and the edge.
    let first = bounds(&app, "role:button[Go to the previous month]");
    assert_eq!((first.origin.x - b.origin.x).0, 13.0);
}

#[test]
fn the_open_field_keeps_the_focus_edge() {
    let mut app = start::<Pickers>(true);
    let styles = watch_styles(&mut app);
    open(&mut app, "Due");
    app.hover("id:away").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    let trigger = app.screen().id(&combobox("Due")).unwrap();
    let style = styles.lock().unwrap().get(&trigger).cloned().unwrap();
    assert_eq!(Some(style.borders.colors[0].0), light(INPUT_BORDER_FOCUS));
}

#[test]
fn touch_screens_get_a_sheet_with_one_month() {
    let mut app = start::<Sizes>(false);
    app.run_for(Duration::from_millis(600)).unwrap();
    let sheet = popup_of(&app, &day("2026-10-14"));
    assert_eq!(size(&app, &format!("view:{sheet}")).0, 800.0);
    // The days share the width.
    assert!(size(&app, &day("2026-10-14")).0 > 44.0);
}

/// A picker open in a scope whose tokens a button changes, its time row
/// editable.
#[component]
fn Live() -> impl IntoElement {
    let blue = signal(false);
    view()
        .items_start()
        .child(button().on_press(move |_: &_| blue.set(true)).child("Blue"))
        .child(
            theme_scope()
                .tokens(move || {
                    if blue.get() {
                        ScopeTokens::new()
                            .set("popover", "#dbeafe")
                            .set("calendar-selected", "#2563eb")
                            .set("date-picker-segment-focus", "#93c5fd")
                    } else {
                        ScopeTokens::new()
                    }
                })
                .child(
                    view().pt(px(40.0)).child(
                        date_picker()
                            .open(Some(true))
                            .time_precision(Some(TimePrecision::Minute))
                            .hour_cycle(Some(HourCycle::H23))
                            .default_value(DateTime::from(
                                d(2026, 10, 5).and_hms_opt(9, 30, 0).unwrap(),
                            ))
                            .accessibility_label("Live"),
                    ),
                ),
        )
}

/// The view of the segment of `selector` (its text).
fn segment(app: &Headless, selector: &str) -> NodeId {
    let nodes = app.screen().layout_nodes();
    let id = app.screen().id(selector).unwrap();
    nodes.iter().find(|n| n.id == id).unwrap().parent
}

/// The selected day's square: under the item, its third drawing.
fn selected_square(app: &Headless, iso: &str) -> NodeId {
    let nodes = app.screen().layout_nodes();
    let children = |of: NodeId| -> Vec<NodeId> {
        nodes
            .iter()
            .filter(|n| n.parent == of)
            .map(|n| n.id)
            .collect()
    };
    let mut at = app.screen().id(&day(iso)).unwrap();
    let mut content = children(at);
    while content.len() == 1 {
        at = content[0];
        content = children(at);
    }
    // The square's layers: today, hover, selected.
    children(content[2])[2]
}

#[test]
fn a_token_changed_while_open_reaches_the_popup_a_day_and_a_segment() {
    let mut app = start::<Live>(true);
    app.run_for(Duration::from_millis(300)).unwrap();
    let square = selected_square(&app, "2026-10-05");
    assert_eq!(
        common::fill(&app, &format!("view:{square}")),
        light(CALENDAR_SELECTED)
    );
    let popup = popup_of(&app, &day("2026-10-14"));
    app.press("text:Blue").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    // Still open, the new values in.
    assert!(app.screen().matches(&day("2026-10-14")).unwrap());
    assert_eq!(common::fill(&app, &format!("view:{popup}")), css("#dbeafe"));
    assert_eq!(
        common::fill(&app, &format!("view:{square}")),
        css("#2563eb")
    );
    app.press("text:09").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(
        common::fill(&app, &format!("view:{}", segment(&app, "text:09"))),
        css("#93c5fd")
    );
    assert_ne!(light(DATE_PICKER_SEGMENT_FOCUS), css("#93c5fd"));
}

#[test]
fn the_time_field_takes_the_focus_edge_and_ring_while_its_field_is_focused() {
    let mut app = start::<Live>(true);
    let styles = watch_styles(&mut app);
    app.run_for(Duration::from_millis(300)).unwrap();
    // The time field: the segments' parent.
    let nodes = app.screen().layout_nodes();
    let hours = segment(&app, "text:09");
    let field = nodes.iter().find(|n| n.id == hours).unwrap().parent;
    let minutes = format!("view:{field} >> text:30");
    app.press(&minutes).unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    let focused = styles.lock().unwrap().get(&field).cloned();
    let focused = focused.expect("the time field's style changed with the focus");
    assert_eq!(Some(focused.borders.colors[0].0), light(INPUT_BORDER_FOCUS));
    let rings = focused
        .effects
        .as_ref()
        .map(|e| e.box_shadows.len())
        .unwrap_or(0);
    // A ring over the field look's shadow (tier 1).
    assert!(rings > 1, "a ring: {focused:?}");
    // The edited segment is lit, the other one not.
    assert_eq!(
        common::fill(&app, &format!("view:{}", segment(&app, &minutes))),
        light(DATE_PICKER_SEGMENT_FOCUS)
    );
    assert_eq!(common::fill(&app, &format!("view:{hours}")), None);
    // Tab from the last segment leaves it: the rest edge again.
    app.press_key("tab").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    let rest = styles.lock().unwrap().get(&field).cloned().unwrap();
    assert_eq!(Some(rest.borders.colors[0].0), light(INPUT_BORDER));
}

/// A label naming a picker through its ref, an invalid picker and a
/// disabled one.
#[component]
fn Labelled() -> impl IntoElement {
    let due = component_ref::<DatePicker>();
    view()
        .child(label().html_for(due).child("Due date"))
        .child(
            date_picker()
                .component_ref(&due)
                .invalid(true)
                .accessibility_label("Due"),
        )
        .child(date_picker().disabled(true).accessibility_label("Locked"))
}

#[test]
fn a_labels_press_focuses_the_field_without_opening_it() {
    let mut app = start::<Labelled>(true);
    let screen = app.screen();
    assert!(
        screen
            .accessibility_state(&combobox("Due"))
            .unwrap()
            .invalid
    );
    assert!(!screen.enabled(&combobox("Locked")).unwrap());
    let trigger = screen.id(&combobox("Due")).unwrap();
    app.press("text:Due date").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(
        app.screen()
            .commands()
            .iter()
            .any(|(id, c)| *id == trigger && matches!(c, Command::Focus))
    );
    assert!(!app.screen().matches(&day("2026-10-14")).unwrap());
}

/// TSX apps' declarations: the value type, the props and the ref.
#[test]
fn tsx_gets_the_value_type_and_the_ref() {
    let registry = nsh_ui::registry();
    assert_eq!(registry.undocumented(), Vec::<String>::new());
    let ts = nsh_core::element::declarations(&registry, &[]);
    for wanted in [
        "export type DatePickerValue =",
        "export interface DatePickerRef {",
        "timePrecision?:",
        "presets?: (DateRangePreset)[];",
    ] {
        assert!(ts.contains(wanted), "{wanted} in:\n{ts}");
    }
}

/// A date picker beside a long label in a narrow horizontal field.
#[component]
fn Beside() -> impl IntoElement {
    view().p(px(20.0)).w(px(220.0)).child(
        field()
            .orientation(nsh_ui::FieldOrientation::Horizontal)
            .child(field_label().child(text("Due date of the quarterly report")))
            .child(date_picker().accessibility_label("Due")),
    )
}

#[test]
fn in_a_horizontal_field_it_shrinks_to_share_the_row() {
    let app = start::<Beside>(true);
    let picker = bounds(&app, &combobox("Due"));
    let label = bounds(&app, "text:Due date of the quarterly report");
    // Inside the 180-wide field, after the label and the gap.
    assert!(
        picker.origin.x + picker.size.width <= px(200.5),
        "{picker:?}"
    );
    assert!(
        label.origin.x + label.size.width + px(8.0) <= picker.origin.x + px(0.5),
        "{label:?} {picker:?}"
    );
}

/// Confirmed pickers (`confirm`): a controlled range with a preset, an
/// empty single date and a date and time, writing down what they report.
#[component]
fn Confirmed() -> impl IntoElement {
    let period = signal(DateTime::from((d(2026, 10, 5), d(2026, 10, 9))));
    let log = signal(Vec::<String>::new());
    let note = move |s: String| log.update(|l| l.push(s));
    view()
        .pt(px(40.0))
        .pl(px(40.0))
        .items_start()
        .gap(px(8.0))
        .child(
            date_picker()
                .range(true)
                .confirm(true)
                .first_day_of_week(Some(0))
                .value(move || period.get())
                .presets(vec![DateRangePreset::range(
                    "Holidays",
                    d(2026, 12, 24),
                    d(2026, 12, 26),
                )])
                .accessibility_label("Period")
                .on_change(move |picked: &PickedDate| {
                    let v = picked.value;
                    note(format!(
                        "change:{:?}..{:?}",
                        v.start().map(|v| v.date()),
                        v.end().map(|v| v.date())
                    ));
                    period.set(v);
                })
                .on_open_change(move |e: &DatePickerEvent| {
                    if let DatePickerEvent::OpenChange(open, reason) = e {
                        note(format!("open:{open}:{reason:?}"));
                    }
                })
                .on_cancel(move || note("cancel".into())),
        )
        .child(
            date_picker()
                .confirm(true)
                .first_day_of_week(Some(0))
                .accessibility_label("Due"),
        )
        .child(
            date_picker()
                .confirm(true)
                .time_precision(Some(TimePrecision::Minute))
                .hour_cycle(Some(HourCycle::H23))
                .date_format(Some("%Y-%m-%d".into()))
                .default_value(DateTime::from(
                    d(2026, 11, 26).and_hms_opt(9, 30, 0).unwrap(),
                ))
                .accessibility_label("Meeting"),
        )
        // In the corner, clear of the pickers' popups: a press on it is
        // outside them.
        .child(
            view()
                .test_id("away")
                .on_press(|| {})
                .absolute()
                .top(px(0.0))
                .right(px(0.0))
                .w(px(200.0))
                .h(px(40.0)),
        )
        .child(text(move || format!("log:{}", log.get().join(","))))
}

fn field_text(app: &Headless, name: &str) -> String {
    app.screen()
        .input_text(&format!("label:{name}"))
        .unwrap()
        .unwrap_or_default()
        .to_owned()
}

fn apply_enabled(app: &Headless) -> bool {
    app.screen().enabled("role:button[Apply]").unwrap()
}

#[test]
fn confirm_keeps_a_complete_range_pending_until_apply() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    assert_eq!(field_text(&app, "Start date"), "Oct 5, 2026");
    assert_eq!(field_text(&app, "End date"), "Oct 9, 2026");
    app.press(&day("2026-10-12")).unwrap();
    app.press(&day("2026-10-14")).unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    // Still open, nothing reported, the field unchanged.
    assert!(app.screen().matches(&day("2026-10-14")).unwrap());
    assert!(
        app.shows("log:open:true:TriggerPress"),
        "{:?}",
        app.screen().texts()
    );
    assert!(app.shows("Oct 5, 2026 – Oct 9, 2026"));
    assert_eq!(field_text(&app, "Start date"), "Oct 12, 2026");
    assert_eq!(field_text(&app, "End date"), "Oct 14, 2026");
    app.press("role:button[Apply]").unwrap();
    app.wait_for(
        "text:log:open:true:TriggerPress,change:Some(2026-10-12)..Some(2026-10-14),open:false:Select",
    )
    .unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches(&day("2026-10-14")).unwrap());
    assert!(app.shows("Oct 12, 2026 – Oct 14, 2026"));
}

#[test]
fn confirm_presets_show_their_dates_fill_the_calendar_and_cancel_drops_them() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    // The dates under the label, in the field's format.
    assert!(app.shows("Dec 24, 2026 – Dec 26, 2026"));
    let preset = app
        .screen()
        .accessibility(Some("role:button[Holidays]"))
        .unwrap()
        .unwrap();
    assert!(!preset.selected);
    app.press("role:button[Holidays]").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    // Open, the fields and the calendar on it, the preset lit.
    assert_eq!(field_text(&app, "Start date"), "Dec 24, 2026");
    assert_eq!(field_text(&app, "End date"), "Dec 26, 2026");
    assert!(app.screen().matches(&day("2026-12-24")).unwrap());
    let preset = app
        .screen()
        .accessibility(Some("role:button[Holidays]"))
        .unwrap()
        .unwrap();
    assert!(preset.selected);
    app.press("role:button[Cancel]").unwrap();
    app.wait_for("text:log:open:true:TriggerPress,cancel,open:false:Cancel")
        .unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.shows("Oct 5, 2026 – Oct 9, 2026"));
    // Opening again starts from the committed value.
    open(&mut app, "Period");
    assert_eq!(field_text(&app, "Start date"), "Oct 5, 2026");
}

#[test]
fn confirm_escape_drops_the_pending_value() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    app.press("role:button[Holidays]").unwrap();
    app.press_key("escape").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches("role:button[Apply]").unwrap());
    assert!(app.shows("Oct 5, 2026 – Oct 9, 2026"));
    assert!(!app.screen().matches("text:/change:/").unwrap());
}

#[test]
fn confirm_typed_fields_set_the_ends_and_return_applies() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    // An ISO date reads; a start after the end drops the end once the
    // field is left.
    app.type_text("label:Start date", "2026-10-20").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "2026-10-20");
    app.press_key("tab").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "End date"), "");
    assert!(!apply_enabled(&app));
    // The field's format reads, in any case.
    app.type_text("label:End date", "oct 25, 2026").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(apply_enabled(&app));
    app.submit("label:End date").unwrap();
    app.wait_for("text:/change:Some\\(2026-10-20\\)..Some\\(2026-10-25\\)/")
        .unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.shows("Oct 20, 2026 – Oct 25, 2026"));
}

/// A field half typed, or one whose text does not read, dims Apply while
/// it is still focused: a press on Apply then commits nothing, not the
/// last date that read.
#[test]
fn confirm_apply_waits_for_every_field_to_read() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    assert!(apply_enabled(&app));
    app.type_text("label:End date", "Oct 1").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(!apply_enabled(&app), "a date half typed");
    let _ = app.press("role:button[Apply]");
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(!app.screen().matches("text:/change:/").unwrap());
    assert!(app.screen().matches("role:button[Apply]").unwrap());
    // A date that reads, then an end before the start, which reads but is
    // not the pending end: dimmed before the field is left (and shows
    // invalid only then).
    app.press_key("tab").unwrap();
    app.type_text("label:End date", "Oct 12, 2026").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(apply_enabled(&app));
    app.press_key("tab").unwrap();
    app.type_text("label:End date", "Oct 1, 2026").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "End date"), "Oct 1, 2026");
    assert!(
        !app.screen()
            .accessibility_state("label:End date")
            .unwrap()
            .invalid
    );
    assert!(!apply_enabled(&app), "an end before the start");
    app.press_key("tab").unwrap();
    app.type_text("label:End date", "Oct 12, 2026").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(apply_enabled(&app));
    app.press("role:button[Apply]").unwrap();
    app.wait_for("text:/change:Some\\(2026-10-05\\)..Some\\(2026-10-12\\)/")
        .unwrap();
}

#[test]
fn confirm_refused_text_is_kept_and_shown_invalid_on_leaving() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    app.type_text("label:End date", "someday").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    // Not while typing.
    let state = app.screen().accessibility_state("label:End date").unwrap();
    assert!(!state.invalid);
    app.press_key("tab").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    let state = app.screen().accessibility_state("label:End date").unwrap();
    assert!(state.invalid);
    assert_eq!(field_text(&app, "End date"), "someday");
    assert!(!apply_enabled(&app));
    // An end before the start is refused too.
    app.type_text("label:End date", "Oct 1, 2026").unwrap();
    app.submit("label:End date").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(
        app.screen()
            .accessibility_state("label:End date")
            .unwrap()
            .invalid
    );
    // A date that reads clears it, and leaving writes it in the format.
    app.type_text("label:End date", "2026-10-07").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(
        !app.screen()
            .accessibility_state("label:End date")
            .unwrap()
            .invalid
    );
    app.press_key("tab").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "End date"), "Oct 7, 2026");
    assert!(apply_enabled(&app));
}

#[test]
fn confirm_a_single_date_and_time_waits_for_apply() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Due");
    assert_eq!(field_text(&app, "Date"), "");
    assert!(!apply_enabled(&app));
    // "Due" has no value, so it opens on today's month.
    let due =
        nsh_ui::chrono::Datelike::with_day(&nsh_ui::chrono::Local::now().date_naive(), 27).unwrap();
    app.press(&day(&due.format("%Y-%m-%d").to_string()))
        .unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    let shown = due.format("%b %-d, %Y").to_string();
    assert_eq!(field_text(&app, "Date"), shown);
    assert!(apply_enabled(&app));
    app.press("role:button[Apply]").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.shows(&shown));

    open(&mut app, "Meeting");
    assert!(app.screen().matches("label:Time").unwrap());
    app.press(&day("2026-11-27")).unwrap();
    app.type_text("label:Time", "1").unwrap();
    app.type_text("label:Time", "4").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    // Pending: the field still shows the committed value.
    assert!(app.shows("2026-11-26 09:30"));
    app.press("role:button[Apply]").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.shows("2026-11-27 14:30"), "{:?}", app.screen().texts());
}

#[test]
fn confirm_keeps_the_fields_combobox_and_its_keys() {
    let mut app = start::<Confirmed>(true);
    let node = app
        .screen()
        .accessibility(Some(&combobox("Period")))
        .unwrap()
        .unwrap();
    assert_eq!(node.value.as_deref(), Some("Oct 5, 2026 – Oct 9, 2026"));
    assert_eq!(node.expanded, Some(false));
    // Return on the focused field opens it, the focus going to the first
    // typed field.
    app.press_key("tab").unwrap();
    app.press_key("enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert_eq!(
        app.screen()
            .accessibility_state(&combobox("Period"))
            .unwrap()
            .expanded,
        Some(true)
    );
    assert!(app.screen().matches("role:button[Apply]").unwrap());
    // Below the field, from its start, at least as wide.
    let popup = popup_of(&app, "role:button[Apply]");
    let b = bounds(&app, &format!("view:{popup}"));
    let field = bounds(&app, &combobox("Period"));
    assert_eq!(b.origin.x, field.origin.x);
    assert_eq!((b.origin.y - field.origin.y - field.size.height).0, 4.0);
    assert!(b.size.width >= field.size.width);
    // A press outside drops the pending value and closes it.
    app.press("role:button[Holidays]").unwrap();
    app.press("id:away").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert_eq!(
        app.screen()
            .accessibility_state(&combobox("Period"))
            .unwrap()
            .expanded,
        Some(false)
    );
    assert!(
        app.screen()
            .matches("text:/open:false:PressOutside/")
            .unwrap()
    );
    assert!(app.shows("Oct 5, 2026 – Oct 9, 2026"));
}

/// With `confirm`, Escape gives the focus back to the field, where Return
/// opens it again; Delete and Backspace clear nothing there either, as
/// on the default path (NSH gaps 16).
#[test]
fn confirm_escape_gives_the_focus_back_and_delete_does_not_clear() {
    let mut app = start::<Confirmed>(true);
    app.press_key("tab").unwrap();
    app.press_key("enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    app.press_key("escape").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches("role:button[Apply]").unwrap());
    app.press_key("delete").unwrap();
    app.press_key("backspace").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(app.shows("Oct 5, 2026 – Oct 9, 2026"));
    assert!(!app.screen().matches("text:/change:/").unwrap());
    // The focus is back on the field: Return opens it again.
    app.press_key("enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(app.screen().matches("role:button[Apply]").unwrap());
}

#[test]
fn confirm_on_touch_screens_is_a_sheet_with_the_footer() {
    let mut app = start::<Confirmed>(false);
    open(&mut app, "Period");
    app.run_for(Duration::from_millis(400)).unwrap();
    // No typed fields; the pending value above Cancel and Apply.
    assert!(!app.screen().matches("label:Start date").unwrap());
    assert!(app.screen().matches("role:button[Apply]").unwrap());
    assert!(app.screen().matches("role:button[Holidays]").unwrap());
    // The presets show their labels only; the footer what is pending.
    assert!(!app.shows("Dec 24, 2026 – Dec 26, 2026"));
    app.press("role:button[Holidays]").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(app.shows("Dec 24, 2026 – Dec 26, 2026"));
    let sheet = popup_of(&app, &day("2026-12-24"));
    assert_eq!(size(&app, &format!("view:{sheet}")).0, 800.0);
    app.press("role:button[Apply]").unwrap();
    app.wait_for("text:/change:Some\\(2026-12-24\\)..Some\\(2026-12-26\\)/")
        .unwrap();
}

#[test]
fn tsx_gets_confirm_and_its_parts() {
    let registry = nsh_ui::registry();
    let ts = nsh_core::element::declarations(&registry, &[]);
    for wanted in [
        "confirm?:",
        "presetDescriptionClass?:",
        "fieldsClass?:",
        "footerStyle?:",
    ] {
        assert!(ts.contains(wanted), "{wanted}");
    }
}

/// Beside the calendar the presets' column is a menu's list: its rows take
/// a menu row's corners and, under the pointer or pending (`confirm`), its
/// highlight, `menu-item-focus` (in the dark appearance, where a ghost
/// button's differs).
#[test]
fn the_presets_rows_take_a_menu_rows_corners_and_highlight() {
    let (mut app, styles) = start_styled::<Pickers>(true);
    open(&mut app, "Stay");
    for preset in ["Launch", "Holidays"] {
        let row = format!("role:button[{preset}]");
        assert_eq!(
            radius(&app, &styles, &row),
            length(MENU_ITEM_RADIUS),
            "{preset}"
        );
    }
    let lit = Some(dark(MENU_ITEM_FOCUS).0);
    let (mut app, _) = start_dark::<Pickers>();
    open(&mut app, "Stay");
    assert_eq!(common::fill(&app, "role:button[Launch]"), None);
    app.hover("role:button[Launch]").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert_eq!(common::fill(&app, "role:button[Launch]"), lit, "hovered");
    let (mut app, _) = start_dark::<Confirmed>();
    open(&mut app, "Period");
    app.press("role:button[Holidays]").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    app.hover(&day("2026-12-10")).unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    let preset = app
        .screen()
        .accessibility(Some("role:button[Holidays]"))
        .unwrap()
        .unwrap();
    assert!(preset.selected);
    assert_eq!(common::fill(&app, "role:button[Holidays]"), lit, "selected");
}

/// Without `confirm` the presets are `nsh/base`'s one stop of Tab (before
/// the calendar); the keyboard's preset shows the ring, as a
/// confirmed picker's does, and Down moves it to the next.
#[test]
fn the_keyboards_preset_shows_the_ring() {
    let (mut app, styles) = start_styled::<Pickers>(true);
    open(&mut app, "Stay");
    let launch = app.screen().id("role:button[Launch]").unwrap();
    let mut tabs = 0;
    while common::focus_ring(&styles, launch).is_none() {
        tabs += 1;
        assert!(tabs <= 8, "Tab never reached the presets");
        app.press_key("Tab").unwrap();
        app.run_for(Duration::from_millis(100)).unwrap();
    }
    app.press_key("ArrowDown").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(common::focus_ring(&styles, launch).is_none());
    let holidays = app.screen().id("role:button[Holidays]").unwrap();
    assert!(common::focus_ring(&styles, holidays).is_some());
}

/// In the sheet the keyboard's preset turns its outline's edge `ring`: one
/// edge, not a second line inside it. (Tab on a phone moves between fields
/// only, so the focus is given as the platform reports it: an iPad's
/// keyboard reaches the presets.)
#[test]
fn the_keyboards_preset_in_the_sheet_shows_its_edge_in_ring() {
    let (mut app, styles) = start_styled::<Pickers>(false);
    open(&mut app, "Stay");
    let launch = app.screen().id("role:button[Launch]").unwrap();
    let edge = |app: &Headless| {
        let s = common::style(app, &styles, "role:button[Launch]");
        (s.borders.widths.top.0, Some(s.borders.colors[0].0))
    };
    let lines_inside = |styles: &common::Styles| {
        let styles = styles.lock().unwrap();
        styles
            .get(&launch)
            .and_then(|s| s.effects.as_ref())
            .is_some_and(|e| e.box_shadows.iter().any(|b| b.inset))
    };
    assert_eq!(edge(&app), (1.0, light(BUTTON_OUTLINE_BORDER)));
    // The keyboard's: the tap that opened the sheet left the pointer's.
    let control = app.engine().control();
    control.set_input_modality(InputModality::Keyboard);
    control.set_states(launch, state::FOCUSED | state::FOCUS_VISIBLE);
    app.run_for(Duration::from_millis(300)).unwrap();
    assert_eq!(edge(&app), (1.0, light(RING)));
    assert!(!lines_inside(&styles), "the edge alone, no line inside it");
}

/// Two of them: one as it is, one with `ring-inset` in its `triggerClass`
/// (which draws the trigger's focus ring inside its edge).
#[component]
fn FocusRings() -> impl IntoElement {
    view()
        .flex_col()
        .gap(px(8.0))
        .child(date_picker().accessibility_label("Outside"))
        .child(
            date_picker()
                .accessibility_label("Inside")
                .trigger_class(Some("ring-inset".into())),
        )
}

#[test]
fn a_ring_inset_class_draws_the_triggers_ring_within_its_edge() {
    let (mut app, styles) = common::start_styled::<FocusRings>(true);
    common::assert_rings_outside_then_inside(&mut app, &styles, |app, name| {
        app.screen().id(&combobox(name)).unwrap()
    });
}

/// A confirmed range with three presets.
#[component]
fn PresetKeysPicker() -> impl IntoElement {
    view().pt(px(40.0)).pl(px(40.0)).items_start().child(
        date_picker()
            .range(true)
            .confirm(true)
            .first_day_of_week(Some(0))
            .default_value(DateTime::from((d(2026, 10, 5), d(2026, 10, 9))))
            .presets(vec![
                DateRangePreset::range("First week", d(2026, 11, 1), d(2026, 11, 7)),
                DateRangePreset::range("Second week", d(2026, 11, 8), d(2026, 11, 14)),
                DateRangePreset::range("Third week", d(2026, 11, 15), d(2026, 11, 21)),
            ])
            .accessibility_label("Period"),
    )
}

/// The presets are one stop of Tab (Shift+Tab from Start reaches them,
/// Tab leaves them at once); the arrows, Home and End move among them and
/// Return presses the one with the focus, filling the pending value.
#[test]
fn confirm_presets_are_one_stop_with_arrow_keys() {
    let (mut app, styles) = start_styled::<PresetKeysPicker>(true);
    open(&mut app, "Period");
    app.press_key("shift+tab").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    // The keyboard's preset shows the ring.
    let first = app.screen().id("role:button[First week]").unwrap();
    assert!(common::focus_ring(&styles, first).is_some());
    app.press_key("ArrowDown").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(common::focus_ring(&styles, first).is_none());
    let second = app.screen().id("role:button[Second week]").unwrap();
    assert!(common::focus_ring(&styles, second).is_some());
    app.press_key("ArrowDown").unwrap();
    app.press_key("Return").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "Nov 15, 2026");
    assert!(
        app.screen()
            .accessibility_state("role:button[Third week]")
            .unwrap()
            .selected
    );
    // Home, Up at the first stays, End.
    app.press_key("Home").unwrap();
    app.press_key("ArrowUp").unwrap();
    app.press_key("Return").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "Nov 1, 2026");
    app.press_key("End").unwrap();
    app.press_key("ArrowUp").unwrap();
    app.press_key("Space").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "Nov 8, 2026");
    // Tab leaves the presets at once: on to Start, whose text the keys
    // replace (it selects its text as it takes the focus).
    app.press_key("Tab").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    app.press_key("x").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "x");
    // Back from Start, the lit preset is the stop.
    app.press_key("shift+tab").unwrap();
    app.press_key("Return").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "Nov 8, 2026");
}

/// Typing a start after the end only waits (the field does not agree,
/// Apply dims): the end stays while the user types on, and typing back to
/// a start before it keeps the range. Leaving the field takes the start
/// and drops the end.
#[test]
fn confirm_typing_a_start_after_the_end_keeps_the_end_until_left() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    let retype = |app: &mut Headless, text: &str| {
        app.clear("label:Start date").unwrap();
        app.type_text("label:Start date", text).unwrap();
        app.run_for(Duration::from_millis(100)).unwrap();
    };
    retype(&mut app, "Oct 20, 2026");
    assert_eq!(field_text(&app, "End date"), "Oct 9, 2026");
    assert!(!apply_enabled(&app));
    // Back to a start before the end: the range as it was, with it.
    retype(&mut app, "Oct 6, 2026");
    assert_eq!(field_text(&app, "End date"), "Oct 9, 2026");
    assert!(apply_enabled(&app));
    retype(&mut app, "Oct 20, 2026");
    app.press_key("tab").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "Start date"), "Oct 20, 2026");
    assert_eq!(field_text(&app, "End date"), "");
    assert!(!apply_enabled(&app));
}

/// Return in Start with no end yet moves on to End (Apply would wait);
/// with an end it applies.
#[test]
fn confirm_return_in_start_without_an_end_moves_to_end() {
    let mut app = start::<Confirmed>(true);
    open(&mut app, "Period");
    app.type_text("label:Start date", "Oct 20, 2026").unwrap();
    app.submit("label:Start date").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "End date"), "");
    assert!(
        app.screen().matches("role:button[Apply]").unwrap(),
        "still open"
    );
    // The keys type into End now.
    app.press_key("x").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(field_text(&app, "End date"), "x");
    assert_eq!(field_text(&app, "Start date"), "Oct 20, 2026");
}

/// The typed field's example is today where the app runs, not in UTC: at
/// an hour where the two are different days.
#[test]
fn confirm_the_example_date_is_the_local_today() {
    use nsh_ui::chrono::{Local, TimeZone, Utc};
    let now = Utc::now();
    let east = Local
        .offset_from_utc_datetime(&now.naive_utc())
        .local_minus_utc() as i64;
    let midnight = now.date_naive().and_hms_opt(0, 0, 0).unwrap().and_utc();
    // Half the offset from the UTC day's end (east) or start (west): the
    // local day is the next one, or the one before.
    let at = if east >= 0 {
        midnight + chrono_secs(86_400 - east / 2 - 1)
    } else {
        midnight + chrono_secs(-east / 2)
    };
    let mut app = start::<Confirmed>(true);
    app.set_system_time(std::time::SystemTime::from(at))
        .unwrap();
    open(&mut app, "Due");
    let local = Local.from_utc_datetime(&at.naive_utc()).date_naive();
    let shown = local.format("%b %-d, %Y").to_string();
    assert!(
        app.screen()
            .matches(&format!("label:Date >> text:{shown}"))
            .unwrap()
            || app.screen().matches(&format!("text:{shown}")).unwrap(),
        "{shown} (UTC {})",
        at.date_naive()
    );
    if east != 0 {
        let utc = at.date_naive().format("%b %-d, %Y").to_string();
        assert_ne!(utc, shown);
        assert!(!app.screen().matches(&format!("text:{utc}")).unwrap());
    }
}

fn chrono_secs(s: i64) -> nsh_ui::chrono::TimeDelta {
    nsh_ui::chrono::TimeDelta::try_seconds(s).unwrap()
}

/// February 2026 from Sunday: four weeks; the months after it five and,
/// in August, six. The default path and `confirm`.
#[component]
fn Weeks() -> impl IntoElement {
    view()
        .pt(px(40.0))
        .pl(px(40.0))
        .items_start()
        .gap(px(8.0))
        .child(
            date_picker()
                .first_day_of_week(Some(0))
                .default_value(DateTime::from(d(2026, 2, 10)))
                .accessibility_label("Plain"),
        )
        .child(
            date_picker()
                .confirm(true)
                .first_day_of_week(Some(0))
                .default_value(DateTime::from(d(2026, 2, 10)))
                .accessibility_label("Confirmed"),
        )
}

/// The popup keeps its height as the months turn, four weeks or six: the
/// edge away from the field would move under the pointer otherwise (a
/// popup above its field, a sheet).
#[test]
fn the_popup_keeps_six_weeks_height_as_the_months_turn() {
    for name in ["Plain", "Confirmed"] {
        let mut app = start::<Weeks>(true);
        open(&mut app, name);
        let popup = format!("view:{}", popup_of(&app, &day("2026-02-10")));
        let mut heights = Vec::new();
        // February (4 weeks), March to July (5), August (6).
        for _ in 0..7 {
            heights.push(bounds(&app, &popup).size.height.0);
            app.press("role:button[Go to the next month]").unwrap();
            app.run_for(Duration::from_millis(100)).unwrap();
        }
        assert!(app.screen().matches(&day("2026-08-31")).unwrap());
        assert!(
            heights.iter().all(|h| *h == heights[0]),
            "{name}: {heights:?}"
        );
    }
}

/// A date and time picker writing down what it reports, and a date one.
#[component]
fn Timed() -> impl IntoElement {
    let log = signal(Vec::<String>::new());
    let note = move |s: String| log.update(|l| l.push(s));
    view()
        .pt(px(40.0))
        .pl(px(40.0))
        .items_start()
        .gap(px(8.0))
        .child(
            date_picker()
                .first_day_of_week(Some(0))
                .time_precision(Some(TimePrecision::Minute))
                .hour_cycle(Some(HourCycle::H23))
                .default_value(DateTime::from(
                    d(2026, 11, 26).and_hms_opt(9, 30, 0).unwrap(),
                ))
                .accessibility_label("Meeting")
                .on_change(move |picked: &PickedDate| {
                    note(format!(
                        "change:{:?}",
                        picked.value.start().map(|v| v.date())
                    ));
                })
                .on_open_change(move |e: &DatePickerEvent| {
                    if let DatePickerEvent::OpenChange(open, reason) = e {
                        note(format!("open:{open}:{reason:?}"));
                    }
                })
                .on_cancel(move || note("cancel".into())),
        )
        .child(
            date_picker()
                .default_value(DateTime::from(d(2026, 11, 26)))
                .accessibility_label("Day"),
        )
        .child(text(move || format!("log:{}", log.get().join(","))))
}

/// With a time on desktops, a pick keeps the popup open for the time and
/// Done under it closes it as a choice: `select`, no cancel. A date alone
/// closes on a pick and has no Done.
#[test]
fn with_a_time_done_closes_the_popup_as_a_choice() {
    let mut app = start::<Timed>(true);
    open(&mut app, "Meeting");
    assert!(app.screen().matches("role:button[Done]").unwrap());
    app.press(&day("2026-11-27")).unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(app.shows("log:open:true:TriggerPress,change:Some(2026-11-27)"));
    assert!(
        app.screen().matches("role:button[Done]").unwrap(),
        "still open"
    );
    app.press("role:button[Done]").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches("role:button[Done]").unwrap());
    assert!(app.shows("log:open:true:TriggerPress,change:Some(2026-11-27),open:false:Select"));

    open(&mut app, "Day");
    assert!(app.screen().matches(&day("2026-11-27")).unwrap());
    assert!(!app.screen().matches("role:button[Done]").unwrap());
}

/// On touch screens a tap on a day closes the sheet: no Done.
#[test]
fn with_a_time_the_sheet_has_no_done() {
    let mut app = start::<Timed>(false);
    open(&mut app, "Meeting");
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(app.screen().matches(&day("2026-11-27")).unwrap());
    assert!(!app.screen().matches("role:button[Done]").unwrap());
}

/// A date picker in an open dialog (`confirm` with `confirm`), writing
/// down the dialog's cancels and the changes.
fn picker_in_dialog(confirm: bool) -> impl IntoElement {
    let log = signal(Vec::<String>::new());
    view()
        .child(
            dialog()
                .default_open(true)
                .on_cancel(move || log.update(|l| l.push("dialog-cancel".into())))
                .child(
                    dialog_content()
                        .child(dialog_title().child("Pick a day"))
                        .child(
                            date_picker()
                                .confirm(confirm)
                                .first_day_of_week(Some(0))
                                .default_value(DateTime::from(d(2026, 10, 5)))
                                .accessibility_label("Due")
                                .on_change(move |picked: &PickedDate| {
                                    let entry = format!(
                                        "change:{:?}",
                                        picked.value.start().map(|v| v.date())
                                    );
                                    log.update(|l| l.push(entry));
                                }),
                        ),
                ),
        )
        .child(text(move || format!("log:{}", log.get().join(","))))
}

#[component]
fn InDialog() -> impl IntoElement {
    picker_in_dialog(false)
}

#[component]
fn ConfirmInDialog() -> impl IntoElement {
    picker_in_dialog(true)
}

/// In a dialog, the popup is presented over it; Escape closes the popup
/// only, the focus back on the field (Return opens it again); a day picks
/// and the dialog stays; the next Escape closes the dialog.
#[test]
fn in_a_dialog_the_popup_is_on_top_and_escape_closes_it_first() {
    let mut app = start::<InDialog>(true);
    app.run_for(Duration::from_millis(400)).unwrap();
    // The dialog gave its first control, the field, the focus.
    app.press_key("Enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(app.screen().matches(&day("2026-10-12")).unwrap());
    assert!(
        drawn_over(&app, &day("2026-10-12"), "text:Pick a day"),
        "the popup is presented over the dialog"
    );

    app.press_key("Escape").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches(&day("2026-10-12")).unwrap());
    assert!(app.shows("Pick a day"), "the dialog stays");
    assert!(!app.shows("dialog-cancel"));

    // The focus is back on the field: Return opens the popup again.
    app.press_key("Enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    app.press(&day("2026-10-12")).unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches(&day("2026-10-12")).unwrap());
    assert!(app.shows("log:change:Some(2026-10-12)"));
    assert!(app.shows("Pick a day"));

    app.press_key("Escape").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(
        !app.shows("Pick a day"),
        "the next Escape closes the dialog"
    );
    assert!(app.shows("log:change:Some(2026-10-12),dialog-cancel"));
}

/// With `confirm` the same: the popover over the dialog, Escape closing it
/// first and the focus back on the field; Apply commits and the dialog
/// stays; the next Escape closes the dialog.
#[test]
fn confirm_in_a_dialog_the_popup_is_on_top_and_escape_closes_it_first() {
    let mut app = start::<ConfirmInDialog>(true);
    app.run_for(Duration::from_millis(400)).unwrap();
    app.press_key("Enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(app.screen().matches("role:button[Apply]").unwrap());
    assert!(
        drawn_over(&app, "role:button[Apply]", "text:Pick a day"),
        "the popup is presented over the dialog"
    );

    app.press_key("Escape").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches("role:button[Apply]").unwrap());
    assert!(app.shows("Pick a day"), "the dialog stays");
    assert!(!app.shows("dialog-cancel"));

    // The focus is back on the field: Return opens the popup again.
    app.press_key("Enter").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    app.press(&day("2026-10-12")).unwrap();
    app.press("role:button[Apply]").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(!app.screen().matches("role:button[Apply]").unwrap());
    assert!(app.shows("log:change:Some(2026-10-12)"));
    assert!(app.shows("Pick a day"));

    app.press_key("Escape").unwrap();
    app.run_for(Duration::from_millis(400)).unwrap();
    assert!(
        !app.shows("Pick a day"),
        "the next Escape closes the dialog"
    );
    assert!(app.shows("log:change:Some(2026-10-12),dialog-cancel"));
}

/// Pickers left to `date-picker-icon-side`: the default's and 1's.
#[component]
fn IconSides() -> impl IntoElement {
    let picker = |label: &'static str| {
        date_picker()
            .default_value(DateTime::from(d(2026, 10, 5)))
            .accessibility_label(label)
    };
    view().w(px(300.0)).child(picker("Start")).child(
        theme_scope()
            .tokens(ScopeTokens::new().set("date-picker-icon-side", "1"))
            .child(picker("End"))
            .child(picker("Classed").icon_class("flex")),
    )
}

/// The laid-out views directly in `selector`, left to right: their x and
/// width.
fn row_parts(app: &Headless, selector: &str) -> Vec<(f32, f32)> {
    let screen = app.screen();
    let id = screen.id(selector).unwrap();
    let mut row: Vec<_> = screen
        .layout_nodes()
        .iter()
        .filter(|n| n.parent == id && n.bounds.size.width.0 > 0.0)
        .map(|n| (n.bounds.origin.x.0, n.bounds.size.width.0))
        .collect();
    row.sort_by(|a, b| a.0.total_cmp(&b.0));
    row
}

#[test]
fn the_calendar_icon_takes_the_side_date_picker_icon_side_says() {
    let app = common::start::<IconSides>(true);
    let start = row_parts(&app, &combobox("Start"));
    let end = row_parts(&app, &combobox("End"));
    assert_eq!(start.len(), 2);
    assert_eq!(end.len(), 2);
    // The app's `iconClass` (`flex` here) does not show the other side's.
    assert_eq!(row_parts(&app, &combobox("Classed")).len(), 2);
    // The icon, 16 wide, before the value; after it with 1.
    assert_eq!(start[0].1, 16.0);
    assert!(start[1].1 > 16.0);
    assert_eq!(end[1].1, 16.0);
    assert!(end[0].1 > 16.0);
}

/// A picker in a scope whose tokens two views change when pressed: one a
/// token the icon does not follow, the other `date-picker-icon-side`.
#[component]
fn LiveSide() -> impl IntoElement {
    let tinted = signal(false);
    let end = signal(false);
    view()
        .w(px(300.0))
        .child(
            theme_scope()
                .tokens(move || {
                    let mut t = ScopeTokens::new();
                    if tinted.get() {
                        t = t.set("primary", "#2563eb");
                    }
                    if end.get() {
                        t = t.set("date-picker-icon-side", "1");
                    }
                    t
                })
                .child(
                    date_picker()
                        .default_value(DateTime::from(d(2026, 10, 5)))
                        .accessibility_label("Live"),
                ),
        )
        .child(
            view()
                .test_id("tint")
                .on_press(move || tinted.set(true))
                .w(px(20.0))
                .h(px(20.0)),
        )
        .child(
            view()
                .test_id("flip")
                .on_press(move || end.set(true))
                .w(px(20.0))
                .h(px(20.0)),
        )
        .child(text(move || format!("tinted:{}", tinted.get())))
}

/// A theme change that leaves the side alone makes no view again; one that
/// flips it makes the end's icon.
#[test]
fn the_calendar_icon_is_made_again_only_when_its_side_flips() {
    let mut app = common::start::<LiveSide>(true);
    let made = Arc::new(Mutex::new(0usize));
    let count = made.clone();
    app.observe(move |_, batch| {
        *count.lock().unwrap() += batch
            .items
            .iter()
            .filter(|i| matches!(i, MountItem::Create { .. }))
            .count();
    });
    let field = combobox("Live");
    assert_eq!(row_parts(&app, &field)[0].1, 16.0, "the icon first");
    app.press("id:tint").unwrap();
    app.wait_for("text:tinted:true").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert_eq!(*made.lock().unwrap(), 0, "kept");
    app.press("id:flip").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(*made.lock().unwrap() > 0, "the end's made");
    assert_eq!(row_parts(&app, &field)[1].1, 16.0, "the icon last");
}

/// A picker open from the start under `tokens`, named "Due", with
/// `title` as its `sheetTitle`, writing down its cancels and open
/// changes; `confirm` for the composed path.
fn picker_with(
    tokens: ScopeTokens,
    title: Option<&'static str>,
    confirm: bool,
) -> impl IntoElement {
    let log = signal(Vec::<String>::new());
    view()
        .child(
            theme_scope().tokens(tokens).child(
                date_picker()
                    .confirm(confirm)
                    .default_value(DateTime::from(d(2026, 10, 5)))
                    .default_open(true)
                    .accessibility_label("Due")
                    .sheet_title(title.map(SharedString::from))
                    .on_cancel(move || log.update(|l| l.push("cancel".into())))
                    .on_open_change(move |e: &DatePickerEvent| {
                        if let DatePickerEvent::OpenChange(open, reason) = e {
                            log.update(|l| l.push(format!("open:{open}:{reason:?}")));
                        }
                    }),
            ),
        )
        .child(text(move || log.get().join(",")))
}

/// A phone app's header: a 24 semibold title and the "×".
fn phone_header() -> ScopeTokens {
    ScopeTokens::new()
        .set("menu-sheet-header-visible", 1)
        .set("menu-sheet-close-button-visible", 1)
        .set("menu-sheet-grabber-visible", 1)
        .set("menu-sheet-title-font-size", 24)
        .set("menu-sheet-title-font-weight", 600)
}

#[component]
fn Unheaded() -> impl IntoElement {
    picker_with(ScopeTokens::new(), Some("Due date"), false)
}

#[component]
fn Headed() -> impl IntoElement {
    picker_with(phone_header(), Some("Due date"), false)
}

#[component]
fn HeadedByItsLabel() -> impl IntoElement {
    picker_with(phone_header(), None, false)
}

#[component]
fn HeadedConfirmed() -> impl IntoElement {
    picker_with(phone_header(), Some("Due date"), true)
}

#[component]
fn HeadedAsASheet() -> impl IntoElement {
    picker_with(
        phone_header().set("menu-list-presentation", 2),
        Some("Due date"),
        false,
    )
}

#[component]
fn TouchPopup() -> impl IntoElement {
    picker_with(
        phone_header().set("menu-list-presentation", 1),
        Some("Due date"),
        false,
    )
}

fn opened_on(desktop: bool, app: fn(bool) -> Headless) -> Headless {
    let mut app = app(desktop);
    app.run_for(Duration::from_millis(600)).unwrap();
    app
}

/// By default a sheet has no header, grabber or "×", as before; a desktop's
/// popup never has them, whatever the tokens say.
#[test]
fn the_sheets_header_is_off_by_default_and_never_in_a_popup() {
    let app = opened_on(false, start::<Unheaded>);
    assert!(app.screen().matches(&day("2026-10-14")).unwrap());
    assert!(!app.screen().matches("role:header[Due date]").unwrap());
    assert!(!app.screen().matches("role:button[Close]").unwrap());
    let app = opened_on(true, start::<Headed>);
    assert!(app.screen().matches(&day("2026-10-14")).unwrap());
    assert!(!app.screen().matches("role:header[Due date]").unwrap());
    assert!(!app.screen().matches("role:button[Close]").unwrap());
}

/// With the host's tokens a sheet starts with its title (`sheetTitle`),
/// start-aligned above the calendar in the title tokens, and the "×".
#[test]
fn the_sheets_header_shows_the_title_and_the_close_button() {
    let app = opened_on(false, start::<Headed>);
    let title = app.screen().span_style("text:Due date").unwrap();
    assert_eq!(title.font_weight, 600);
    assert_eq!(title.font_size, px(24.0));
    let heading = bounds(&app, "role:header[Due date]");
    let close = bounds(&app, "role:button[Close]");
    let first_day = bounds(&app, &day("2026-10-01"));
    let sheet = popup_of(&app, &day("2026-10-14"));
    let panel = bounds(&app, &format!("view:{sheet}"));
    assert_eq!(heading.origin.x - panel.origin.x, px(16.0), "sheet-padding");
    // Under the grabber's band (16) the row's top padding is 8, not 16.
    let top = heading.origin.y - panel.origin.y;
    assert!((top.0 - 24.0).abs() <= 1.0, "{top:?}");
    assert!(heading.origin.y + heading.size.height <= first_day.origin.y);
    // The "×" at the end, on the title's line.
    assert_eq!(
        panel.origin.x + panel.size.width - (close.origin.x + close.size.width),
        px(16.0)
    );
    let middle = |b: Bounds<Points>| b.origin.y + b.size.height / 2.0;
    assert!((middle(close) - middle(heading)).0.abs() < 1.0);
}

/// Without `sheetTitle` the header is titled by `accessibilityLabel`.
#[test]
fn the_sheets_title_falls_back_to_the_accessibility_label() {
    let app = opened_on(false, start::<HeadedByItsLabel>);
    assert!(app.screen().matches("role:header[Due]").unwrap());
}

/// The "×" closes the sheet without a choice: `onCancel`, then
/// `onOpenChange` with `"cancel"`.
#[test]
fn the_sheets_close_button_closes_it() {
    let mut app = opened_on(false, start::<Headed>);
    app.press("role:button[Close]").unwrap();
    app.run_for(Duration::from_millis(600)).unwrap();
    assert!(app.shows("cancel,open:false:Cancel"));
    assert!(!app.screen().matches(&day("2026-10-14")).unwrap());
}

/// With `confirm` the composed sheet has the header too, and its "×"
/// closes it as Cancel does.
#[test]
fn a_confirmed_sheet_has_the_header_too() {
    let mut app = opened_on(false, start::<HeadedConfirmed>);
    assert!(app.screen().matches("role:header[Due date]").unwrap());
    assert!(app.screen().matches("role:button[Apply]").unwrap());
    app.press("role:button[Close]").unwrap();
    app.run_for(Duration::from_millis(600)).unwrap();
    assert!(app.shows("cancel,open:false:Cancel"));
}

/// `menu-list-presentation` reaches `nsh/base`'s presentation: 2 is a
/// sheet on a desktop (as wide as the window, with the header), 1 a popup
/// on a touch screen (no header).
#[test]
fn list_presentation_picks_the_popup_or_the_sheet() {
    let app = opened_on(true, start::<HeadedAsASheet>);
    let sheet = popup_of(&app, &day("2026-10-14"));
    assert_eq!(size(&app, &format!("view:{sheet}")).0, 800.0);
    assert!(app.screen().matches("role:header[Due date]").unwrap());
    let app = opened_on(false, start::<TouchPopup>);
    let popup = popup_of(&app, &day("2026-10-14"));
    assert!(size(&app, &format!("view:{popup}")).0 < 800.0);
    assert!(!app.screen().matches("role:header[Due date]").unwrap());
}

#[test]
fn tsx_gets_sheet_title() {
    let registry = nsh_ui::registry();
    let ts = nsh_core::element::declarations(&registry, &[]);
    assert!(ts.contains("sheetTitle?: string | null"), "sheetTitle");
}

/// No `sheetTitle` nor `accessibilityLabel`: the app's placeholder titles
/// the sheet.
#[component]
fn HeadedByItsPlaceholder() -> impl IntoElement {
    view().child(
        theme_scope().tokens(phone_header()).child(
            date_picker()
                .default_open(true)
                .placeholder(Some("Pick a delivery day".into())),
        ),
    )
}

#[test]
fn the_sheets_title_falls_back_to_the_placeholder() {
    let app = opened_on(false, start::<HeadedByItsPlaceholder>);
    assert!(
        app.screen()
            .matches("role:header[Pick a delivery day]")
            .unwrap()
    );
}

/// The keyboard's preset draws its ring inside its row, so the preset under
/// it (they touch) covers none of it, and screen readers meet the presets in
/// the order they are given whichever is focused.
#[test]
fn a_focused_presets_ring_is_inside_and_keeps_the_order() {
    let (mut app, styles) = start_styled::<PresetKeysPicker>(true);
    open(&mut app, "Period");
    app.press_key("shift+tab").unwrap();
    let names = ["First week", "Second week", "Third week"];
    for name in names {
        app.run_for(Duration::from_millis(100)).unwrap();
        let id = app.screen().id(&format!("role:button[{name}]")).unwrap();
        let ring = common::focus_ring(&styles, id).expect(name);
        assert!(ring.inset, "{name}: {ring:?}");
        let mut order = common::button_order(&app);
        order.retain(|n| names.iter().any(|name| n.starts_with(name)));
        assert_eq!(order.len(), 3, "{order:?}");
        assert!(
            order.iter().zip(names).all(|(n, name)| n.starts_with(name)),
            "{name}: {order:?}"
        );
        app.press_key("ArrowDown").unwrap();
    }
}

/// Cleanable date pickers: default controlled, uncontrolled range, confirmed
/// controlled, disabled, end-icon, and custom trigger.
#[component]
fn CleanablePickers() -> impl IntoElement {
    let due = signal(DateTime::from(d(2026, 10, 5)));
    let confirmed_due = signal(DateTime::from(d(2026, 11, 12)));
    let log = signal(Vec::<String>::new());
    let note = move |s: String| log.update(|l| l.push(s));
    view()
        .pt(px(20.0))
        .pl(px(20.0))
        .w(px(360.0))
        .gap(px(8.0))
        .child(
            date_picker()
                .cleanable(true)
                .app_class("w-60")
                .value(move || due.get())
                .accessibility_label("Due")
                .on_change(move |picked: &PickedDate| {
                    note(format!("due:{:?}", picked.value.start().map(|v| v.date())));
                    due.set(picked.value);
                }),
        )
        .child(
            date_picker()
                .cleanable(true)
                .range(true)
                .app_class("w-60")
                .default_value(DateTime::from((d(2026, 12, 14), d(2026, 12, 16))))
                .accessibility_label("Range"),
        )
        .child(
            date_picker()
                .cleanable(true)
                .confirm(true)
                .app_class("w-60")
                .value(move || confirmed_due.get())
                .accessibility_label("Confirmed")
                .on_change(move |picked: &PickedDate| {
                    note(format!(
                        "confirmed:{:?}",
                        picked.value.start().map(|v| v.date())
                    ));
                    confirmed_due.set(picked.value);
                }),
        )
        .child(
            date_picker()
                .cleanable(true)
                .disabled(true)
                .default_value(DateTime::from(d(2026, 10, 8)))
                .accessibility_label("Locked"),
        )
        .child(
            date_picker()
                .cleanable(true)
                .default_value(DateTime::from(d(2026, 10, 9)))
                .trigger(button().child("Custom"))
                .accessibility_label("CustomTrigger"),
        )
        .child(text(move || format!("log:{}", log.get().join(","))))
}

#[test]
fn a_cleanable_date_picker_places_and_presses_its_clear_button() {
    let mut app = start::<CleanablePickers>(true);
    // Due, Range, Confirmed, and dimmed Locked; CustomTrigger ignores cleanable.
    assert_eq!(app.screen().count("role:button[Clear]").unwrap(), 4);

    // Check clear button geometry against Input's 4pt top/end inset & 24x24pt size.
    for (combo, nth) in [("Due", 0), ("Confirmed", 2)] {
        let field = bounds(&app, &combobox(combo));
        let clear = bounds(&app, &format!("role:button[Clear] >> nth={nth}"));
        assert_eq!(
            (field.origin.x.0 + field.size.width.0) - (clear.origin.x.0 + clear.size.width.0),
            4.0,
            "{combo}: {field:?} {clear:?}"
        );
        assert_eq!(
            clear.origin.y.0 - field.origin.y.0,
            4.0,
            "{combo}: {field:?} {clear:?}"
        );
        assert_eq!(clear.size.width.0, 24.0, "{combo}");
        assert_eq!(clear.size.height.0, 24.0, "{combo}");
    }

    // Pressing Due's clear button clears without opening the popup.
    app.press("role:button[Clear] >> nth=0").unwrap();
    app.wait_for("text:log:due:None").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(!app.shows("Oct 5, 2026"));
    assert!(!app.screen().matches(&day("2026-10-05")).unwrap());
    assert_eq!(app.screen().count("role:button[Clear]").unwrap(), 3);

    // Pressing Confirmed's clear button clears the committed value without opening.
    app.press("role:button[Clear] >> nth=1").unwrap();
    app.wait_for("text:log:due:None,confirmed:None").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(!app.shows("Nov 12, 2026"));
    assert!(!app.screen().matches("role:button[Apply]").unwrap());
    assert_eq!(app.screen().count("role:button[Clear]").unwrap(), 2);

    // Disabled picker's clear button is dimmed and does nothing.
    let style = app
        .screen()
        .view_style("role:button[Clear] >> nth=1")
        .unwrap()
        .unwrap();
    assert_eq!(style.opacity, 0.5);
    let _ = app.press("role:button[Clear] >> nth=1");
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(app.shows("Oct 8, 2026"));
}

#[test]
fn delete_and_backspace_clear_a_cleanable_date_picker_including_confirm() {
    let mut app = start::<CleanablePickers>(true);
    // Tab to Due (cleanable, default path) and press Backspace.
    app.press_key("Tab").unwrap();
    app.press_key("Backspace").unwrap();
    app.wait_for("text:log:due:None").unwrap();
    // Tab past Range to Confirmed (cleanable, confirm path) and press Delete.
    app.press_key("Tab").unwrap();
    app.press_key("Tab").unwrap();
    app.press_key("Delete").unwrap();
    app.wait_for("text:log:due:None,confirmed:None").unwrap();
}

#[test]
fn end_icon_date_picker_hides_calendar_icon_behind_clear_button() {
    #[component]
    fn EndIcon() -> impl IntoElement {
        view().child(
            theme_scope()
                .tokens(ScopeTokens::new().set("date-picker-icon-side", "1"))
                .child(
                    date_picker()
                        .cleanable(true)
                        .default_value(DateTime::from(d(2026, 10, 5)))
                        .accessibility_label("EndDate"),
                ),
        )
    }
    let mut app = start::<EndIcon>(true);
    assert_eq!(app.screen().count("role:button[Clear]").unwrap(), 1);
    app.press("role:button[Clear]").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(app.screen().count("role:button[Clear]").unwrap(), 0);
    assert!(app.shows("Pick a date"));
}

/// One picker alone on the page.
#[component]
fn Alone() -> impl IntoElement {
    view().items_start().child(
        date_picker()
            .default_value(DateTime::from(d(2026, 10, 5)))
            .accessibility_label("Alone"),
    )
}

/// In the popup Tab goes through the calendar's arrows, toggles and days in
/// the order they are laid out, and screen readers meet them in it
/// whichever has the focus.
#[test]
fn the_popups_calendar_keeps_the_order_while_focused() {
    let (mut app, styles) = start_styled::<Alone>(true);
    open(&mut app, "Alone");
    let order = common::button_order(&app);
    let names = [
        "Go to the previous month",
        "10",
        "2026",
        "Go to the next month",
        "2026-10-05",
    ];
    // It opens on the day; the field comes between it and the arrows.
    common::press_for_focus(&mut app, "Tab");
    for name in names {
        common::press_for_focus(&mut app, "Tab");
        let ringed = common::ringed_button(&app, &styles);
        assert_eq!(ringed.as_deref(), Some(name));
        assert_eq!(common::button_order(&app), order, "{name}");
    }
}

/// A picker with a clear button, applied by Apply if `confirm`.
fn clearable_picker(confirm: bool) -> impl IntoElement {
    view().items_start().child(
        date_picker()
            .cleanable(true)
            .confirm(confirm)
            .default_value(DateTime::from(d(2026, 10, 5)))
            .accessibility_label("Alone"),
    )
}

#[component]
fn Clearable() -> impl IntoElement {
    clearable_picker(false)
}

#[component]
fn ClearableConfirmed() -> impl IntoElement {
    clearable_picker(true)
}

/// Tab and Shift+Tab go once around the open popup's `stops` (`None`: a
/// field, whose ring is not a button's).
fn assert_clearable_stops<C: Component<Props = ()>>(stops: &[Option<&str>]) {
    let (mut app, styles) = start_styled::<C>(true);
    open(&mut app, "Alone");
    let order = common::button_order(&app);
    assert_eq!(order[..2], ["Clear", "Go to the previous month"]);
    let back = stops.iter().rev().skip(1).chain(stops.last());
    let there = stops.iter().map(|stop| ("Tab", stop));
    for (key, stop) in there.chain(back.map(|stop| ("Shift+Tab", stop))) {
        common::press_for_focus(&mut app, key);
        let ringed = common::ringed_button(&app, &styles);
        assert_eq!(ringed.as_deref(), *stop, "{key}");
        assert_eq!(common::button_order(&app), order, "{key} {stop:?}");
    }
}

/// The clear button is no stop of Tab, and screen readers meet it between
/// the field and the popup whichever has the focus.
#[test]
fn a_clear_button_keeps_the_popups_order() {
    let calendar = [
        Some("Go to the previous month"),
        Some("10"),
        Some("2026"),
        Some("Go to the next month"),
        Some("2026-10-05"),
    ];
    // It opens on the day: the field is next.
    assert_clearable_stops::<Clearable>(&[&[None], &calendar[..]].concat());
    // It opens on the typed date: the calendar is next, then the buttons,
    // the field and the typed date again.
    let end = [Some("Cancel"), Some("Apply"), None, None];
    assert_clearable_stops::<ClearableConfirmed>(&[&calendar[..], &end].concat());
}

/// From TSX, a trigger of the app's own is in the picker's combobox, with
/// its name, a library `Button` too, and a press on either opens and closes
/// the calendar.
#[test]
fn from_tsx_the_apps_trigger_is_in_the_picker_and_opens_it() {
    let mut app = common::start_tsx("tests/tsx/date_picker_trigger.tsx", true);
    for (name, inner) in [
        ("View", "id:view"),
        ("Button", "role:button[From a button]"),
        ("Wrapped", "role:button[In a view]"),
    ] {
        let expanded = |app: &Headless| {
            let node = app.screen().accessibility(Some(&combobox(name))).unwrap();
            node.unwrap_or_else(|| panic!("{name}: no combobox"))
                .expanded
        };
        assert_eq!(expanded(&app), Some(false), "{name} closed");
        for pressed in [combobox(name).as_str(), inner] {
            for open in [true, false] {
                app.press(pressed).unwrap();
                app.run_for(Duration::from_millis(400)).unwrap();
                assert_eq!(expanded(&app), Some(open), "{pressed} pressed");
            }
        }
    }
}
