//! What a chart does where its values, its rows and its parts are not the usual:
//! a scale finer than a millionth, steps that no whole number of makes one, rows
//! past a stream's view or at one time, labels of two lengths, and parts that
//! come later.

use nsh_core::element::RowText;

use super::{
    motion::{shown, wait},
    *,
};

fn linear(from: f64, to: f64) -> Option<ChartScale> {
    Some(ChartScale::Linear {
        domain: Some([from, to]),
        reverse: false,
    })
}

/// A chart of one series with these values, its rows named "R0" on.
fn of(values: Vec<f64>) -> ChartElement {
    chart()
        .data(Rows::from_columns(values.len(), [("a".into(), values)]))
        .x(RowText::from_fn(|i| format!("R{i}").into()))
        .series(vec![ChartSeries::new("a", "a")])
}

#[component]
fn FinePage() -> impl IntoElement {
    let c = |id: &str, values: [f64; 3]| {
        let axis = chart_axis().placement(Placement::Left);
        view()
            .test_id(id)
            .child(of(values.to_vec()).child(axis).child(chart_line()))
    };
    view()
        .w(px(500.0))
        .child(c("tiny", [1e-7, 3e-7, 2e-7]))
        .child(c("beside one", [1.000_000_1, 1.000_000_5, 1.000_000_3]))
        .child(c("small", [0.000_01, 0.000_03, 0.000_02]))
}

#[test]
fn a_fine_scale_says_its_values_apart() {
    let (app, seen) = watched_in::<FinePage>(true, 900.0);
    let labels = |id: &str| -> Vec<String> {
        let all = shown(&app, &seen, id);
        all.iter().filter_map(|s| s.text.clone()).collect()
    };
    let minus = "\u{2212}";
    let tiny = ["1e-7", "1.5e-7", "2e-7", "2.5e-7", "3e-7"];
    let tiny = tiny.map(|t| t.replace('-', minus));
    assert_eq!(labels("tiny"), tiny);
    let beside = labels("beside one");
    assert!(beside.contains(&"1.0000002".into()), "{beside:?}");
    let small = labels("small");
    assert!(small.contains(&"0.000020".into()), "{small:?}");
    for all in [beside, small] {
        let different: HashSet<_> = all.iter().collect();
        assert_eq!(different.len(), all.len(), "{all:?}");
    }
}

static STEPS: Mutex<Vec<f64>> = Mutex::new(Vec::new());

#[component]
fn StepsPage() -> impl IntoElement {
    let c = |name: &'static str, step: f64| {
        let line = chart_reference_line()
            .draggable(true)
            .label(name)
            .step(Some(step))
            .default_value(Some(150.0))
            .on_change(|v: &f64| STEPS.lock().unwrap().push(*v));
        of(vec![10.0, 90.0])
            .y_scale(linear(0.0, 100.0))
            .child(chart_line())
            .child(line)
    };
    view()
        .w(px(500.0))
        .child(c("A", 0.4))
        .child(c("B", 0.75))
        .child(c("C", 0.1))
}

/// The line comes from above the scale: its first step is the scale's end, and
/// each is a multiple of the step, as it is written.
#[test]
fn a_reference_line_goes_by_any_step() {
    let (mut app, _) = watched_in::<StepsPage>(true, 900.0);
    for (name, goes) in [
        ("A", [99.6, 99.2, 98.8]),
        ("B", [99.75, 99.0, 98.25]),
        ("C", [99.9, 99.8, 99.7]),
    ] {
        STEPS.lock().unwrap().clear();
        // The plot, then its line.
        app.press_key("Tab").unwrap();
        app.press_key("Tab").unwrap();
        for _ in 0..3 {
            app.press_key("ArrowDown").unwrap();
            app.run_for(Duration::from_millis(50)).unwrap();
        }
        assert_eq!(*STEPS.lock().unwrap(), goes, "{name}");
    }
}

static HEARD: Mutex<Vec<Option<u32>>> = Mutex::new(Vec::new());

/// A stream of `x`, the app holding more rows than its window shows.
fn stream(x: Vec<f64>, window: f64) -> ChartElement {
    let values = x
        .iter()
        .zip(0..)
        .map(|(_, i)| 100.0 + f64::from(i))
        .collect();
    chart()
        .data(Rows::from_columns(
            x.len(),
            [("t".into(), x), ("a".into(), values)],
        ))
        .x("t")
        .series(vec![ChartSeries::new("a", "a")])
        .live(true)
        .window(Some(window))
        .accessibility_label("Stream")
        .on_hover_change(|row: &Option<u32>| HEARD.lock().unwrap().push(*row))
        .child(chart_line())
        .child(chart_tooltip())
}

#[component]
fn StreamPage() -> impl IntoElement {
    let kept = stream((0..30).map(f64::from).collect(), 10.0);
    view().w(px(500.0)).child(kept)
}

#[component]
fn SameTimePage() -> impl IntoElement {
    let same = stream(vec![0.0, 1.0, 2.0, 2.0, 2.0, 3.0, 4.0], 4.0);
    view().w(px(500.0)).child(same)
}

/// Each key, the row it says, and what a screen reader hears of it.
fn keys<C: Component<Props = ()>>(keys: &[(&str, u32)]) {
    let (mut app, _) = watched_in::<C>(true, 600.0);
    app.press_key("Tab").unwrap();
    for (i, (key, row)) in keys.iter().enumerate() {
        HEARD.lock().unwrap().clear();
        app.press_key(key).unwrap();
        wait(&mut app, 400);
        let said = HEARD.lock().unwrap().clone();
        assert_eq!(said, [Some(*row)], "{key}, the {i}. key");
        let heard = heard(&app, "Stream");
        let value = format!("a {}", 100 + row);
        assert!(heard.ends_with(&value), "{key}: {heard:?}");
    }
}

#[test]
fn the_keys_go_through_the_rows_of_a_stream_that_show() {
    keys::<StreamPage>(&[
        ("Home", 19),
        ("ArrowRight", 20),
        ("ArrowRight", 21),
        ("ArrowLeft", 20),
        ("End", 29),
        ("ArrowLeft", 28),
        ("Home", 19),
    ]);
    // So through readings at the same time.
    keys::<SameTimePage>(&[
        ("Home", 0),
        ("ArrowRight", 1),
        ("ArrowRight", 2),
        ("ArrowRight", 3),
        ("ArrowRight", 4),
        ("ArrowRight", 5),
        ("ArrowLeft", 4),
        ("End", 6),
    ]);
}

#[component]
fn MixedPage() -> impl IntoElement {
    let n = 28;
    let up = (0..n).map(|i| match i % 5 {
        0 => 1_000_000.0,
        _ => 100_000.0 + 7_000.0 * f64::from(i),
    });
    let down = (0..n).map(|i| -400_000.0 - 1_000.0 * f64::from(i));
    let text = |v: f64| match v >= 1e6 {
        true => "1,000,000.00".into(),
        false => format!("{}", (v / 1e5).round()).into(),
    };
    let c = chart()
        .data(Rows::from_columns(
            n as usize,
            [("a".into(), up.collect()), ("b".into(), down.collect())],
        ))
        .x(RowText::from_fn(|i| format!("R{i}").into()))
        .series(vec![ChartSeries::new("a", "a"), ChartSeries::new("b", "b")])
        .format(Some(ChartFormat::from_fn(text)))
        .child(chart_axis())
        .child(chart_bar().stack("s").label(true));
    view().w(px(430.0)).child(view().test_id("mixed").child(c))
}

#[test]
fn labels_at_both_ends_of_a_stack_are_clear_of_each_other() {
    let (app, seen) = watched_in::<MixedPage>(true, 600.0);
    let all = shown(&app, &seen, "mixed");
    let boxes: Vec<_> = all
        .iter()
        .filter_map(|s| Some((s.text.clone()?, s.at, s.size)))
        .collect();
    let long = boxes.iter().filter(|b| b.0.len() > 5).count();
    assert!(long > 1, "{boxes:?}");
    for (i, (text, at, size)) in boxes.iter().enumerate() {
        for (other, to, wide) in &boxes[..i] {
            let apart = |k: usize, room: f32| {
                at[k] + size[k] - room <= to[k] || to[k] + wide[k] - room <= at[k]
            };
            assert!(
                apart(0, 0.0) || apart(1, 4.0),
                "{text} {at:?} over {other} {to:?}"
            );
        }
    }
}

#[test]
fn a_part_that_comes_later_does_not_hide_the_chart() {
    for part in ["End", "Axis", "Line"] {
        let (mut app, _) = watched_tsx("tests/tsx/chart_later.tsx", 900.0);
        let plot = bounds(&app, "label:Late");
        let nodes = app.screen().layout_nodes();
        let id = nodes.iter().find(|n| n.bounds == plot).unwrap().id;
        let least = Arc::new(Mutex::new(1.0_f32));
        let into = least.clone();
        app.observe(move |_, batch| {
            for item in &batch.items {
                if let MountItem::ViewStyle { id: of, style } = item
                    && *of == id
                {
                    let mut least = into.lock().unwrap();
                    *least = least.min(style.opacity);
                }
            }
        });
        let before = app.screen().texts().len();
        app.press(&format!("label:{part}")).unwrap();
        app.run_for(Duration::from_millis(300)).unwrap();
        assert!(app.screen().texts().len() > before, "{part} is there");
        assert_eq!(*least.lock().unwrap(), 1.0, "{part}");
    }
}

#[test]
fn the_scale_has_room_for_a_js_formats_texts_from_the_start() {
    let (mut app, seen) = watched_tsx("tests/tsx/chart_later.tsx", 900.0);
    app.run_for(Duration::from_secs(3)).unwrap();
    let plot = bounds(&app, "label:Down");
    let inside =
        |p: &(f32, f32)| (plot.origin.y.0..(plot.origin.y + plot.size.height).0).contains(&p.1);
    let longest = |app: &Headless| {
        settle(&seen, 100.0);
        let all = drawn(app, &seen).into_iter().flatten();
        all.filter(inside).map(|p| p.0).fold(f32::MAX, f32::min)
    };
    let before = longest(&app);
    assert!(before > 100.0, "its text is beside it: {before}");
    app.hover("label:Down").unwrap();
    app.run_for(Duration::from_secs(3)).unwrap();
    assert_eq!(longest(&app), before);
}

#[component]
fn BrushPage() -> impl IntoElement {
    let brush = chart_brush().default_value(Some(ChartBrushValue::new(1, 2)));
    let c = of(vec![3.0, 5.0, 4.0, 6.0]).accessibility_label("Brushed");
    view()
        .w(px(390.0))
        .child(c.child(chart_line()).child(brush))
}

/// A finger on an end is the slider's from the start, so it does not scroll the
/// page: only around the handle, while the line is as tall as the plot.
#[test]
fn a_brushs_ends_leave_most_of_their_lines_to_a_finger_that_scrolls() {
    use nsh_core::platform::Os;
    for (os, tall) in [(Os::Ios, Some(66.0)), (Os::MacOs, None)] {
        let (app, _) = watched_on::<BrushPage>(os, 600.0);
        let plot = bounds(&app, "label:Brushed");
        let end = bounds(&app, "label:Range start");
        let plot_tall = plot.size.height.0;
        assert_eq!(end.size.height.0, tall.unwrap_or(plot_tall), "{os:?}");
        // The slider moves a thumb back by half its size.
        let back = |at: Point<Points>| {
            let half = end.size;
            [at.x.0 - half.width.0 / 2.0, at.y.0 - half.height.0 / 2.0]
        };
        let [_, top] = back(end.origin);
        let middle = top + end.size.height.0 / 2.0 - plot.origin.y.0;
        assert!((middle - plot_tall / 2.0).abs() <= 1.0, "{os:?}: {middle}");
        let nodes = app.screen().layout_nodes();
        let line = nodes.iter().map(|n| n.bounds).any(|b| {
            let [x, y] = back(b.origin);
            let on = (x + 1.0 - end.origin.x.0).abs() <= 1.0;
            let whole = (b.size.height.0 - plot_tall).abs() <= 1.0;
            b.size.width.0 == 2.0 && on && whole && (y - plot.origin.y.0).abs() <= 1.0
        });
        assert!(line, "{os:?}: no line as tall as the plot");
    }
}
