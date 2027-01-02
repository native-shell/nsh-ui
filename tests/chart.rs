//! `Chart` in a headless engine: the room its axes take is known in the first
//! layout, its parts are plain children in any order, bars keep the order of
//! the series, their labels touch nothing, the brush's and the reference line's handles
//! stand on the rows and values the marks are drawn at, what a finger and the
//! keys do on them, how evenly a live view scrolls, and what a chart draws of
//! no rows, one, zeros, negative and very large values.

#![cfg(feature = "chart")]

mod common;
#[path = "chart/drill.rs"]
mod drill;
#[path = "chart/edges.rs"]
mod edges;
#[path = "chart/highlight.rs"]
mod highlight;
#[path = "chart/motion.rs"]
mod motion;

use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, Mutex},
    time::Duration,
};

use common::{bounds, light};
use nsh_core::{
    MountItem, NodeId, Transform, TransformKind,
    animation::{AnimationOp, AnimationProp, Graph},
    canvas::{CanvasOp, Drawing, Num, PathOp},
    element::{Rows, StyleRefinement},
    geometry::{Axis, Bounds},
    prelude::*,
};
use nsh_testing::{DragOptions, Headless};
use nsh_ui::{
    ChartAreaVariant, ChartBarVariant, ChartBrushValue, ChartCurve, ChartElement, ChartFormat,
    ChartLineVariant, ChartScale, ChartSeries, ChartTooltipPlacement, ChartVariant, chart_area,
    chart_axis, chart_bar, chart_brush, chart_end_label, chart_grid, chart_legend, chart_line,
    chart_reference_line, chart_tooltip,
};

/// A chart whose series have a color each: what the marks, the axes and the parts
/// do is read off it without the light of the other look (`highlight.rs`).
fn chart() -> ChartElement {
    nsh_ui::chart().variant(ChartVariant::Colored)
}

/// What the batches brought: the plot's frames batch by batch, the drawings
/// and the animator's graph.
#[derive(Default)]
struct Seen {
    batches: Vec<Vec<(NodeId, Bounds<Points>)>>,
    drawings: HashMap<NodeId, Arc<Drawing>>,
    frames: HashMap<NodeId, Bounds<Points>>,
    /// The masks: each stop's opacity and place.
    masks: HashMap<NodeId, Vec<(f32, f32)>>,
    graph: Graph,
    /// Each view's transforms, and what the animator moves of them.
    looks: HashMap<NodeId, Transform>,
    alphas: HashMap<NodeId, f32>,
    /// What each view is filled with, where it is.
    grounds: HashMap<NodeId, u32>,
    texts: HashMap<NodeId, String>,
    /// The color of each text's first words.
    inks: HashMap<NodeId, u32>,
    /// The views that hear presses.
    presses: HashSet<NodeId>,
    /// What screen readers were told, and what each view lets them do: the
    /// name and the words.
    said: Vec<String>,
    actions: HashMap<NodeId, Vec<String>>,
    cursors: HashMap<NodeId, Cursor>,
    /// The texts in the first batch that hides nothing.
    first: Option<Vec<String>>,
    bound: HashMap<NodeId, Vec<(AnimationProp, u32)>>,
    /// The graph's clock, in seconds ([`Seen::frame`]).
    clock: f64,
    starts: usize,
}

fn watch(app: &mut Headless) -> Arc<Mutex<Seen>> {
    let seen = Arc::new(Mutex::new(Seen::default()));
    let into = seen.clone();
    app.observe(move |_, batch| {
        let mut seen = into.lock().unwrap();
        let mut frames = Vec::new();
        for item in &batch.items {
            match item {
                MountItem::Frame { id, frame } => {
                    frames.push((*id, *frame));
                    seen.frames.insert(*id, *frame);
                }
                MountItem::AnimationBindings { id, bindings } => {
                    seen.bound.insert(*id, bindings.clone());
                }
                MountItem::ViewStyle { id, style } => {
                    seen.looks.insert(*id, style.transform);
                    seen.alphas.insert(*id, style.opacity);
                    seen.grounds.insert(*id, style.background_color.0);
                    seen.cursors.insert(*id, style.cursor);
                    let masks = style.effects.as_deref().map_or(&[][..], |e| &e.mask_images);
                    let stops = masks.iter().flat_map(|m| &m.stops);
                    let stops: Vec<_> = stops
                        .map(|s| {
                            let at = s.position.expect("a place");
                            let alpha = (s.color.0 & 0xff) as f32 / 255.0;
                            (alpha, at.to_points(px(0.0).into(), px(16.0)).0)
                        })
                        .collect();
                    match stops.is_empty() {
                        true => drop(seen.masks.remove(id)),
                        false => drop(seen.masks.insert(*id, stops)),
                    }
                }
                MountItem::Text { id, text, .. } => {
                    seen.texts.insert(*id, text.text.clone());
                    let ink = text.spans.first().map(|s| s.style.color.0);
                    seen.inks.extend(ink.map(|ink| (*id, ink)));
                }
                MountItem::Delete { id } => drop(seen.texts.remove(id)),
                MountItem::Command { command, .. } => {
                    let words = format!("{command:?}");
                    let words = words.strip_prefix("Announce(\"");
                    let words = words.and_then(|w| w.strip_suffix("\")"));
                    seen.said.extend(words.map(str::to_owned));
                }
                MountItem::ViewProps { id, props } => {
                    let words = |a: &nsh_core::AccessibilityActionDef| {
                        let label = a.label.as_deref().unwrap_or_default();
                        format!("{} {label}", a.name).trim_end().to_owned()
                    };
                    let all = props.accessibility.actions.iter().map(words);
                    seen.actions.insert(*id, all.collect());
                }
                MountItem::Events { id, events } => {
                    match events.contains(nsh_core::EventKind::Press) {
                        true => seen.presses.insert(*id),
                        false => seen.presses.remove(id),
                    };
                }
                MountItem::Canvas { id, drawing } => {
                    seen.drawings.insert(*id, drawing.clone());
                }
                MountItem::Animation(op) => {
                    seen.starts += usize::from(matches!(op, AnimationOp::Start { .. }));
                    seen.graph.apply(op.clone(), &mut Vec::new());
                }
                _ => {}
            }
        }
        if seen.first.is_none() && !seen.texts.is_empty() && seen.alphas.values().all(|a| *a > 0.0)
        {
            seen.first = Some(seen.texts.values().cloned().collect());
        }
        seen.batches.push(frames);
    });
    seen
}

/// Every animation started so far, at its end; the graph's clock is `t`
/// seconds on after it.
fn settle(seen: &Arc<Mutex<Seen>>, t: f64) {
    let graph = &mut seen.lock().unwrap().graph;
    graph.tick(t - 20.0, &mut Vec::new());
    graph.tick(t, &mut Vec::new());
}

/// The points of the paths of `drawing`, through the transforms before them.
fn points(drawing: &Drawing, value: impl Fn(u16) -> f32) -> Vec<(f32, f32)> {
    type M = [f32; 6];
    let times = |m: M, n: M| -> M {
        [
            m[0] * n[0],
            0.0,
            0.0,
            m[3] * n[3],
            m[0] * n[4] + m[4],
            m[3] * n[5] + m[5],
        ]
    };
    let num = |n: &Num| match *n {
        Num::Const(c) => c,
        Num::Slot(s) => value(s),
    };
    let mut m: M = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0];
    let mut saved = Vec::new();
    let mut out = Vec::new();
    for op in &drawing.ops {
        match op {
            CanvasOp::Save => saved.push(m),
            CanvasOp::Restore => m = saved.pop().unwrap(),
            CanvasOp::Translate(x, y) => m = times(m, [1.0, 0.0, 0.0, 1.0, num(x), num(y)]),
            CanvasOp::Scale(x, y) => m = times(m, [num(x), 0.0, 0.0, num(y), 0.0, 0.0]),
            CanvasOp::Transform(n) => m = times(m, n.each_ref().map(num)),
            CanvasOp::Path(PathOp::MoveTo(x, y) | PathOp::LineTo(x, y)) => {
                out.push((m[0] * num(x) + m[4], m[3] * num(y) + m[5]));
            }
            CanvasOp::FillRect([x, y, w, h])
            | CanvasOp::Path(PathOp::Rect([x, y, w, h]) | PathOp::RoundRect([x, y, w, h], _)) => {
                for (x, y) in [(num(x), num(y)), (num(x) + num(w), num(y) + num(h))] {
                    out.push((m[0] * x + m[4], m[3] * y + m[5]));
                }
            }
            _ => {}
        }
    }
    out
}

/// Each canvas's points in the root's coordinates, now.
fn drawn(app: &Headless, seen: &Arc<Mutex<Seen>>) -> Vec<Vec<(f32, f32)>> {
    let seen = seen.lock().unwrap();
    app.screen()
        .layout_nodes()
        .iter()
        .filter_map(|n| {
            let d = seen.drawings.get(&n.id)?;
            let at = n.bounds.origin;
            let all = points(d, |s| seen.graph.eval(d.slots[s as usize]).number());
            Some(all.iter().map(|(x, y)| (x + at.x.0, y + at.y.0)).collect())
        })
        .collect()
}

fn says(app: &Headless, what: &str) -> bool {
    words(app).contains(what)
}

/// The text on screen that tells the state.
fn words(app: &Headless) -> String {
    app.screen()
        .texts()
        .iter()
        .map(|t| t.to_string())
        .find(|t| t.starts_with("range "))
        .unwrap_or_default()
}

const WEEK: [f64; 7] = [120.0, 305.0, 237.0, 173.0, 209.0, 264.0, 290.0];

fn week() -> Rows {
    Rows::from_columns(
        7,
        [
            ("i".into(), (0..7).map(f64::from).collect()),
            ("v".into(), WEEK.to_vec()),
            ("w".into(), WEEK.iter().map(|v| v / 2.0).collect()),
        ],
    )
}

fn span(start: u32, end: u32) -> ChartBrushValue {
    ChartBrushValue::new(start, end)
}

fn ends_of(v: &ChartBrushValue) -> (u32, u32) {
    (v.start(), v.end())
}

fn series() -> Vec<ChartSeries> {
    vec![
        ChartSeries::new("v", "Visits"),
        ChartSeries::new("w", "Sales"),
    ]
}

// ---------------------------------------------------------------------------
// 1 and 2

#[component]
fn Ordered() -> impl IntoElement {
    let rust = ChartFormat::from_fn(|v| format!("{v:.0} thousand").into());
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(week())
                .x("i")
                .series(series())
                .format(Some(rust))
                .accessibility_label("First")
                .child(chart_grid())
                .child(chart_axis().placement(Placement::Left))
                .child(chart_axis())
                .child(chart_line())
                .child(chart_tooltip())
                .child(chart_legend()),
        )
        .child(
            chart()
                .data(week())
                .x("i")
                .series(series())
                .format(Some(ChartFormat::from_fn(|v| {
                    format!("{v:.0} thousand").into()
                })))
                .accessibility_label("Second")
                .child(chart_legend())
                .child(chart_tooltip())
                .child(view().child(chart_line()))
                .child(chart_axis())
                .child(when(true, || chart_axis().placement(Placement::Left)))
                .child(chart_grid()),
        )
}

/// The frames the plot called `label` got while the app started.
fn plot_frames(seen: &Arc<Mutex<Seen>>, app: &Headless, label: &str) -> Vec<Bounds<Points>> {
    let want = bounds(app, &format!("label:{label}"));
    let id = app
        .screen()
        .layout_nodes()
        .iter()
        .filter(|n| n.bounds == want)
        .map(|n| n.id)
        .collect::<Vec<_>>();
    seen.lock()
        .unwrap()
        .batches
        .iter()
        .flat_map(|b| b.iter().filter(|(n, _)| Some(n) == id.first()))
        .map(|(_, f)| *f)
        .collect()
}

/// `C`, watched from its first batch.
fn watched<C: Component<Props = ()>>(desktop: bool) -> (Headless, Arc<Mutex<Seen>>) {
    watched_in::<C>(desktop, 600.0)
}

/// [`watched`] in a window tall enough for several charts.
fn watched_in<C: Component<Props = ()>>(
    desktop: bool,
    height: f32,
) -> (Headless, Arc<Mutex<Seen>>) {
    use nsh_core::platform::Os;
    watched_on::<C>(if desktop { Os::MacOs } else { Os::Ios }, height)
}

fn watched_on<C: Component<Props = ()>>(
    os: nsh_core::platform::Os,
    height: f32,
) -> (Headless, Arc<Mutex<Seen>>) {
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(height)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..nsh_engine::EngineConfig::new(nsh_testing::windowed_root::<C>())
    };
    config.environment.os = os;
    let mut app = Headless::start(config).unwrap();
    let seen = watch(&mut app);
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    (app, seen)
}

#[test]
fn the_axes_room_is_in_the_first_layout_and_the_parts_order_is_free() {
    let (app, seen) = watched::<Ordered>(true);
    let (a, b) = (bounds(&app, "label:First"), bounds(&app, "label:Second"));
    println!("plot {a:?}");
    for label in ["First", "Second"] {
        let frames = plot_frames(&seen, &app, label);
        println!("{label}: {} frames {frames:?}", frames.len());
        assert_eq!(frames.len(), 1, "{label} was laid out again");
    }
    // Room for "300 thousand" on the left; the same whatever the order.
    assert!(a.origin.x.0 > 60.0, "{a:?}");
    assert_eq!(a.origin.x, b.origin.x);
    assert_eq!(a.size, b.size);
    let label = bounds(&app, "text:300 thousand >> nth=0");
    println!("top label {label:?}");
}

#[test]
fn a_js_format_and_js_parts() {
    let entry = "tests/tsx/chart.tsx";
    let sets = vec![nsh_base::registry(), nsh_ui::registry()];
    let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(entry);
    let bundle = nsh_testing::compile_tsx(&path, &sets).unwrap();
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(600.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ui_sets: sets,
        ..nsh_engine::EngineConfig::new(bundle)
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    let mut app = Headless::start(config).unwrap();
    let seen = watch(&mut app);
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    println!(
        "texts {:?} pending {:?}",
        app.screen().texts(),
        app.pending_dialog().is_some()
    );
    for label in ["First", "Second"] {
        let frames = plot_frames(&seen, &app, label);
        println!("tsx {label}: {} frames {frames:?}", frames.len());
    }
    let (a, b) = (bounds(&app, "label:First"), bounds(&app, "label:Second"));
    assert_eq!((a.origin.x, a.size), (b.origin.x, b.size));
    // The rows' names, of a function of each row and its index.
    assert!(app.screen().shows("Day 6") && app.screen().shows("Day 0"));
    // Once its texts are there it shows, with its marks: the lines of both
    // series and the grid in each chart.
    assert_eq!(
        (opacity(&app, "First"), opacity(&app, "Second")),
        (1.0, 1.0)
    );
    settle(&seen, 100.0);
    let canvases = drawn(&app, &seen).iter().filter(|d| !d.is_empty()).count();
    assert_eq!(canvases, 6, "two grids and four lines");
    let shown = |app: &Headless, text: &str| {
        let texts = app.screen().texts();
        texts.iter().filter(|t| ***t == *text).count()
    };
    assert_eq!((shown(&app, "50 k"), shown(&app, "350 k")), (2, 2));
    // On a row, its values in the app's words; then the axis still has its.
    app.hover("label:Second").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!((shown(&app, "173 k"), shown(&app, "86.5 k")), (1, 1));
    assert_eq!(heard(&app, "Second"), "Day 6, Visits 173 k, Sales 86.5 k");
    app.hover("label:Longer").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!((shown(&app, "50 k"), shown(&app, "350 k")), (2, 2));
    // The text grows: how many layouts the change takes.
    let before = seen.lock().unwrap().batches.len();
    app.press("label:Longer").unwrap();
    app.run_for(Duration::from_millis(200)).unwrap();
    let after = bounds(&app, "label:First");
    println!(
        "longer: {:?} -> {:?}, {} batches",
        a.origin.x,
        after.origin.x,
        seen.lock().unwrap().batches.len() - before
    );
    assert!(after.origin.x > a.origin.x);
    assert_eq!(shown(&app, "350 thousand"), 2);
    assert_eq!(shown(&app, "350 k"), 0);
}

// ---------------------------------------------------------------------------
// 3

#[component]
fn Handles() -> impl IntoElement {
    let range = signal(span(1, 4));
    let bars = signal(span(0, 6));
    let goal = signal(150.0);
    let hovered = signal(None::<u32>);
    let ends = signal(0);
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(week())
                .x("i")
                .series(vec![ChartSeries::new("v", "Visits")])
                .accessibility_label("Points")
                .on_hover_change(move |index: &Option<u32>| hovered.set(*index))
                .child(chart_axis().placement(Placement::Left))
                .child(chart_axis())
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_tooltip())
                .child(
                    chart_brush()
                        .value(move || Some(range.get()))
                        .on_change(move |v: &ChartBrushValue| range.set(*v))
                        .on_change_end(move |_: &ChartBrushValue| ends.update(|n| *n += 1)),
                )
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .value(move || Some(goal.get()))
                        .on_change(move |v: &f64| goal.set(*v)),
                ),
        )
        .child(
            chart()
                .data(week())
                .x("i")
                .series(vec![ChartSeries::new("v", "Visits")])
                .accessibility_label("Bands")
                .child(chart_axis())
                .child(chart_bar().variant(ChartBarVariant::Segmented))
                .child(
                    chart_brush()
                        .value(move || Some(bars.get()))
                        .on_change(move |v: &ChartBrushValue| bars.set(*v)),
                ),
        )
        .child(text(move || {
            let (a, b) = ends_of(&range.get());
            format!(
                "range {a}-{b} ends {} goal {:.0} hover {:?}",
                ends.get(),
                goal.get(),
                hovered.get()
            )
        }))
}

/// Where a handle is centered: `nsh/base` lays its top left corner there and
/// moves it by half its size when it draws it, which layout does not tell.
fn stood(b: Bounds<Points>) -> (f32, f32) {
    (b.origin.x.0, b.origin.y.0)
}

/// The x of each handle called `name`, in order.
fn stands(app: &Headless, name: &str) -> Vec<(f32, f32)> {
    (0..2)
        .filter_map(|i| {
            app.screen()
                .layout(&format!("label:{name} >> nth={i}"))
                .ok()
                .flatten()
        })
        .map(|l| stood(l.bounds))
        .collect()
}

#[test]
fn the_handles_stand_on_the_rows_and_the_values() {
    let (mut app, seen) = watched::<Handles>(true);
    let plot = bounds(&app, "label:Points");
    let all = drawn(&app, &seen);
    // The line: the canvas with 7 points.
    let line = all
        .iter()
        .find(|p| p.len() == 7)
        .unwrap_or_else(|| panic!("{plot:?} {:?}", drawn(&app, &seen)));
    println!("line {line:?}\nplot {plot:?}");
    // Every row in turn: the start from row 0 to 5, the end to 6.
    let mut worst = 0.0_f32;
    for (a, b) in [(1, 4), (0, 4), (0, 6), (3, 6)] {
        let now = |app: &Headless| {
            let t = words(app);
            let t = t
                .split("range ")
                .nth(1)
                .unwrap()
                .split(' ')
                .next()
                .unwrap()
                .to_owned();
            let (a, b) = t.split_once('-').unwrap();
            (a.parse::<i32>().unwrap(), b.parse::<i32>().unwrap())
        };
        let step = plot.size.width.0 / 6.0;
        let (was_a, was_b) = now(&app);
        for (name, by) in [("Range start", a - was_a), ("Range end", b - was_b)] {
            if by != 0 {
                app.drag(
                    &format!("label:{name} >> nth=0"),
                    point(px(by as f32 * step), px(0.0)),
                    DragOptions::default(),
                )
                .unwrap();
            }
        }
        assert_eq!(now(&app), (a, b));
        let (s, e) = (
            stands(&app, "Range start")[0].0,
            stands(&app, "Range end")[0].0,
        );
        let off = (s - line[a as usize].0)
            .abs()
            .max((e - line[b as usize].0).abs());
        println!(
            "rows {a} and {b}: handles {s} {e}, line {} {}, off {off}",
            line[a as usize].0, line[b as usize].0
        );
        worst = worst.max(off);
    }
    assert!(worst <= 1.0, "{worst}");
    // Over bands: 0 and 6, against the bars' middles.
    let bars = all.iter().rev().find(|p| p.len() >= 14).expect("the bars");
    println!("bars {bars:?}");
    let y = bounds(&app, "label:Bands").origin.y.0;
    let (lo, hi) = bars
        .iter()
        .filter(|p| p.1 >= y - 10.0)
        .fold((f32::MAX, f32::MIN), |(a, b), p| (a.min(p.0), b.max(p.0)));
    let (s, e) = (
        stands(&app, "Range start")[1].0,
        stands(&app, "Range end")[1].0,
    );
    println!("bands: handles {s} {e}, the bars from {lo} to {hi}");
    // The same distance inside the first bar as inside the last.
    assert!(((s - lo) - (hi - e)).abs() <= 1.0);
    // The reference line: its handle against the values the line's points are drawn at.
    // The axis runs from 100 to 350.
    for goal in [150.0_f32, 100.0, 350.0] {
        let now: f32 = words(&app)
            .split("goal ")
            .nth(1)
            .unwrap()
            .split(' ')
            .next()
            .unwrap()
            .parse()
            .unwrap();
        let by = (now - goal) / 250.0 * plot.size.height.0;
        if by.abs() > 0.5 {
            app.drag(
                "label:Reference line",
                point(px(0.0), px(by)),
                DragOptions::default(),
            )
            .unwrap();
        }
        let g = stood(bounds(&app, "label:Reference line")).1;
        let now: f32 = words(&app)
            .split("goal ")
            .nth(1)
            .unwrap()
            .split(' ')
            .next()
            .unwrap()
            .parse()
            .unwrap();
        assert_eq!(now, goal);
        // The value scale from two of the line's own points.
        let (y0, y1) = (line[0].1, line[1].1);
        let want = y0 + (now - 120.0) / (305.0 - 120.0) * (y1 - y0);
        println!(
            "goal {now}: handle {g}, the line's scale {want}, off {}",
            (g - want).abs()
        );
        assert!((g - want).abs() <= 1.0);
    }
}

#[test]
fn the_stretch_moves_whole_and_the_hover_goes_on_under_it() {
    let (mut app, _) = watched::<Handles>(true);
    let step = bounds(&app, "label:Points").size.width.0 / 6.0;
    app.drag(
        "label:Range stretch >> nth=0",
        point(px(step), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("{}", words(&app));
    assert!(says(&app, "range 2-5 ends 1"));
    // Past the end it stops, as wide as it was.
    app.drag(
        "label:Range stretch >> nth=0",
        point(px(step * 4.0), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("{}", words(&app));
    assert!(says(&app, "range 3-6 ends 2"));
    app.hover("label:Range stretch >> nth=0").unwrap();
    println!("hover: {}", words(&app));
    assert!(!says(&app, "hover None"));
}

#[component]
fn Scrolls() -> impl IntoElement {
    let range = signal(span(1, 4));
    let goal = signal(150.0);
    let hovered = signal(Vec::<u32>::new());
    let scrolled = signal(0.0_f32);
    view()
        .w(px(390.0))
        .h(px(500.0))
        .child(text(move || {
            let (a, b) = ends_of(&range.get());
            format!(
                "range {a}-{b} goal {:.0} hovered {:?} scrolled {:.0}",
                goal.get(),
                hovered.get(),
                scrolled.get()
            )
        }))
        .child(
            scroll()
                .flex_1()
                .test_id("scroller")
                .on_scroll(move |e: &ScrollEvent| scrolled.set(e.offset.y.0))
                .child(
                    chart()
                        .data(week())
                        .x("i")
                        .series(vec![ChartSeries::new("v", "Visits")])
                        .accessibility_label("Points")
                        .on_hover_change(move |index: &Option<u32>| {
                            if let Some(i) = *index {
                                hovered.update(|all| all.push(i));
                            }
                        })
                        .child(chart_axis())
                        .child(chart_line())
                        .child(chart_tooltip())
                        .child(
                            chart_brush()
                                .value(move || Some(range.get()))
                                .on_change(move |v: &ChartBrushValue| range.set(*v)),
                        )
                        .child(
                            chart_reference_line()
                                .draggable(true)
                                .value(move || Some(goal.get()))
                                .on_change(move |v: &f64| goal.set(*v)),
                        ),
                )
                .child(view().h(px(1500.0))),
        )
}

#[test]
fn a_finger_drags_the_handles_and_scrolls_elsewhere() {
    let (mut app, _) = watched::<Scrolls>(false);
    let plot = bounds(&app, "label:Points");
    let step = plot.size.width.0 / 6.0;
    let state = |app: &Headless| words(app).lines().next().unwrap_or_default().to_owned();
    println!("plot {plot:?}\nat first: {}", state(&app));
    let end = bounds(&app, "label:Range end");
    println!("end handle {end:?}");
    app.drag(
        "label:Range end",
        point(px(step), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("end dragged across: {}", state(&app));
    assert!(says(&app, "range 1-5"));
    app.drag(
        "label:Reference line",
        point(px(0.0), px(40.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("goal dragged down: {}", state(&app));
    assert!(!says(&app, "goal 150") && says(&app, "scrolled 0"));
    app.drag(
        "label:Range stretch",
        point(px(-step), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("stretch dragged across: {}", state(&app));
    assert!(says(&app, "range 0-4"));
    app.drag(
        "label:Range stretch",
        point(px(0.0), px(-60.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("a finger up from the stretch: {}", state(&app));
    // Outside the stretch: from row 3, the plot's own.
    app.drag(
        "label:Range end",
        point(px(-step * 3.0), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    app.drag(
        "label:Points",
        point(px(step * 1.5), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("a finger across from the plot's middle: {}", state(&app));
    assert!(says(&app, "hovered [3, 4"));
    app.drag(
        "label:Points",
        point(px(0.0), px(-60.0)),
        DragOptions::default(),
    )
    .unwrap();
    println!("a finger up from the plot's middle: {}", state(&app));
    assert!(says(&app, "scrolled 90") || says(&app, "scrolled 80"));
}

// ---------------------------------------------------------------------------
// 4

#[derive(Clone, Copy, PartialEq)]
enum Follow {
    /// `live` alone, 12 rows kept.
    Alone,
    /// `window` of 10 with 12 rows kept.
    Window,
    /// The domain from the oldest row to the newest.
    Whole,
}

/// A value for row `t` no other near it has, on 0 to 100.
fn load(t: f64) -> f64 {
    10.0 + (t * 37.0) % 80.0
}

fn stream(follow: Follow, late: bool) -> impl IntoElement {
    stream_of(follow, late, 12)
}

/// A stream whose app keeps `kept` rows.
fn stream_of(follow: Follow, late: bool, kept: usize) -> impl IntoElement {
    let from = signal(0.0_f64);
    let live = signal(true);
    let next = stored(0u32);
    let arrive = move || from.update(|f| *f += 1.0);
    // A row a second; `late`, every other one 250 ms late.
    fn again(arrive: impl Fn() + Copy + 'static, n: u32, late: bool) {
        let wait = match (late, n % 2) {
            (false, _) => 1000,
            (true, 0) => 1250,
            (true, _) => 750,
        };
        drop(set_timeout(Duration::from_millis(wait), move || {
            arrive();
            again(arrive, n + 1, late);
        }));
    }
    let _ = next;
    again(arrive, 0, late);
    let rows = move || {
        let t: Vec<f64> = (0..kept).map(|i| from.get() + i as f64).collect();
        let v = t.iter().map(|t| load(*t)).collect();
        Rows::from_columns(kept, [("t".into(), t), ("v".into(), v)])
    };
    view()
        .w(px(500.0))
        .child(
            chart()
                .data(rows)
                .x("t")
                .series(vec![ChartSeries::new("v", "Load")])
                .live(move || live.get())
                .window(move || (follow == Follow::Window).then_some(10.0))
                .x_scale(move || {
                    (follow == Follow::Whole).then(|| ChartScale::Linear {
                        domain: Some([from.get(), from.get() + 11.0]),
                        reverse: false,
                    })
                })
                .y_scale(Some(ChartScale::Linear {
                    domain: Some([0.0, 100.0]),
                    reverse: false,
                }))
                .accessibility_label("Stream")
                .child(chart_axis())
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_end_label()),
        )
        .child(
            view()
                .label("Pause")
                .size(px(40.0))
                .on_press(move || live.update(|l| *l = !*l)),
        )
}

#[component]
fn Alone() -> impl IntoElement {
    stream(Follow::Alone, false)
}
#[component]
fn Window() -> impl IntoElement {
    stream(Follow::Window, false)
}
#[component]
fn Whole() -> impl IntoElement {
    stream(Follow::Whole, false)
}
#[component]
fn LateKept() -> impl IntoElement {
    stream_of(Follow::Window, true, 15)
}
#[component]
fn Late() -> impl IntoElement {
    stream(Follow::Alone, true)
}

/// How a stream looks frame by frame: how fast its rows move (the slowest and
/// the fastest frame, in points a second), and the farthest from the plot's
/// left edge its line starts.
struct Pace {
    slowest: f32,
    fastest: f32,
    gap: f32,
    frames: usize,
    /// The speed that keeps up: ten rows across the plot, one a second.
    even: f32,
    /// The frames more than a fifth off it.
    odd: usize,
}

fn pace<C: Component<Props = ()>>(name: &str) -> Pace {
    let (mut app, seen) = watched::<C>(true);
    let plot = bounds(&app, "label:Stream");
    // The graph on the app's clock: a step may take more than its 16 ms.
    let began = app.clock().now();
    let mut t = 0.0_f64;
    let tick = |app: &mut Headless, t: &mut f64| -> Vec<(f32, f32)> {
        app.run_for(Duration::from_millis(16)).unwrap();
        *t = app.clock().now().duration_since(began).as_secs_f64() + 100.0;
        let mut done = Vec::new();
        seen.lock().unwrap().graph.tick(*t, &mut done);
        drawn(app, &seen)
            .into_iter()
            .find(|p| p.len() >= 11)
            .unwrap_or_default()
    };
    app.pause_clock().unwrap();
    let mut last = tick(&mut app, &mut t);
    // Past the first arrivals, which time the stream.
    while t < 103.5 {
        last = tick(&mut app, &mut t);
    }
    let mut speeds = Vec::new();
    let mut gap = 0.0_f32;
    while t < 108.0 {
        let before = t;
        let now = tick(&mut app, &mut t);
        let took = (t - before) as f32;
        // A row is known by its y, which stays.
        let moves: Vec<f32> = now
            .iter()
            .filter_map(|p| {
                let was = last.iter().find(|q| (q.1 - p.1).abs() < 0.01)?;
                Some((was.0 - p.0) / took)
            })
            .collect();
        if let Some(m) = moves.get(moves.len() / 2) {
            speeds.push(*m);
        }
        if let Some(first) = now.first() {
            gap = gap.max(first.0 - plot.origin.x.0);
        }
        last = now;
    }
    let (slowest, fastest) = speeds
        .iter()
        .fold((f32::MAX, f32::MIN), |(a, b), v| (a.min(*v), b.max(*v)));
    println!(
        "{name}: plot {} wide, {} frames, {slowest:.1} to {fastest:.1} pt/s, line starts at most {gap:.1} pt in",
        plot.size.width.0,
        speeds.len()
    );
    let mut odd: Vec<(usize, f32)> = speeds.iter().copied().enumerate().collect();
    let mid = plot.size.width.0 / 10.0;
    odd.retain(|(_, v)| (v - mid).abs() > mid * 0.2);
    println!(
        "  frames off the pace: {} {:?}",
        odd.len(),
        &odd[..odd.len().min(12)]
    );
    Pace {
        slowest,
        fastest,
        gap,
        frames: speeds.len(),
        even: mid,
        odd: odd.len(),
    }
}

#[test]
fn a_live_view_scrolls_evenly() {
    let alone = pace::<Alone>("live alone");
    let window = pace::<Window>("window");
    assert!(alone.frames > 200 && window.frames > 200);
    assert!(alone.gap <= 0.5 && window.gap <= 0.5);
    for (name, pace) in [("alone", &alone), ("window", &window)] {
        // At rest for a frame where a move ended just before the next row;
        // never back, nor ahead in a jump.
        assert!(pace.slowest >= -0.1, "{name} goes back: {}", pace.slowest);
        assert!(
            pace.fastest <= pace.even * 1.2,
            "{name} jumps: {}",
            pace.fastest
        );
        assert!(
            pace.odd * 50 <= pace.frames,
            "{name} stops: {} frames",
            pace.odd
        );
    }
}

#[test]
fn what_other_streams_do() {
    let whole = pace::<Whole>("whole");
    // Rows that come late: it waits for them and goes on without a jump, and
    // the oldest is gone from the left edge meanwhile.
    let late = pace::<Late>("late rows, live alone");
    assert!(late.frames > 200);
    assert!(late.slowest >= -0.1 && late.fastest <= late.even * 1.4);
    assert!(
        late.gap > 1.0 && late.gap <= late.even * 0.5,
        "{}",
        late.gap
    );
    let kept = pace::<LateKept>("late rows, window, 4 rows past it");
    assert!(kept.gap <= 0.5);
    assert!(whole.gap > 1.0, "the oldest row's segment goes at once");
}

#[test]
fn a_pause_holds_the_rows_it_shows() {
    let (mut app, seen) = watched::<Alone>(true);
    app.run_for(Duration::from_millis(3_500)).unwrap();
    app.press("label:Pause").unwrap();
    app.run_for(Duration::from_millis(1_500)).unwrap();
    let mut done = Vec::new();
    seen.lock().unwrap().graph.tick(50.0, &mut done);
    seen.lock().unwrap().graph.tick(60.0, &mut done);
    let line = |app: &Headless| {
        drawn(app, &seen)
            .into_iter()
            .find(|p| p.len() >= 11)
            .unwrap()
    };
    let before = line(&app);
    app.run_for(Duration::from_millis(20_000)).unwrap();
    let after = line(&app);
    println!("paused: {before:?}\n20 s on: {after:?}");
    assert_eq!(before, after);
    app.press("label:Pause").unwrap();
    app.run_for(Duration::from_millis(1_500)).unwrap();
    assert_ne!(after, line(&app));
}

// ---------------------------------------------------------------------------
// The bars

/// A filled rectangle of a canvas, in the root's coordinates, and its color.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Filled {
    left: f32,
    top: f32,
    right: f32,
    bottom: f32,
    color: u32,
}

impl Filled {
    fn height(&self) -> f32 {
        self.bottom - self.top
    }
    fn width(&self) -> f32 {
        self.right - self.left
    }
}

/// The rectangles filled inside the plot called `label`, from the left, then
/// from the top; not those nobody sees.
fn filled(app: &Headless, seen: &Arc<Mutex<Seen>>, label: &str) -> Vec<Filled> {
    use nsh_core::canvas::Paint;
    let plot = bounds(app, &format!("label:{label}"));
    let seen = seen.lock().unwrap();
    let mut out = Vec::new();
    for n in app.screen().layout_nodes() {
        let Some(d) = seen.drawings.get(&n.id) else {
            continue;
        };
        let num = |n: &Num| match *n {
            Num::Const(c) => c,
            Num::Slot(s) => seen.graph.eval(d.slots[s as usize]).number(),
        };
        let (mut dx, mut dy) = (n.bounds.origin.x.0, n.bounds.origin.y.0);
        let mut color = 0;
        let mut path = None;
        for op in &d.ops {
            match op {
                CanvasOp::Translate(x, y) => (dx, dy) = (dx + num(x), dy + num(y)),
                CanvasOp::FillStyle(Paint::Color(c)) => color = c.0,
                CanvasOp::Path(PathOp::Rect(r) | PathOp::RoundRect(r, _)) => path = Some(r),
                CanvasOp::FillRect(_) | CanvasOp::Fill(..) => {
                    let r = match op {
                        CanvasOp::FillRect(r) => Some(r),
                        _ => path.take(),
                    };
                    let Some([x, y, w, h]) = r.map(|r| r.each_ref().map(num)) else {
                        continue;
                    };
                    if color & 0xff == 0 {
                        continue;
                    }
                    out.push(Filled {
                        left: x + dx,
                        top: y + dy,
                        right: x + dx + w,
                        bottom: y + dy + h,
                        color,
                    });
                }
                _ => {}
            }
        }
    }
    let (top, bottom) = (plot.origin.y.0, plot.origin.y.0 + plot.size.height.0);
    out.retain(|r| (top..bottom).contains(&((r.top + r.bottom) / 2.0)));
    out.sort_by(|a, b| a.left.total_cmp(&b.left).then(a.top.total_cmp(&b.top)));
    out
}

/// A chart 600 wide of `rows`' columns, a value scale at the left.
fn plain(label: &'static str, rows: Rows, keys: &'static [&'static str]) -> ChartElement {
    chart()
        .data(rows)
        .x("i")
        .series(
            keys.iter()
                .map(|k| ChartSeries::new(*k, *k))
                .collect::<Vec<_>>(),
        )
        .accessibility_label(label)
        .child(chart_axis().placement(Placement::Left))
        .child(chart_axis())
}

fn columns(all: &[(&'static str, &[f64])]) -> Rows {
    let len = all.first().map_or(0, |(_, v)| v.len());
    let index = (0..len).map(|i| i as f64).collect();
    Rows::from_columns(
        len,
        std::iter::once(("i".into(), index))
            .chain(all.iter().map(|(k, v)| ((*k).into(), v.to_vec()))),
    )
}

/// The heights of the bars of the first of `rows` bands, from the left.
fn band(all: &[Filled], rows: usize) -> Vec<f32> {
    all[..all.len() / rows].iter().map(Filled::height).collect()
}

#[component]
fn Marks() -> impl IntoElement {
    view()
        .absolute()
        .inset_0()
        .child(chart_bar().series_key("a"))
        .child(chart_bar().series_key("b"))
}

/// Bars whose series come, go and move: one mark for all, two marks, and two
/// marks inside a component of the app's own.
#[component]
fn Changing() -> impl IntoElement {
    let keys = signal(vec!["a", "b"]);
    let rows = || columns(&[("a", &[4.0, 4.0]), ("b", &[2.0, 2.0]), ("c", &[1.0, 1.0])]);
    let one = move |label: &'static str| {
        chart()
            .data(rows())
            .x("i")
            .series(move || {
                keys.get()
                    .iter()
                    .map(|k| ChartSeries::new(*k, *k))
                    .collect::<Vec<_>>()
            })
            .accessibility_label(label)
    };
    view()
        .w(px(600.0))
        .child(one("One").child(chart_bar()))
        .child(
            one("Two")
                .child(chart_bar().series_key("a"))
                .child(chart_bar().series_key("b")),
        )
        .child(one("Wrapped").child(marks()))
        .children(
            [
                ("Add", vec!["a", "b", "c"]),
                ("Move", vec!["c", "b", "a"]),
                ("Remove", vec!["c", "a"]),
                ("Back", vec!["a", "b"]),
            ]
            .map(|(label, to)| {
                view()
                    .label(label)
                    .size(px(10.0))
                    .on_press(move || keys.set(to.clone()))
            }),
        )
}

#[test]
fn bars_keep_the_order_of_the_series_as_they_come_go_and_move() {
    let (mut app, seen) = watched_in::<Changing>(true, 1600.0);
    // Each series by its value: `a` 4, `b` 2, `c` 1.
    let order = |app: &Headless, label: &str| -> Vec<u8> {
        let bars = band(&filled(app, &seen, label), 2);
        let most = bars.iter().copied().fold(0.0, f32::max);
        bars.iter()
            .map(|h| match h / most {
                r if r > 0.9 => b'a',
                r if r > 0.4 => b'b',
                _ => b'c',
            })
            .collect()
    };
    for (label, want) in [("One", "ab"), ("Two", "ab"), ("Wrapped", "ab")] {
        assert_eq!(order(&app, label), want.as_bytes(), "{label}");
    }
    for (press, one, two) in [
        ("Add", "abc", "ab"),
        ("Move", "cba", "ba"),
        ("Remove", "ca", "a"),
        ("Back", "ab", "ab"),
        ("Move", "cba", "ba"),
    ] {
        app.press(&format!("label:{press}")).unwrap();
        app.run_for(Duration::from_millis(50)).unwrap();
        assert_eq!(order(&app, "One"), one.as_bytes(), "{press}");
        // In the order of `series`, not of the marks.
        assert_eq!(order(&app, "Two"), two.as_bytes(), "{press}, two marks");
        assert_eq!(order(&app, "Wrapped"), two.as_bytes(), "{press}, wrapped");
    }
}

#[component]
fn Gaps() -> impl IntoElement {
    let rows = || {
        columns(&[
            ("a", &[40.0, 30.0]),
            ("b", &[20.0, f64::NAN]),
            ("c", &[40.0, 30.0]),
        ])
    };
    let keys = &["a", "b", "c"];
    view()
        .w(px(600.0))
        .child(plain("Beside", rows(), keys).child(chart_bar()))
        .child(plain("Piled", rows(), keys).child(chart_bar().stack("s")))
        .child(
            plain("Cut", rows(), keys)
                .child(chart_bar().stack("s").variant(ChartBarVariant::Segmented)),
        )
}

#[test]
fn bars_beside_and_over_each_other_have_a_gap_between_them() {
    let (app, seen) = watched_in::<Gaps>(true, 1600.0);
    let beside = filled(&app, &seen, "Beside");
    assert_eq!(beside.len(), 5);
    assert!(
        (beside[1].left - beside[0].right - 2.0).abs() < 0.1,
        "{beside:?}"
    );
    assert!((beside[2].left - beside[1].right - 2.0).abs() < 0.1);
    let plot = bounds(&app, "label:Piled");
    let piled = filled(&app, &seen, "Piled");
    assert_eq!(piled.len(), 5);
    // The first row, from the top: `c` to 100 of 100, `b`, `a`.
    assert!(
        (piled[0].top - plot.origin.y.0).abs() < 0.1,
        "{plot:?} {piled:?}"
    );
    for pair in piled[..3].windows(2) {
        assert!(
            (pair[1].top - pair[0].bottom - 2.0).abs() < 0.1,
            "{piled:?}"
        );
    }
    // The tops are the values': 40 % of the plot from the bottom, 60 %.
    let bottom = plot.origin.y.0 + plot.size.height.0;
    for (bar, value) in piled[..3].iter().zip([100.0, 60.0, 40.0]) {
        let want = bottom - plot.size.height.0 * value / 100.0;
        assert!((bar.top - want).abs() < 0.1, "{value}: {bar:?}");
    }
    // A row without `b`: `c` stands on `a`.
    assert!((piled[4].top - piled[3].bottom - 2.0).abs() < 0.1);
}

#[test]
fn every_segment_of_a_bar_is_whole_and_the_last_ends_at_the_value() {
    let (app, seen) = watched_in::<Gaps>(true, 1600.0);
    let plot = bounds(&app, "label:Cut");
    let bottom = plot.origin.y.0 + plot.size.height.0;
    let all = filled(&app, &seen, "Cut");
    let first: Vec<_> = all.iter().filter(|r| r.left == all[0].left).collect();
    assert!((first[0].top - plot.origin.y.0).abs() < 0.1, "to the value");
    assert!(
        (first.last().unwrap().bottom - bottom).abs() < 0.1,
        "from 0"
    );
    for pair in first.windows(2) {
        // Over the seam between two series too.
        assert!((pair[1].top - pair[0].bottom - 2.0).abs() < 0.1, "{pair:?}");
    }
    let colors: std::collections::HashSet<_> = first.iter().map(|r| r.color).collect();
    assert_eq!(colors.len(), 3);
    for color in colors {
        let own: Vec<_> = first.iter().filter(|r| r.color == color).collect();
        assert!(own.len() > 1);
        for r in &own {
            assert!((r.height() - own[0].height()).abs() < 0.1, "{own:?}");
            assert!((4.5..=7.5).contains(&r.height()), "{r:?}");
        }
    }
}

#[component]
fn Labels() -> impl IntoElement {
    let n = 12;
    let a: Vec<f64> = (0..n).map(|i| 1000.0 + f64::from(i * 731 % 900)).collect();
    let b: Vec<f64> = (0..n).map(|i| 900.0 + f64::from(i * 517 % 1000)).collect();
    let width = signal(390.0);
    let rows = move || columns(&[("a", &a), ("b", &b)]);
    let again = rows.clone();
    view()
        .w(move || px(width.get()))
        .child(plain("Beside", rows(), &["a", "b"]).child(chart_bar().label(true)))
        .child(plain("Piled", again(), &["a", "b"]).child(chart_bar().stack("s").label(true)))
        .child(
            view()
                .label("Wider")
                .size(px(10.0))
                .on_press(move || width.set(790.0)),
        )
        .child(
            view()
                .label("Narrower")
                .size(px(10.0))
                .on_press(move || width.set(390.0)),
        )
}

/// The labels of the bars of the plot called `label`: the texts over it whose
/// words are numbers above 899, not an axis's.
fn bar_labels(app: &Headless, label: &str) -> Vec<(String, Bounds<Points>)> {
    let plot = bounds(app, &format!("label:{label}"));
    let mut out = Vec::new();
    for text in app.screen().texts() {
        let number: String = text.chars().filter(char::is_ascii_digit).collect();
        if number.parse::<u32>().is_ok_and(|n| n < 900) {
            continue;
        }
        let n = app.screen().count(&format!("text:{text}")).unwrap();
        for i in 0..n {
            let b = bounds(app, &format!("text:{text} >> nth={i}"));
            let inside = b.origin.x.0 >= plot.origin.x.0 - 1.0
                && b.origin.y.0 >= plot.origin.y.0 - 1.0
                && b.origin.y.0 + b.size.height.0 <= plot.origin.y.0 + plot.size.height.0;
            // With the space toward its bar: an axis's text has none.
            let inside = inside && b.size.height.0 > 18.0;
            if inside && !out.contains(&(text.to_string(), b)) {
                out.push((text.to_string(), b));
            }
        }
    }
    out
}

#[test]
fn bar_labels_touch_neither_each_other_nor_a_bar_and_stay_the_same() {
    let (mut app, seen) = watched_in::<Labels>(true, 1600.0);
    let mut counts = Vec::new();
    for label in ["Beside", "Piled"] {
        let labels = bar_labels(&app, label);
        let bars = filled(&app, &seen, label);
        println!(
            "{label}: {} of its bars labeled {labels:?} {bars:?}",
            labels.len()
        );
        assert!(labels.len() >= 3, "{labels:?}");
        counts.push(labels.clone());
        let boxes: Vec<[f32; 4]> = labels
            .iter()
            .map(|(_, b)| {
                let (x, y) = (b.origin.x.0, b.origin.y.0);
                // Without the padding toward its bar.
                [x, y, x + b.size.width.0, y + b.size.height.0 - 4.0]
            })
            .collect();
        let apart = |a: &[f32; 4], b: &[f32; 4]| {
            a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]
        };
        for (i, a) in boxes.iter().enumerate() {
            assert!(boxes[..i].iter().all(|b| apart(a, b)), "{:?}", labels[i]);
            for r in &bars {
                let r = [r.left, r.top, r.right, r.bottom];
                assert!(apart(a, &r), "{:?} over {r:?}", labels[i]);
            }
        }
    }
    // Wider, more of them; back, the same ones.
    app.press("label:Wider").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(bar_labels(&app, "Beside").len() > counts[0].len());
    // A stack's label is its total: 1000 and 900.
    assert!(bar_labels(&app, "Piled").iter().any(|(t, _)| t == "1,900"));
    app.press("label:Narrower").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert_eq!(bar_labels(&app, "Beside"), counts[0]);
    assert_eq!(bar_labels(&app, "Piled"), counts[1]);
}

// ---------------------------------------------------------------------------
// What there is to draw

const SIX: &[&str] = &["a", "b", "c", "d", "e", "f"];

#[component]
fn Few() -> impl IntoElement {
    let one = || columns(&[("a", &[30.0]), ("b", &[20.0])]);
    let none = || columns(&[("a", &[]), ("b", &[])]);
    view()
        .w(px(600.0))
        .child(
            plain("No bars", none(), &["a", "b"])
                .child(chart_grid())
                .child(chart_bar()),
        )
        .child(
            plain("No line", none(), &["a"])
                .child(chart_grid())
                .child(chart_line()),
        )
        .child(plain("One bar", one(), &["a", "b"]).child(chart_bar()))
        .child(plain("One point", one(), &["a"]).child(chart_line()))
        .child(plain("One area", one(), &["a"]).child(chart_area()))
}

#[test]
fn no_rows_draw_the_grid_and_one_row_a_bar_or_a_dot() {
    let (app, seen) = watched_in::<Few>(true, 1600.0);
    // The grid's lines, and no numbers nobody has.
    assert!(app.screen().texts().iter().all(|t| !t.starts_with("0.")));
    let grid = drawn(&app, &seen);
    assert!(
        grid.iter().filter(|p| p.len() >= 8).count() >= 2,
        "{grid:?}"
    );
    for label in ["No bars", "No line"] {
        assert!(filled(&app, &seen, label).is_empty());
        let plot = bounds(&app, &format!("label:{label}"));
        assert!(plot.size.width.0 > 500.0 && plot.size.height.0 > 150.0);
    }
    let bars = filled(&app, &seen, "One bar");
    assert_eq!(bars.len(), 2);
    let plot = bounds(&app, "label:One bar");
    let middle = plot.origin.x.0 + plot.size.width.0 / 2.0;
    assert!(bars[0].width() <= 64.0, "{bars:?}");
    assert!((bars[0].right + bars[1].left - 2.0 * middle).abs() < 0.2);
    // A dot, 8 points across, in the middle of the plot.
    for label in ["One point", "One area"] {
        let plot = bounds(&app, &format!("label:{label}"));
        let x = plot.origin.x.0 + plot.size.width.0 / 2.0;
        let (top, bottom) = (plot.origin.y.0, plot.origin.y.0 + plot.size.height.0);
        let dots = app.screen().layout_nodes();
        let dots = dots.iter().filter(|n| {
            let (o, s) = (n.bounds.origin, n.bounds.size);
            s.width.0 == 8.0
                && s.height.0 == 8.0
                && (o.x.0 + 4.0 - x).abs() < 1.0
                && (top - 5.0..bottom + 5.0).contains(&o.y.0)
        });
        assert!(dots.count() >= 1, "{label}");
    }
}

#[component]
fn Odd() -> impl IntoElement {
    let signs = || columns(&[("a", &[30.0, -20.0]), ("b", &[-10.0, -30.0])]);
    view()
        .w(px(600.0))
        .child(plain("Zeros", columns(&[("a", &[0.0, 0.0])]), &["a"]).child(chart_bar()))
        .child(plain("Same", columns(&[("a", &[5.0, 5.0])]), &["a"]).child(chart_line()))
        .child(plain("Signs", signs(), &["a", "b"]).child(chart_bar().stack("s")))
        .child(plain("Huge", columns(&[("a", &[3e18, 1e18])]), &["a"]).child(chart_bar()))
        .child(plain("Beside", signs(), &["a", "b"]).child(chart_bar().label(true)))
}

#[test]
fn zeros_equal_negative_and_very_large_values() {
    let (app, seen) = watched_in::<Odd>(true, 1600.0);
    let texts = app.screen().texts();
    println!("{texts:?}");
    assert!(filled(&app, &seen, "Zeros").is_empty());
    assert!(texts.contains(&"1.0") && texts.contains(&"0.0"), "0 to 1");
    // Equal values lie in the middle.
    let plot = bounds(&app, "label:Same");
    let line = drawn(&app, &seen)
        .into_iter()
        .find(|p| {
            !p.is_empty()
                && (plot.origin.y.0..plot.origin.y.0 + plot.size.height.0).contains(&p[0].1)
        })
        .unwrap_or_else(|| panic!("{plot:?} {:?}", drawn(&app, &seen)));
    let middle = plot.origin.y.0 + plot.size.height.0 / 2.0;
    assert!((line[0].1 - middle).abs() < 1.0, "{line:?} {plot:?}");
    // 30 up and 10 down from 0; then 20 and 30 down from it, a gap between.
    let plot = bounds(&app, "label:Signs");
    let bars = filled(&app, &seen, "Signs");
    assert_eq!(bars.len(), 4, "{bars:?}");
    let zero = bars[0].bottom;
    assert!((bars[1].top - zero).abs() < 0.1, "{bars:?}");
    assert!((bars[2].top - zero).abs() < 0.1);
    assert!((bars[3].top - bars[2].bottom - 2.0).abs() < 0.1);
    let per = bars[0].height() / 30.0;
    assert!((bars[3].bottom - zero - per * 50.0).abs() < 0.2);
    assert!(bars[3].bottom <= plot.origin.y.0 + plot.size.height.0 + 0.1);
    let bars = filled(&app, &seen, "Huge");
    assert!((bars[0].height() / bars[1].height() - 3.0).abs() < 0.01);
    assert!(texts.contains(&"3e18"), "a short text");
    // Below its bar for a negative value, and inside the plot.
    let bars = filled(&app, &seen, "Beside");
    let plot = bounds(&app, "label:Beside");
    let label = bounds(&app, "text:\u{2212}10");
    assert!(
        label.origin.y.0 >= bars[1].bottom - 0.1,
        "{label:?} {bars:?}"
    );
    let low = bounds(&app, "text:\u{2212}30");
    assert!(low.origin.y.0 + low.size.height.0 <= plot.origin.y.0 + plot.size.height.0 + 0.5);
}

#[component]
fn Many() -> impl IntoElement {
    let rows = columns(&[
        ("a", &[1.0, 1.0]),
        ("b", &[2.0, 2.0]),
        ("c", &[3.0, 3.0]),
        ("d", &[4.0, 4.0]),
        ("e", &[5.0, 5.0]),
        ("f", &[6.0, 6.0]),
    ]);
    view().w(px(600.0)).child(
        plain("Six", rows, SIX)
            .child(chart_bar())
            .child(chart_legend()),
    )
}

#[test]
fn a_sixth_series_takes_the_first_color_again() {
    let (app, seen) = watched::<Many>(true);
    let bars = filled(&app, &seen, "Six");
    assert_eq!(bars.len(), 12);
    let colors: Vec<_> = bars[..6].iter().map(|b| b.color).collect();
    assert_eq!(colors[5], colors[0]);
    let set: std::collections::HashSet<_> = colors.iter().collect();
    assert_eq!(set.len(), 5);
    assert_eq!(Some(colors[0]), light(nsh_ui::theme::semantic::CHART_1));
    assert!(app.screen().shows("f"), "it is in the legend");
}

// ---------------------------------------------------------------------------
// The brush and the reference line

/// A brush and a reference line that keep their own values, and the same whose app
/// takes no change.
#[component]
fn Owned() -> impl IntoElement {
    let said = signal(Vec::<String>::new());
    let held = signal(false);
    view()
        .w(px(600.0))
        .child(
            plain("Free", week(), &["v"])
                .child(chart_line())
                .child(
                    chart_brush()
                        .value(move || held.get().then_some(span(2, 3)))
                        .default_value(Some(span(1, 4)))
                        .on_change(move |v: &ChartBrushValue| {
                            let (a, b) = ends_of(v);
                            said.update(|s| s.push(format!("range {a}-{b}")))
                        })
                        .on_change_end(move |_: &ChartBrushValue| {
                            said.update(|s| s.push("range end".into()))
                        }),
                )
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .value(move || held.get().then_some(150.0))
                        .default_value(Some(200.0))
                        .step(Some(25.0))
                        .label("Target")
                        .on_change(move |v: &f64| said.update(|s| s.push(format!("goal {v}"))))
                        .on_change_end(move |v: &f64| {
                            said.update(|s| s.push(format!("goal end {v}")))
                        }),
                ),
        )
        .child(text(move || {
            format!("range said {}", said.get().join(", "))
        }))
        .child(
            view()
                .label("Hold")
                .size(px(10.0))
                .on_press(move || held.set(true)),
        )
}

/// What the slider called `name` tells a screen reader.
fn value(app: &Headless, name: &str) -> Option<f32> {
    let a = app
        .screen()
        .accessibility(Some(&format!("label:{name}")))
        .unwrap();
    a.and_then(|a| a.value.and_then(|v| v.parse().ok()))
}

#[test]
fn a_brush_and_a_reference_line_keep_their_own_values_or_the_apps() {
    let (mut app, _) = watched::<Owned>(true);
    assert_eq!(value(&app, "Range start"), Some(1.0));
    assert_eq!(value(&app, "Range end"), Some(4.0));
    assert_eq!(value(&app, "Target"), Some(200.0));
    assert!(app.screen().shows("Target 200"));
    // By the keys, a row and a step at a time.
    let focus = |app: &mut Headless, name: &str| {
        for _ in 0..8 {
            app.press_key("Tab").unwrap();
            app.run_for(Duration::from_millis(20)).unwrap();
            if app
                .screen()
                .matches(&format!("label:{name} >> :focus"))
                .unwrap_or(false)
            {
                return;
            }
            let before = words(app);
            app.press_key("ArrowRight").unwrap();
            app.run_for(Duration::from_millis(20)).unwrap();
            let kind = if name == "Target" { "goal" } else { "range" };
            let added = words(app).replace(&before, "");
            if added.contains(kind) {
                return;
            }
        }
        panic!("{name} takes no focus");
    };
    focus(&mut app, "Range start");
    println!("{}", words(&app));
    assert!(says(&app, "range 2-4"), "{}", words(&app));
    focus(&mut app, "Target");
    println!("{}", words(&app));
    assert!(says(&app, "goal 225"), "{}", words(&app));
    assert!(app.screen().shows("Target 225"));
    // The app's values, which it does not change: a drag tells it, and they
    // stay.
    app.press("label:Hold").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(app.screen().shows("Target 150"));
    app.drag(
        "label:Target",
        point(px(0.0), px(-60.0)),
        DragOptions::default(),
    )
    .unwrap();
    app.run_for(Duration::from_millis(200)).unwrap();
    println!("{}", words(&app));
    assert!(says(&app, "goal end"));
    assert!(app.screen().shows("Target 150"));
    assert_eq!(value(&app, "Range start"), Some(2.0));
}

#[component]
fn Fixed() -> impl IntoElement {
    let said = signal(0);
    view()
        .w(px(600.0))
        .child(
            plain("Fixed", week(), &["v"])
                .interactive(false)
                .child(chart_bar())
                .child(
                    chart_reference_line()
                        .value(Some(200.0))
                        .on_change(move |_: &f64| said.update(|n| *n += 1)),
                ),
        )
        .child(
            chart()
                .data(week())
                .x("i")
                .series(series())
                .layout(Axis::Vertical)
                .accessibility_label("Across")
                .child(chart_axis().placement(Placement::Left))
                .child(chart_axis())
                .child(chart_bar().label(true))
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .default_value(Some(200.0))
                        .label("Down"),
                )
                .child(chart_brush())
                .child(chart_line())
                .child(chart_end_label()),
        )
        .child(text(move || format!("range changes {}", said.get())))
}

/// A line that stands still and one the user drags, each over the same rows;
/// under them one that stands still, its tag moved 200 points over the plot.
#[component]
fn Still() -> impl IntoElement {
    let said = signal(Vec::<&'static str>::new());
    let at = signal(None::<u32>);
    let of = move |label: &'static str| {
        plain(label, week(), &["v"])
            .on_hover_change(move |i: &Option<u32>| at.set(*i))
            .child(chart_line())
            .child(chart_tooltip())
    };
    let line = move |label: &'static str| {
        chart_reference_line()
            .label(label)
            .value(Some(200.0))
            .on_change(move |_: &f64| said.update(|all| all.push(label)))
    };
    let stop = move |label: &'static str| {
        view()
            .label(label)
            .size(px(10.0))
            .focusable(true)
            .on_focus(move || said.update(|all| all.push(label)))
    };
    view()
        .w(px(600.0))
        .child(stop("Before"))
        .child(of("Limits").interactive(false).child(line("Unmoved")))
        .child(stop("Between"))
        .child(
            of("Goals")
                .interactive(false)
                .child(line("Moved").draggable(true)),
        )
        .child(stop("After"))
        .child(of("Hover").child(line("Limit").tag_style(|s| s.translate_x(px(-200.0)))))
        .child(text(move || {
            format!("range row {:?} said {}", at.get(), said.get().join(", "))
        }))
}

#[test]
fn a_line_that_stands_still_is_a_text_and_no_stop_of_the_keys() {
    let (mut app, _) = watched_in::<Still>(true, 1400.0);
    // Its label and its value, as text; no slider.
    assert!(app.screen().shows("Unmoved 200"));
    let count = |what: &str| app.screen().count(what).unwrap();
    assert_eq!(count("label:Unmoved"), 0);
    assert_eq!(count("role:adjustable[Unmoved]"), 0);
    assert_eq!(count("role:adjustable[Moved]"), 1);
    for _ in 0..4 {
        app.press_key("Tab").unwrap();
        app.press_key("ArrowUp").unwrap();
        app.run_for(Duration::from_millis(50)).unwrap();
    }
    assert!(
        words(&app).ends_with("said Before, Between, Moved, After"),
        "{}",
        words(&app)
    );
}

#[test]
fn a_line_that_stands_still_leaves_the_pointer_to_the_plot() {
    let (mut app, _) = watched_in::<Still>(true, 1400.0);
    let tag = bounds(&app, "text:Limit 200");
    let plot = bounds(&app, "label:Hover");
    let right = plot.origin.x.0 + plot.size.width.0;
    assert!(tag.origin.x.0 + tag.size.width.0 - 200.0 < right);
    app.hover("text:Limit 200").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(says(&app, "row Some"), "{}", words(&app));
    // Dragged, it stays where it is and says nothing.
    let by = point(px(20.0), px(60.0));
    app.drag("text:Limit 200", by, DragOptions::default())
        .unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(words(&app).ends_with("said "), "{}", words(&app));
    assert_eq!(bounds(&app, "text:Limit 200"), tag);
}

#[component]
fn Unknown() -> impl IntoElement {
    let limit = signal(None::<f64>);
    let of = |label: &'static str| plain(label, week(), &["v"]).child(chart_line());
    view()
        .w(px(600.0))
        .child(of("Bare"))
        .child(
            of("Late").child(
                chart_reference_line()
                    .label("Limit")
                    .value(move || limit.get()),
            ),
        )
        .child(of("Free").child(chart_reference_line().label("Goal").draggable(true)))
        .child(
            view()
                .label("Know")
                .size(px(10.0))
                .on_press(move || limit.set(Some(200.0))),
        )
}

#[test]
fn a_line_without_a_value_is_not_drawn_unless_the_user_can_set_it() {
    common::warnings();
    let (mut app, _) = watched_in::<Unknown>(true, 900.0);
    let says =
        |app: &Headless, what: &str| app.screen().texts().iter().any(|t| t.starts_with(what));
    assert!(
        !says(&app, "Limit") && says(&app, "Goal 350"),
        "{:?}",
        app.screen().texts()
    );
    assert!(common::warned(
        "a `ChartReferenceLine` draws nothing without a `value`"
    ));
    // The chart does not wait for it, nor has it a column beside the plot.
    assert_eq!(opacity(&app, "Late"), 1.0);
    let wide = |app: &Headless, label: &str| bounds(app, &format!("label:{label}")).size.width;
    assert_eq!(wide(&app, "Late"), wide(&app, "Bare"));
    // Its boxes are around the plot, 4 points past it at each side.
    let boxes = |app: &Headless| {
        let plot = bounds(app, "label:Late");
        let nodes = app.screen().layout_nodes();
        let around = |b: &Bounds<Points>| {
            b.origin.y.0 == plot.origin.y.0 - 4.0 && b.size.height.0 == plot.size.height.0 + 8.0
        };
        nodes
            .iter()
            .filter(|n| n.clips && around(&n.bounds))
            .count()
    };
    assert_eq!(boxes(&app), 0);
    app.press("label:Know").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(says(&app, "Limit 200"), "{:?}", app.screen().texts());
    assert_eq!(boxes(&app), 1);
    assert!(wide(&app, "Late") < wide(&app, "Bare"));
}

/// The middle of a still line's words as drawn, from its box, half of whose
/// size a transform takes from where it was laid out: 24 points tall, or 8
/// wider on each side than the words.
fn still_tag(app: &Headless, words: &str, across: bool) -> (f32, f32) {
    let b = bounds(app, &format!("text:{words}"));
    match across {
        true => (b.origin.x.0 - 8.0, b.origin.y.0),
        false => (b.origin.x.0, b.origin.y.0 + b.size.height.0 / 2.0 - 12.0),
    }
}

#[component]
fn Tags() -> impl IntoElement {
    let of = |label: &'static str, name: &'static str, axis: Axis, moves: bool| {
        plain(label, week(), &["v"])
            .layout(axis)
            .child(chart_bar())
            .child(
                chart_reference_line()
                    .default_value(Some(200.0))
                    .label(name)
                    .draggable(moves),
            )
    };
    view()
        .w(px(600.0))
        .child(of("A", "held", Axis::Horizontal, false))
        .child(of("B", "free", Axis::Horizontal, true))
        .child(of("C", "held up", Axis::Vertical, false))
        .child(of("D", "free up", Axis::Vertical, true))
}

#[test]
fn a_still_lines_tag_stands_where_a_handle_would() {
    let (app, _) = watched_in::<Tags>(true, 1200.0);
    let at = |plot: &str, name: &str, across: bool| {
        let plot = bounds(&app, &format!("label:{plot}"));
        let words = bounds(&app, &format!("text:{name} 200"));
        (plot, words, still_tag(&app, &format!("{name} 200"), across))
    };
    // Beside the plot, on the line; its column is no wider than its words.
    let (plot, words, mid) = at("A", "held", false);
    let line = plot.origin.y.0 + plot.size.height.0 * (1.0 - 200.0 / 350.0);
    let right = plot.origin.x.0 + plot.size.width.0;
    println!("{plot:?} {words:?}");
    assert!((mid.1 - line).abs() <= 1.0, "{mid:?} {line}");
    assert!((right..right + 24.0).contains(&words.origin.x.0));
    assert!(plot.size.width >= at("B", "free", false).0.size.width);
    // Across bars above the plot, over the value.
    let (plot, words, mid) = at("C", "held up", true);
    let line = plot.origin.x.0 + plot.size.width.0 * 200.0 / 350.0;
    assert!((mid.0 - line).abs() <= 1.0, "{mid:?} {line}");
    assert!(words.origin.y.0 + words.size.height.0 <= plot.origin.y.0);
    assert_eq!(plot.size.height, at("D", "free up", true).0.size.height);
}

#[test]
fn across_bars_a_reference_line_stands_upright_and_a_brush_warns_and_draws_nothing() {
    common::warnings();
    let (mut app, seen) = watched::<Fixed>(true);
    for part in ["ChartBrush", "ChartLine", "ChartEndLabel"] {
        assert!(
            common::warned(&format!("a `{part}` draws nothing")),
            "{part}"
        );
    }
    let once = |app: &Headless| app.screen().count("label:Range start").unwrap();
    assert_eq!(once(&app), 0);
    // From the left: 0 to 350 over the plot's width.
    let plot = bounds(&app, "label:Across");
    let bars = filled(&app, &seen, "Across");
    let first = bars.iter().find(|b| b.width() > 1.0).unwrap();
    assert!((first.left - plot.origin.x.0).abs() < 0.1, "{first:?}");
    // Each bar's value after it, where the room is.
    let after = bounds(&app, "text:120");
    assert!(after.origin.x.0 >= first.right - 0.1, "{after:?} {first:?}");
    let widest = bars.iter().map(Filled::width).fold(0.0, f32::max);
    let per = widest / 305.0;
    let x = stood(bounds(&app, "label:Down")).0;
    assert!(
        (x - plot.origin.x.0 - per * 200.0).abs() <= 1.0,
        "{x} {per}"
    );
    app.drag(
        "label:Down",
        point(px(per * 50.0), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    assert!(app.screen().shows("Down 250"), "{:?}", app.screen().texts());
}

// ---------------------------------------------------------------------------
// The hover, the layout direction, motion, the look

#[component]
fn Hovered() -> impl IntoElement {
    let at = signal(Vec::<Option<u32>>::new());
    let one = move |label: &'static str, interactive: bool| {
        plain(label, week(), &["v"])
            .interactive(interactive)
            .on_hover_change(move |i: &Option<u32>| at.update(|all| all.push(*i)))
            .child(chart_line())
            .child(
                chart_tooltip()
                    .app_class("bg-[#ff0000]")
                    .value_class("text-[#00ff00]"),
            )
    };
    view()
        .w(px(600.0))
        .child(one("On", true))
        .child(one("Off", false))
        .child(text(move || format!("range hovered {:?}", at.get())))
}

#[test]
fn the_pointer_and_the_keys_show_a_row_unless_it_is_not_interactive() {
    let (mut app, _) = watched::<Hovered>(true);
    app.hover("label:Off").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(says(&app, "hovered []"), "{}", words(&app));
    assert!(!app.screen().shows("173"));
    app.hover("label:On").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    // The plot's middle: the fourth of seven rows.
    assert!(says(&app, "hovered [Some(3)]"), "{}", words(&app));
    assert!(app.screen().shows("173"));
    let read = app
        .screen()
        .accessibility(Some("label:On"))
        .unwrap()
        .unwrap();
    assert_eq!(read.value.as_deref(), Some("3, v 173"));
    // The app's classes over the library's.
    let value = app.screen().span_style("text:173").unwrap();
    assert_eq!(value.color.0, 0x00ff00ff);
    app.press_key("Tab").unwrap();
    app.press_key("Home").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(app.screen().shows("120"), "{}", words(&app));
    app.press_key("ArrowRight").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(app.screen().shows("305"), "{}", words(&app));
    app.press_key("Escape").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(words(&app).trim_end().ends_with("None]"), "{}", words(&app));
}

#[test]
fn a_right_to_left_layout_draws_the_plot_the_same() {
    let app = common::start_rtl::<Handles>();
    let (ltr, _) = watched::<Handles>(true);
    for name in ["Range start", "Range end", "Reference line"] {
        let (a, b) = (
            stands(&app, name)[0].0 - bounds(&app, "label:Points").origin.x.0,
            stands(&ltr, name)[0].0 - bounds(&ltr, "label:Points").origin.x.0,
        );
        assert!((a - b).abs() <= 1.0, "{name}: {a} {b}");
    }
    let mut app = app;
    let step = bounds(&app, "label:Points").size.width.0 / 6.0;
    app.drag(
        "label:Range end >> nth=0",
        point(px(step), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    assert!(says(&app, "range 1-5"), "{}", words(&app));
}

#[component]
fn Worded() -> impl IntoElement {
    view().w(px(600.0)).child(
        chart()
            .data(week())
            .x("i")
            .series(series())
            .accessibility_label("Worded")
            .child(chart_line())
            .child(chart_tooltip())
            .child(chart_legend()),
    )
}

#[test]
fn the_tooltips_and_the_legends_rows_follow_the_reading_direction() {
    for rtl in [false, true] {
        let mut app = if rtl {
            common::start_rtl::<Worded>()
        } else {
            watched::<Worded>(true).0
        };
        app.hover("label:Worded").unwrap();
        app.run_for(Duration::from_millis(100)).unwrap();
        let plot = bounds(&app, "label:Worded");
        let bottom = plot.origin.y.0 + plot.size.height.0;
        let of = |text: &str, legend: bool| {
            app.screen()
                .layout_nodes()
                .into_iter()
                .filter(|n| n.text.as_ref().is_some_and(|t| *t.text.text == *text))
                .map(|n| n.bounds)
                .find(|b| (b.origin.y.0 > bottom) == legend)
                .unwrap_or_else(|| panic!("no {text}: {:?}", app.screen().texts()))
        };
        let before = |a: Bounds<Points>, b: Bounds<Points>| match rtl {
            true => b.origin.x.0 + b.size.width.0 <= a.origin.x.0,
            false => a.origin.x.0 + a.size.width.0 <= b.origin.x.0,
        };
        // The series in their order, and in the tooltip each before its value.
        assert!(before(of("Visits", true), of("Sales", true)), "rtl {rtl}");
        assert!(before(of("Visits", false), of("173", false)), "rtl {rtl}");
        assert!(before(of("Sales", false), of("86.5", false)), "rtl {rtl}");
    }
}

#[component]
fn Themed() -> impl IntoElement {
    let bars = |label: &'static str| plain(label, week(), &["v"]).child(chart_bar());
    view().w(px(600.0)).child(bars("Outside")).child(
        nsh_ui::theme_scope()
            .tokens(
                nsh_ui::ScopeTokens::new()
                    .set("chart-1", "#2563eb")
                    .set("chart-height", 120.0),
            )
            .child(bars("Inside"))
            .child(
                plain("Classed", week(), &["v"])
                    .app_class("h-[90px]")
                    .child(chart_bar().bar_class("fill-[#ff0000]")),
            ),
    )
}

#[test]
fn a_scoped_token_reaches_the_look_and_the_apps_class_wins() {
    let (app, seen) = watched::<Themed>(true);
    let color = |label: &str| Some(filled(&app, &seen, label)[0].color);
    assert_eq!(color("Outside"), light(nsh_ui::theme::semantic::CHART_1));
    assert_eq!(color("Inside"), common::css("#2563eb"));
    assert_eq!(color("Classed"), common::css("#ff0000"));
    let tall = |label: &str| bounds(&app, &format!("label:{label}")).size.height.0;
    assert_eq!(tall("Outside") - tall("Inside"), 120.0);
    assert_eq!(tall("Inside") - tall("Classed"), 30.0);
}

#[test]
fn a_streams_labels_are_centered_on_their_ticks_and_cut_at_the_plots_sides() {
    let (mut app, _) = watched::<Window>(true);
    app.run_for(Duration::from_millis(3_200)).unwrap();
    let plot = bounds(&app, "label:Stream");
    let per = plot.size.width.0 / 10.0;
    let mut at = Vec::new();
    for n in 0..40 {
        let Ok(Some(l)) = app.screen().layout(&format!("text:{n} >> nth=0")) else {
            continue;
        };
        if l.bounds.origin.y.0 >= plot.origin.y.0 + plot.size.height.0 {
            at.push((n as f32, l.bounds.origin.x.0 + l.bounds.size.width.0 / 2.0));
        }
    }
    println!("{at:?}, {per} a second");
    assert!(at.len() >= 4);
    // Every one as far from the first as its value, at the edges too: none
    // moved inward to stay on the plot.
    for (n, x) in &at {
        let want = at[0].1 + (n - at[0].0) * per;
        assert!((x - want).abs() <= 1.0, "{n} at {x}, not {want}");
    }
}

#[test]
fn with_reduced_motion_a_stream_goes_to_each_row_at_once() {
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(600.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..nsh_engine::EngineConfig::new(nsh_testing::windowed_root::<Window>())
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    config.environment.reduce_motion = true;
    let mut app = Headless::start(config).unwrap();
    let seen = watch(&mut app);
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(3_050)).unwrap();
    // The graph's clock has not moved: what shows is where things are.
    let plot = bounds(&app, "label:Stream");
    let line = drawn(&app, &seen)
        .into_iter()
        .find(|p| p.len() >= 11)
        .unwrap();
    let right = plot.origin.x.0 + plot.size.width.0;
    assert!(
        (line.last().unwrap().0 - right).abs() < 0.5,
        "{line:?} {right}"
    );
}

// ---------------------------------------------------------------------------
// The newest value's tag

/// The default theme, then every theme of the registry.
fn palettes() -> Vec<(String, nsh_ui::ScopeTokens)> {
    let mut out = vec![("default".to_owned(), nsh_ui::ScopeTokens::new())];
    let folder = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("registry");
    let mut files: Vec<_> = std::fs::read_dir(folder)
        .unwrap()
        .map(|f| f.unwrap().path())
        .collect();
    files.sort();
    for path in files {
        let item: serde_json::Value =
            serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
        let color =
            |side: &str, name: &str| item["cssVars"][side][name].as_str().map(str::to_owned);
        // The index of the others.
        if item["cssVars"].is_null() {
            continue;
        }
        let names = ["background", "card", "foreground"]
            .map(str::to_owned)
            .into_iter()
            .chain((1..=5).map(|i| format!("chart-{i}")));
        let mut tokens = nsh_ui::ScopeTokens::new();
        for name in names {
            // One it leaves out is the default's.
            if let (Some(l), Some(d)) = (color("light", &name), color("dark", &name)) {
                tokens = tokens.set_light_dark(&name, &l, &d);
            }
        }
        out.push((path.file_stem().unwrap().to_string_lossy().into(), tokens));
    }
    out
}

/// What a chart stands on in the theme around it: the page, a card, and each
/// series' color.
#[component]
fn Behind() -> impl IntoElement {
    use nsh_ui::theme::semantic::*;
    let t = nsh_ui::theme::theme();
    let of = [
        BACKGROUND, CARD, CHART_1, CHART_2, CHART_3, CHART_4, CHART_5,
    ];
    view()
        .flex_row()
        .children(of.map(|token| view().size(px(4.0)).bg(t.color(token))))
}

/// A chart in each of the palettes, whose newest values no other has.
#[component]
fn Tagged() -> impl IntoElement {
    let keys = &["a", "b", "c", "d", "e"];
    view()
        .w(px(600.0))
        .children(palettes().into_iter().enumerate().map(|(i, (_, tokens))| {
            let at = |s: usize| [100.0, (1011 + 100 * i + s) as f64];
            let values: Vec<[f64; 2]> = (0..5).map(at).collect();
            let all: Vec<_> = keys
                .iter()
                .copied()
                .zip(values.iter().map(|v| &v[..]))
                .collect();
            nsh_ui::theme_scope().tokens(tokens).child(
                view()
                    .child(
                        view()
                            .accessible(true)
                            .label(format!("behind {i}"))
                            .child(behind()),
                    )
                    .child(
                        plain("Tags", columns(&all), keys)
                            .child(chart_line())
                            .child(chart_end_label()),
                    ),
            )
        }))
}

/// `Root` in a window 800 by 6000, in light or in dark.
fn in_scheme<C: nsh_core::element::Component>(dark: bool) -> Headless
where
    C::Props: Default,
{
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(6000.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..nsh_engine::EngineConfig::new(nsh_testing::windowed_root::<C>())
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    config.environment.color_scheme = match dark {
        true => nsh_core::platform::ColorScheme::Dark,
        false => nsh_core::platform::ColorScheme::Light,
    };
    let mut app = Headless::start(config).unwrap();
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    app
}

/// The color of the text and the background of the tag around it.
fn tag_of(app: &Headless, text: &str) -> [nsh_core::Hsla; 2] {
    let words = app.screen().span_style(text).unwrap().color.0;
    let tag = format!("view:{}", common::parent_of(app, text));
    let fill = common::fill(app, &tag).expect("a filled tag");
    [words, fill].map(|c| nsh_core::Hsla::from(nsh_core::Color(c)))
}

#[test]
fn a_newest_values_tag_is_a_tint_of_its_color_that_reads_on_the_page_and_on_a_card() {
    let names: Vec<_> = palettes().into_iter().map(|(name, _)| name).collect();
    assert!(names.len() > 12, "{names:?}");
    for dark in [false, true] {
        let app = in_scheme::<Tagged>(dark);
        for (i, name) in names.iter().enumerate() {
            let behind = common::node_of(&app, &format!("label:behind {i}"));
            let row = app
                .screen()
                .layout_nodes()
                .iter()
                .find(|n| n.parent == behind)
                .unwrap()
                .id;
            let colors: Vec<nsh_core::Hsla> = app
                .screen()
                .layout_nodes()
                .iter()
                .filter(|n| n.parent == row)
                .map(|n| common::fill(&app, &format!("view:{}", n.id)).unwrap())
                .map(|c| nsh_core::Color(c).into())
                .collect();
            let (page, card) = (colors[0], colors[0].blend(colors[1]));
            for s in 0..5 {
                let n = 1011 + 100 * i + s;
                let [words, fill] = tag_of(&app, &format!("text:{},{:03}", n / 1000, n % 1000));
                let what = format!("{name}, chart-{}, dark {dark}", s + 1);
                let least = if dark { 0.22 } else { 0.16 };
                assert!(fill.a > least - 0.01, "{what}: {}", fill.a);
                for behind in [page, card] {
                    let tint = behind.blend(fill);
                    let (reads, stands) = (tint.contrast_ratio(words), behind.contrast_ratio(tint));
                    println!(
                        "{what}: alpha {:.2}, words {reads:.2}, tag {stands:.2}",
                        fill.a
                    );
                    assert!(reads >= 4.5, "{what}: words {reads}");
                    assert!(stands >= 1.09, "{what}: tag {stands}");
                }
                // The series' own color, where the page leaves it at that.
                let own = nsh_core::Rgba::from(colors[2 + s]);
                let tint = nsh_core::Rgba::from(fill);
                for (a, b) in [(own.r, tint.r), (own.g, tint.g), (own.b, tint.b)] {
                    assert!((a - b).abs() < 0.02, "{what}: {own:?} {tint:?}");
                }
            }
        }
    }
}

/// A tag in the app's own colors, and one with only its background.
#[component]
fn OwnTags() -> impl IntoElement {
    let one = |v: f64| plain("Own", columns(&[("a", &[100.0, v])]), &["a"]).child(chart_line());
    view()
        .w(px(600.0))
        .child(
            one(111.0).child(
                chart_end_label()
                    .tag_class("bg-[#112233]")
                    .label_class("text-[#ffeedd]"),
            ),
        )
        .child(one(222.0).child(chart_end_label().tag_class("bg-[#112233]")))
        .child(one(333.0).child(chart_end_label()))
}

#[test]
fn an_app_sets_a_tags_background_and_words() {
    let app = in_scheme::<OwnTags>(false);
    let hex = |c: nsh_core::Hsla| c.to_hex().to_lowercase();
    let [words, fill] = tag_of(&app, "text:111");
    assert_eq!([hex(words), hex(fill)], ["#ffeedd", "#112233"]);
    let [words, fill] = tag_of(&app, "text:222");
    assert_eq!(hex(fill), "#112233");
    assert_eq!(words, tag_of(&app, "text:333")[0]);
}

// ---------------------------------------------------------------------------
// The texts of the app's functions

/// The TSX app at `entry` in a window 800 by `height`, watched from its first
/// batch.
fn watched_tsx(entry: &str, height: f32) -> (Headless, Arc<Mutex<Seen>>) {
    let sets = vec![nsh_base::registry(), nsh_ui::registry()];
    let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(entry);
    let bundle = nsh_testing::compile_tsx(&path, &sets).unwrap();
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(height)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ui_sets: sets,
        ..nsh_engine::EngineConfig::new(bundle)
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    let mut app = Headless::start(config).unwrap();
    let seen = watch(&mut app);
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    (app, seen)
}

/// How many of the week's bars have their label.
fn week_labels(app: &Headless, unit: &str) -> usize {
    let texts = app.screen().texts();
    let of = |v: &f64| texts.iter().any(|t| **t == *format!("{v}{unit}"));
    WEEK.iter().filter(|v| of(v)).count()
}

fn opacity(app: &Headless, label: &str) -> f32 {
    let look = app.screen().view_style(&format!("label:{label}"));
    look.unwrap().unwrap().opacity
}

/// What a screen reader hears of `label`'s value.
fn heard(app: &Headless, label: &str) -> String {
    let read = app.screen().accessibility(Some(&format!("label:{label}")));
    read.unwrap().unwrap().value.unwrap_or_default()
}

#[test]
fn a_js_formats_texts_stay_as_the_pointer_the_line_and_the_ticks_move() {
    let (mut app, _) = watched_tsx("tests/tsx/chart_format.tsx", 1200.0);
    let all = |app: &Headless, when: &str, goal: &str| {
        assert_eq!(
            week_labels(app, "u"),
            7,
            "{when}: {:?}",
            app.screen().texts()
        );
        assert!(
            app.screen().shows(goal),
            "{when}: {:?}",
            app.screen().texts()
        );
        assert!(app.screen().shows("100u"), "{when}: the axis");
    };
    all(&app, "at first", "Goal 200u");
    app.hover("label:Tip").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    all(&app, "hovered", "Goal 200u");
    app.hover("label:NoTip").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    all(&app, "left", "Goal 200u");
    app.press("label:Raise").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    all(&app, "a new goal", "Goal 205u");
    // More texts than are kept: those that show stay.
    app.press("label:Many").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    app.press("label:Few").unwrap();
    app.press("label:Raise").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    all(&app, "after 2,100 others", "Goal 210u");
}

#[test]
fn an_axis_format_gets_each_ticks_index() {
    let (app, _) = watched_tsx("tests/tsx/chart_format.tsx", 1200.0);
    for text in ["r1#0", "r3#1", "r5#2", "zero", "hundred", "two hundred"] {
        assert!(
            app.screen().shows(text),
            "{text}: {:?}",
            app.screen().texts()
        );
    }
}

#[test]
fn a_screen_reader_hears_a_js_formats_values_without_a_tooltip() {
    let (mut app, _) = watched_tsx("tests/tsx/chart_format.tsx", 1200.0);
    app.hover("label:NoTip").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(heard(&app, "NoTip"), "3, Visits 173w");
}

#[test]
fn a_newest_value_is_never_blank_while_its_text_is_on_the_way() {
    let (mut app, _) = watched_tsx("tests/tsx/chart_format.tsx", 1200.0);
    let blank = Arc::new(Mutex::new(Vec::<String>::new()));
    let into = blank.clone();
    app.observe(move |_, batch| {
        for item in &batch.items {
            into.lock().unwrap().push(format!("{item:?}"));
        }
    });
    assert!(app.screen().shows("246s"), "{:?}", app.screen().texts());
    app.press("label:Next").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(app.screen().shows("253s"), "{:?}", app.screen().texts());
    let items = blank.lock().unwrap();
    let texts: Vec<_> = items.iter().filter(|i| i.contains("text")).collect();
    assert!(!items.iter().any(|i| i.contains("text: \"\"")), "{texts:?}");
}

#[test]
fn a_reference_line_whose_value_comes_later_comes_with_its_words() {
    let (mut app, _) = watched_tsx("tests/tsx/chart_late.tsx", 600.0);
    assert_eq!(opacity(&app, "Late"), 1.0);
    assert!(
        app.screen().shows("300u") && !app.screen().texts().iter().any(|t| t.contains("Limit"))
    );
    let sent = Arc::new(Mutex::new(Vec::<String>::new()));
    let into = sent.clone();
    app.observe(move |_, batch| {
        for item in &batch.items {
            into.lock().unwrap().push(format!("{item:?}"));
        }
    });
    app.press("label:Know").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(
        app.screen().shows("Limit 207u"),
        "{:?}",
        app.screen().texts()
    );
    // The function answers a turn later: meanwhile the chart does not go, nor
    // is there a tag without its value.
    let sent = sent.lock().unwrap();
    let limits: Vec<_> = sent.iter().filter(|i| i.contains("Limit")).collect();
    assert!(
        !limits.is_empty() && limits.iter().all(|i| i.contains("Limit 207u")),
        "{limits:?}"
    );
    let gone: Vec<_> = sent.iter().filter(|i| i.contains("opacity: 0.0")).collect();
    assert!(gone.is_empty(), "{gone:?}");
}

// ---------------------------------------------------------------------------
// Ticks and rows that are not there

#[component]
fn Ticked() -> impl IntoElement {
    let of = |label: &'static str, ticks: Vec<f64>| {
        chart()
            .data(week())
            .x("i")
            .series(series())
            .accessibility_label(label)
            .child(chart_axis().tick_values(Some(ticks)))
            .child(
                chart_axis()
                    .placement(Placement::Left)
                    .tick_values(Some(vec![0.0, 200.0, 9_000.0])),
            )
            .child(chart_line())
    };
    let none = columns(&[("v", &[])]);
    view()
        .w(px(600.0))
        .child(of("Some", vec![0.0, 3.0, 12.0, 2.5, -1.0, f64::NAN]))
        .child(of("None", vec![40.0]))
        .child(
            plain("Empty", none, &["v"])
                .child(
                    chart_axis()
                        .placement(Placement::Top)
                        .tick_values(Some(vec![0.0])),
                )
                .child(chart_line()),
        )
}

#[test]
fn ticks_without_a_row_are_left_out_and_hide_nothing() {
    let (app, _) = watched::<Ticked>(true);
    for label in ["Some", "None", "Empty"] {
        assert_eq!(opacity(&app, label), 1.0, "{label}");
    }
    let texts = app.screen().texts();
    let names: Vec<_> = texts
        .iter()
        .filter(|t| t.len() == 1 && ***t != *"0")
        .collect();
    assert!(names.len() == 1 && *names[0] == "3", "{texts:?}");
    assert!(!app.screen().shows("9,000"));
}

/// A brush whose rows go from 7 to 2 at its first change.
#[component]
fn Shrinking() -> impl IntoElement {
    let n = signal(7_usize);
    let said = signal(Vec::<(u32, u32)>::new());
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(move || columns(&[("v", &WEEK[..n.get()])]))
                .x("i")
                .series(vec![ChartSeries::new("v", "V")])
                .accessibility_label("Shrinks")
                .child(chart_line())
                .child(chart_brush().default_value(Some(span(1, 5))).on_change(
                    move |v: &ChartBrushValue| {
                        said.update(|s| s.push(ends_of(v)));
                        n.set(2);
                    },
                )),
        )
        .child(text(move || format!("range said {:?}", said.get())))
}

#[test]
fn a_dragged_stretch_stays_on_the_rows_there_are() {
    use std::sync::atomic::{AtomicUsize, Ordering};
    static PANICS: AtomicUsize = AtomicUsize::new(0);
    let before = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        if info.to_string().contains("min > max") {
            PANICS.fetch_add(1, Ordering::SeqCst);
        }
        before(info);
    }));
    let (mut app, _) = watched::<Shrinking>(true);
    app.drag(
        "label:Range stretch",
        point(px(-200.0), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(PANICS.load(Ordering::SeqCst), 0);
    println!("{}", words(&app));
    // Every row it told of was there: 7, then 2.
    assert!(says(&app, "said [(0, 4)"), "{}", words(&app));
    assert!(!words(&app)[18..].contains(", 5)"), "{}", words(&app));
    let end = stands(&app, "Range end")[0].0;
    let plot = bounds(&app, "label:Shrinks");
    assert!((end - plot.origin.x.0 - plot.size.width.0).abs() <= 1.0);
}

#[component]
fn TooFew() -> impl IntoElement {
    let said = signal(Vec::<(u32, u32)>::new());
    let of = move |label: &'static str, rows: usize| {
        plain(label, columns(&[("v", &WEEK[..rows])]), &["v"])
            .child(chart_line())
            .child(
                chart_brush()
                    .on_change(move |v: &ChartBrushValue| said.update(|s| s.push(ends_of(v)))),
            )
    };
    view()
        .w(px(600.0))
        .child(of("One", 1))
        .child(of("None", 0))
        .child(text(move || format!("range said {:?}", said.get())))
}

#[test]
fn a_brush_over_fewer_than_two_rows_has_no_handles() {
    let (mut app, _) = watched::<TooFew>(true);
    assert_eq!(app.screen().count("label:Range start").unwrap(), 0);
    for _ in 0..6 {
        app.press_key("Tab").unwrap();
        app.press_key("ArrowRight").unwrap();
        app.run_for(Duration::from_millis(20)).unwrap();
    }
    assert_eq!(words(&app).trim_end(), "range said []");
}

// ---------------------------------------------------------------------------
// A reference line beside the data

#[component]
fn Lines() -> impl IntoElement {
    let near = signal(200.0);
    let fixed = signal(false);
    let far = signal(1_000.0);
    let own = |a: f64, b: f64| {
        Some(ChartScale::Linear {
            domain: Some([a, b]),
            reverse: false,
        })
    };
    view()
        .w(px(600.0))
        .child(
            plain("Whole", week(), &["v"])
                .child(chart_line().curve(ChartCurve::Linear))
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .label("Far")
                        .value(move || Some(far.get()))
                        .on_change(move |v: &f64| far.set(*v)),
                ),
        )
        .child(
            plain("Cut", week(), &["v"])
                .y_scale(own(100.0, 300.0))
                .child(chart_line())
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .label("Above")
                        .default_value(Some(1_000.0)),
                )
                .child(chart_reference_line().label("Below").value(Some(-20.0))),
        )
        .child(
            plain("Kept", week(), &["v"]).child(chart_line()).child(
                chart_reference_line()
                    .label("Stuck")
                    .value(move || Some(near.get()))
                    .draggable(move || !fixed.get())
                    .on_change(move |v: &f64| {
                        near.set(*v);
                        fixed.set(true);
                    }),
            ),
        )
        .child(
            view()
                .label("Set")
                .size(px(10.0))
                .on_press(move || near.set(110.0)),
        )
}

#[test]
fn a_reference_line_past_the_data_is_on_the_scale_and_says_what_it_is() {
    let (mut app, seen) = watched_in::<Lines>(true, 1200.0);
    assert!(
        app.screen().shows("Far 1,000"),
        "{:?}",
        app.screen().texts()
    );
    assert_eq!(value(&app, "Far"), Some(1_000.0));
    // Among the axis's values, so where it says.
    let top = bounds(&app, "text:1,000");
    let plot = bounds(&app, "label:Whole");
    assert!(
        (stood(bounds(&app, "label:Far")).1 - plot.origin.y.0).abs() <= 1.0,
        "{top:?}"
    );
    // The scale holds still under the drag, then holds the data and the line.
    let peak = |app: &Headless, t: f64| {
        settle(&seen, t);
        let plot = bounds(app, "label:Whole");
        let all = drawn(app, &seen);
        let line = all
            .iter()
            .find(|p| p.len() >= 7 && inside(&plot, p))
            .unwrap();
        line.iter().map(|p| p.1).fold(f32::MAX, f32::min)
    };
    let at = peak(&app, 100.0);
    app.drag_and_hold(
        "label:Far",
        point(px(0.0), px(80.0)),
        DragOptions::default(),
    )
    .unwrap();
    assert!(
        (peak(&app, 200.0) - at).abs() < 0.5,
        "the scale moved under the drag"
    );
    assert!(!app.screen().shows("Far 1,000"));
    app.drop_held().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    let now = peak(&app, 300.0);
    assert!(now < at - 5.0, "{at} {now}");
}

/// All of `points` are in `plot` or a few points from it.
fn inside(plot: &Bounds<Points>, points: &[(f32, f32)]) -> bool {
    let (o, s) = (plot.origin, plot.size);
    points.iter().all(|(x, y)| {
        (o.x.0 - 9.0..=o.x.0 + s.width.0 + 9.0).contains(x)
            && (o.y.0 - 9.0..=o.y.0 + s.height.0 + 9.0).contains(y)
    })
}

#[test]
fn a_reference_line_off_the_apps_scale_rests_at_its_edge_and_says_the_real_value() {
    let (mut app, _) = watched_in::<Lines>(true, 1200.0);
    let plot = bounds(&app, "label:Cut");
    let (top, bottom) = (plot.origin.y.0, plot.origin.y.0 + plot.size.height.0);
    assert!(
        app.screen().shows("Above 1,000 \u{2191}"),
        "{:?}",
        app.screen().texts()
    );
    assert!(
        app.screen().shows("Below \u{2212}20 \u{2193}"),
        "{:?}",
        app.screen().texts()
    );
    assert_eq!(value(&app, "Above"), Some(1_000.0));
    assert_eq!(app.screen().count("label:Below").unwrap(), 0);
    assert!((stood(bounds(&app, "label:Above")).1 - top).abs() <= 1.0);
    let below = still_tag(&app, "Below \u{2212}20 \u{2193}", false);
    assert!((below.1 - bottom).abs() <= 1.0);
    // Dragged from the edge it goes with the pointer: half the plot down is
    // the middle of the scale.
    let half = plot.size.height.0 / 2.0;
    app.drag(
        "label:Above",
        point(px(0.0), px(half)),
        DragOptions::default(),
    )
    .unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(
        app.screen().shows("Above 200"),
        "{:?}",
        app.screen().texts()
    );
    assert!((stood(bounds(&app, "label:Above")).1 - top - half).abs() <= 2.0);
}

#[test]
fn a_reference_line_shows_the_apps_value_after_its_handle_went_under_a_drag() {
    let (mut app, _) = watched_in::<Lines>(true, 1200.0);
    let _ = app.drag(
        "label:Stuck",
        point(px(0.0), px(-40.0)),
        DragOptions::default(),
    );
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(
        !app.screen().shows("Stuck 200"),
        "{:?}",
        app.screen().texts()
    );
    app.press("label:Set").unwrap();
    app.run_for(Duration::from_millis(300)).unwrap();
    assert!(
        app.screen().shows("Stuck 110"),
        "{:?}",
        app.screen().texts()
    );
}

fn beside() -> impl IntoElement {
    let goal = || {
        chart_reference_line()
            .draggable(true)
            .label("Goal")
            .default_value(Some(280.0))
    };
    let right = || chart_axis().placement(Placement::Right);
    view()
        .w(px(390.0))
        .child(
            plain("Bars", week(), &["v"])
                .child(chart_bar())
                .child(goal()),
        )
        .child(
            plain("Axis", week(), &["v"])
                .child(right())
                .child(chart_bar())
                .child(goal()),
        )
        .child(
            plain("Newest", week(), &["v"])
                .child(right())
                .child(chart_line())
                .child(chart_end_label())
                .child(goal()),
        )
        .child(
            plain("Across", week(), &["v"])
                .layout(Axis::Vertical)
                .child(chart_axis().placement(Placement::Top))
                .child(chart_bar())
                .child(goal()),
        )
}

/// Reference line `i`'s tag as drawn: `nsh/base` moves its handle by half its size.
fn line_tag(app: &Headless, i: usize) -> [f32; 4] {
    let handle = bounds(app, &format!("label:Goal >> nth={i}"));
    let text = bounds(app, &format!("text:Goal 280 >> nth={i}"));
    let (dx, dy) = (handle.size.width.0 / 2.0, handle.size.height.0 / 2.0);
    let (x, y) = (text.origin.x.0 - dx, text.origin.y.0 - dy);
    [
        x - 8.0,
        y - 2.0,
        x + text.size.width.0 + 8.0,
        y + text.size.height.0 + 2.0,
    ]
}

fn lines_have_their_own_room(app: &Headless) {
    for (i, label) in ["Bars", "Axis", "Newest"].into_iter().enumerate() {
        let plot = bounds(app, &format!("label:{label}"));
        let right = plot.origin.x.0 + plot.size.width.0;
        let tag = line_tag(app, i);
        assert!(
            tag[0] >= right + 4.0,
            "{label}: over the plot, {tag:?} {right}"
        );
        assert!(plot.size.width.0 > 170.0, "{label}: {plot:?}");
        // Its middle is on its line.
        let handle = stood(bounds(app, &format!("label:Goal >> nth={i}")));
        assert!(
            ((tag[1] + tag[3]) / 2.0 - handle.1).abs() <= 0.5,
            "{label}: {tag:?}"
        );
        let edge = bounds(app, "label:Root");
        assert!(
            tag[2] <= edge.origin.x.0 + edge.size.width.0 + 0.5,
            "{label}: {tag:?}"
        );
        // Over no other text: an axis's labels, the newest value's.
        let (top, bottom) = (plot.origin.y.0 - 20.0, plot.origin.y.0 + plot.size.height.0);
        for n in app.screen().layout_nodes() {
            let (o, s) = (n.bounds.origin, n.bounds.size);
            if n.text.is_none() || o.y.0 < top || o.y.0 > bottom || o.x.0 < right {
                continue;
            }
            // Not the tag's own.
            if s.width.0 == tag[2] - tag[0] - 16.0 {
                continue;
            }
            assert!(
                o.x.0 < tag[0] || o.x.0 > tag[2],
                "{label}: {:?} under {tag:?}",
                n.bounds
            );
        }
    }
    // Across bars it is above them, and above an axis there.
    let plot = bounds(app, "label:Across");
    let tag = line_tag(app, 3);
    assert!(tag[3] <= plot.origin.y.0 - 16.0, "{plot:?} {tag:?}");
}

#[component]
fn BesideRoot() -> impl IntoElement {
    view().label("Root").w(px(390.0)).child(beside())
}

#[test]
fn a_reference_lines_tag_has_room_of_its_own_beside_the_plot_from_the_first_layout() {
    let (mut app, seen) = watched_in::<BesideRoot>(true, 1200.0);
    lines_have_their_own_room(&app);
    for label in ["Bars", "Axis", "Newest", "Across"] {
        let frames = plot_frames(&seen, &app, label);
        assert_eq!(frames.len(), 1, "{label} was laid out again: {frames:?}");
    }
    // Nor does the plot change while the line is dragged.
    app.drag(
        "label:Goal >> nth=0",
        point(px(0.0), px(60.0)),
        DragOptions::default(),
    )
    .unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert!(app.screen().count("text:Goal 280").unwrap() == 3);
    assert_eq!(plot_frames(&seen, &app, "Bars").len(), 1);
}

#[test]
fn a_reference_lines_tag_has_its_room_in_a_right_to_left_layout_too() {
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(1200.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..nsh_engine::EngineConfig::new(nsh_testing::windowed_root::<BesideRoot>())
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    config.environment.rtl = true;
    let mut app = Headless::start(config).unwrap();
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    lines_have_their_own_room(&app);
}

// ---------------------------------------------------------------------------
// The app's scales

#[component]
fn Narrowed() -> impl IntoElement {
    let own = |a: f64, b: f64| {
        Some(ChartScale::Linear {
            domain: Some([a, b]),
            reverse: false,
        })
    };
    let of = move |label: &'static str| plain(label, week(), &["v"]).y_scale(own(200.0, 250.0));
    view()
        .w(px(600.0))
        .child(
            of("Line")
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_end_label()),
        )
        .child(of("Area").child(chart_area().curve(ChartCurve::Linear)))
        .child(
            plain("Sides", week(), &["v"])
                .x_scale(own(2.0, 4.0))
                .child(chart_line().curve(ChartCurve::Linear)),
        )
        .child(plain("Free", week(), &["v"]).child(chart_line()))
        .child(
            plain("No numbers", week(), &["v"])
                .y_scale(own(f64::NAN, f64::NAN))
                .child(chart_bar())
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .default_value(Some(200.0)),
                ),
        )
}

#[test]
fn lines_and_areas_are_cut_at_the_scale_the_app_gave() {
    let (app, seen) = watched_in::<Narrowed>(true, 1400.0);
    let nodes = app.screen().layout_nodes();
    let node = |id: NodeId| nodes.iter().find(|n| n.id == id);
    let seen = seen.lock().unwrap();
    for (label, room) in [("Line", 5.0), ("Area", 5.0), ("Sides", 40.0)] {
        let plot = bounds(&app, &format!("label:{label}"));
        let edges = |b: &Bounds<Points>| {
            let (o, s) = (b.origin, b.size);
            [o.x.0, o.y.0, o.x.0 + s.width.0, o.y.0 + s.height.0]
        };
        let p = edges(&plot);
        let (mut marks, mut fills) = (0, 0);
        for n in &nodes {
            let Some(d) = seen.drawings.get(&n.id) else {
                continue;
            };
            let points = points(d, |s| seen.graph.eval(d.slots[s as usize]).number());
            let c = edges(&n.bounds);
            // Its canvas is around this plot, and it draws the week.
            let mine = c[0] <= p[0] + 1.0
                && c[2] >= p[2] - 1.0
                && c[1] <= p[1] + 1.0
                && c[3] >= p[3] - 1.0
                && c[1] < p[3]
                && c[3] < p[3] + 900.0
                && points.len() >= 7;
            let mut at = n.parent;
            let mut cut = None;
            let mut under = false;
            while let Some(up) = node(at) {
                if up.clips && cut.is_none() {
                    cut = Some(edges(&up.bounds));
                }
                under |= up.bounds == plot;
                at = up.parent;
            }
            if !mine || !under {
                continue;
            }
            marks += 1;
            fills += usize::from(cut.is_some_and(|c| c[1] == p[1] && c[3] == p[3]));
            let cut = cut.unwrap_or_else(|| panic!("{label}: drawn to {c:?}, not cut"));
            assert!(
                cut[1] >= p[1] - room && cut[3] <= p[3] + room,
                "{label}: {cut:?} {p:?}"
            );
            if label == "Sides" {
                assert!(
                    cut[0] >= p[0] - 5.0 && cut[2] <= p[2] + 5.0,
                    "{label}: {cut:?} {p:?}"
                );
            }
        }
        // An area's fill ends at the plot's edges, its line has room for its
        // stroke.
        assert_eq!(marks - fills, 1, "{label}");
        assert_eq!(fills > 0, label == "Area", "{label}");
    }
    // The newest value, 290, is off the scale: its tag at the edge.
    let plot = bounds(&app, "label:Line");
    let tag = bounds(&app, "text:290");
    let (y, half) = (tag.origin.y.0, tag.size.height.0 / 2.0);
    assert!(
        (y + half - plot.origin.y.0).abs() <= half + 2.0,
        "{tag:?} {plot:?}"
    );
}

/// Bars of which the scale has none, one and all.
#[component]
fn Past() -> impl IntoElement {
    let own = |a: f64, b: f64| {
        Some(ChartScale::Linear {
            domain: Some([a, b]),
            reverse: false,
        })
    };
    let of = move |label: &'static str, a: f64, b: f64| {
        plain(label, columns(&[("v", &[3.0, 5.0, 60.0])]), &["v"])
            .y_scale(own(a, b))
            .child(chart_bar().label(true).label_class("w-[33px]"))
    };
    view()
        .w(px(600.0))
        .child(of("None", 70.0, 90.0))
        .child(of("One", 10.0, 90.0))
        .child(of("All", 0.0, 90.0))
}

#[test]
fn a_bar_past_the_scale_has_no_label() {
    let (app, seen) = watched_in::<Past>(true, 1400.0);
    let nodes = app.screen().layout_nodes();
    for (label, bars) in [("None", 0), ("One", 1), ("All", 3)] {
        let plot = bounds(&app, &format!("label:{label}"));
        assert_eq!(filled(&app, &seen, label).len(), bars, "{label}");
        let inside = |n: &&nsh_testing::LayoutNode| {
            let y = n.bounds.origin.y.0 - plot.origin.y.0;
            n.bounds.size.width.0 == 33.0 && (-20.0..plot.size.height.0).contains(&y)
        };
        assert_eq!(nodes.iter().filter(inside).count(), bars, "{label}");
    }
}

#[test]
fn a_domain_that_is_no_numbers_is_none() {
    let (app, seen) = watched_in::<Narrowed>(true, 1400.0);
    assert_eq!(filled(&app, &seen, "No numbers").len(), 7);
}

#[component]
fn Banded() -> impl IntoElement {
    let mut band = nsh_base::plot::BandScale::default();
    band.domain = Some(
        ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]
            .map(Into::into)
            .into(),
    );
    view().w(px(600.0)).child(
        plain("Ten", columns(&[("v", &WEEK[..4])]), &["v"])
            .x_scale(Some(ChartScale::Band(band)))
            .child(chart_bar())
            .child(chart_brush()),
    )
}

#[test]
fn bands_of_the_apps_own_domain_have_the_handles_on_their_bars() {
    let (app, seen) = watched::<Banded>(true);
    let bars = filled(&app, &seen, "Ten");
    assert_eq!(bars.len(), 4);
    let (start, end) = (
        stands(&app, "Range start")[0].0,
        stands(&app, "Range end")[0].0,
    );
    assert!((start - bars[0].left).abs() <= 1.0, "{start} {bars:?}");
    assert!((end - bars[3].right).abs() <= 1.0, "{end} {bars:?}");
}

#[component]
fn Uneven() -> impl IntoElement {
    let rows = || {
        Rows::from_columns(
            5,
            [
                (
                    "t".into(),
                    vec![1_000.0, 1_001.0, 1_002.0, 1_010.0, 1_020.0],
                ),
                ("v".into(), vec![1.0, 2.0, 3.0, 4.0, 5.0]),
            ],
        )
    };
    let linear = || {
        Some(ChartScale::Linear {
            domain: None,
            reverse: false,
        })
    };
    let range = signal(span(1, 2));
    let ends = signal(0);
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(rows())
                .x("t")
                .x_scale(linear())
                .series(vec![ChartSeries::new("v", "V")])
                .accessibility_label("Uneven")
                .child(chart_line().curve(ChartCurve::Linear))
                .child(
                    chart_brush()
                        .value(move || Some(range.get()))
                        .on_change(move |v: &ChartBrushValue| range.set(*v))
                        .on_change_end(move |_: &ChartBrushValue| ends.update(|n| *n += 1)),
                ),
        )
        .child(
            chart()
                .data(rows())
                .x(nsh_core::element::RowText::from_fn(|i| {
                    format!("{}", 2_020 + i).into()
                }))
                .x_scale(linear())
                .series(vec![ChartSeries::new("v", "V")])
                .accessibility_label("Named")
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_tooltip()),
        )
        .child(text(move || {
            let (a, b) = ends_of(&range.get());
            format!("range {a}-{b} ends {}", ends.get())
        }))
}

#[test]
fn over_uneven_rows_the_handles_stand_on_them_and_a_key_moves_one() {
    let (mut app, seen) = watched::<Uneven>(true);
    let line = drawn(&app, &seen)
        .into_iter()
        .find(|p| p.len() == 5)
        .unwrap();
    let on_rows = |app: &Headless, a: usize, b: usize| {
        let (s, e) = (
            stands(app, "Range start")[0].0,
            stands(app, "Range end")[0].0,
        );
        assert!(
            (s - line[a].0).abs() <= 1.0,
            "start {s}, row {a} at {}",
            line[a].0
        );
        assert!(
            (e - line[b].0).abs() <= 1.0,
            "end {e}, row {b} at {}",
            line[b].0
        );
        let stretch = bounds(app, "label:Range stretch");
        assert!((stretch.origin.x.0 - line[a].0).abs() <= 1.0, "{stretch:?}");
    };
    on_rows(&app, 1, 2);
    // Dragged past the middle of rows 2 and 3, the end lands on row 3.
    let to = (line[3].0 - line[2].0) * 0.6;
    app.drag(
        "label:Range end",
        point(px(to), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(says(&app, "range 1-3 ends 1"), "{}", words(&app));
    on_rows(&app, 1, 3);
    // The stretch keeps its rows: from the second and the fourth on.
    let to = line[2].0 - line[1].0;
    app.drag(
        "label:Range stretch",
        point(px(to), px(0.0)),
        DragOptions::default(),
    )
    .unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    assert!(says(&app, "range 2-4 ends 2"), "{}", words(&app));
    on_rows(&app, 2, 4);
    // A press that moves nothing, then the keys: a row each, and to the ends.
    app.press("label:Range start").unwrap();
    // The chart takes the focus first, then the start.
    for _ in 0..2 {
        app.press_key("Tab").unwrap();
        app.run_for(Duration::from_millis(20)).unwrap();
    }
    for (key, now) in [
        ("ArrowRight", "range 3-4"),
        ("ArrowRight", "range 4-4"),
        ("ArrowLeft", "range 3-4"),
        ("ArrowLeft", "range 2-4"),
        ("ArrowLeft", "range 1-4"),
        ("Home", "range 0-4"),
        ("ArrowRight", "range 1-4"),
        ("PageUp", "range 2-4"),
    ] {
        app.press_key(key).unwrap();
        app.run_for(Duration::from_millis(30)).unwrap();
        assert!(says(&app, now), "{key}: {}, not {now}", words(&app));
    }
    on_rows(&app, 2, 4);
}

#[test]
fn on_a_linear_scale_the_tooltip_stands_at_the_row_whatever_names_it() {
    let (mut app, seen) = watched::<Uneven>(true);
    app.hover("label:Named").unwrap();
    app.run_for(Duration::from_millis(50)).unwrap();
    let at = frames(&mut app, &seen, "Named", 12).pop().unwrap();
    // The third of five rows an equal way apart, and named "2022".
    let name = bounds(&app, "text:2022");
    let plot = bounds(&app, "label:Named");
    let row = plot.origin.x.0 + plot.size.width.0 / 2.0;
    let left = name.origin.x.0 - plot.origin.x.0 + at.tip.x - plot.size.width.0 / 2.0;
    assert!((12.0..30.0).contains(&left), "{name:?}, the row at {row}");
    let tip = common::parent_of(&app, "text:2022");
    let mut id = tip;
    let nodes = app.screen().layout_nodes();
    while let Some(n) = nodes.iter().find(|n| n.id == id) {
        let look = app.screen().view_style(&format!("view:{id}")).unwrap();
        assert!(
            look.is_none_or(|l| l.opacity > 0.0),
            "{:?} is not seen",
            n.bounds
        );
        id = n.parent;
    }
    drop(seen);
}

// ---------------------------------------------------------------------------
// More rows than points, and streams

#[component]
fn Dense() -> impl IntoElement {
    let values: Vec<f64> = (0..1_500).map(|i| 10.0 + f64::from(i * 37 % 90)).collect();
    let few: Vec<f64> = (0..40)
        .map(|i| 1_000.0 + f64::from(i * 37 % 90) * 10.0)
        .collect();
    view()
        .w(px(600.0))
        .child(plain("Dense", columns(&[("v", &values)]), &["v"]).child(chart_bar().label(true)))
        .child(plain("Loose", columns(&[("v", &few)]), &["v"]).child(chart_bar().label(true)))
}

#[test]
fn bars_too_thin_for_a_label_have_none() {
    let (app, _) = watched::<Dense>(true);
    let plot = bounds(&app, "label:Dense");
    let inside: Vec<_> = app
        .screen()
        .layout_nodes()
        .into_iter()
        .filter(|n| n.text.is_some() && n.bounds.origin.x.0 > plot.origin.x.0 + 4.0)
        .filter(|n| {
            let y = n.bounds.origin.y.0;
            (plot.origin.y.0..plot.origin.y.0 + plot.size.height.0 - 8.0).contains(&y)
        })
        .collect();
    assert!(inside.is_empty(), "{} labels", inside.len());
    assert!(bar_labels(&app, "Loose").len() >= 3);
}

#[component]
fn LiveBars() -> impl IntoElement {
    view()
        .w(px(600.0))
        .child(plain("Bars", week(), &["v"]).live(true).child(chart_bar()))
}

#[test]
fn bars_in_a_live_chart_warn() {
    common::warnings();
    let _ = watched::<LiveBars>(true);
    assert!(common::warned(
        "a `ChartBar` draws only on a `band` `xScale`"
    ));
}

#[component]
fn Jumping() -> impl IntoElement {
    let at = signal(0.0_f64);
    let rows = move || {
        let t: Vec<f64> = (0..10).map(|i| at.get() + f64::from(i) * 1_000.0).collect();
        let v = t.iter().map(|t| load(t / 1_000.0)).collect();
        Rows::from_columns(10, [("t".into(), t), ("v".into(), v)])
    };
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(rows)
                .x("t")
                .series(vec![ChartSeries::new("v", "V")])
                .live(true)
                .window(Some(8_000.0))
                .accessibility_label("Jumps")
                .child(
                    chart_axis().format(Some(nsh_ui::ChartTickFormat::from_fn(|v, _| {
                        format!("s{}", (v / 1_000.0) % 1e6).into()
                    }))),
                )
                .child(chart_line()),
        )
        .child(
            view().label("Go").size(px(10.0)).on_press(move || {
                at.update(|a| *a = if *a == 0.0 { 1.79e12 } else { *a + 1_000.0 })
            }),
        )
}

#[test]
fn a_streams_labels_are_there_after_its_x_went_far() {
    let (mut app, _) = watched::<Jumping>(true);
    for _ in 0..3 {
        app.press("label:Go").unwrap();
        app.run_for(Duration::from_millis(1_000)).unwrap();
        let plot = bounds(&app, "label:Jumps");
        let (left, right) = (plot.origin.x.0, plot.origin.x.0 + plot.size.width.0);
        let labels: Vec<_> = app
            .screen()
            .layout_nodes()
            .into_iter()
            .filter(|n| n.text.is_some() && (left..right).contains(&n.bounds.origin.x.0))
            .collect();
        assert!(labels.len() >= 3, "{labels:?} {:?}", app.screen().texts());
    }
}

/// A stream whose third row is a peak, a window of ten.
#[component]
fn Peaked() -> impl IntoElement {
    let newest = signal(7.0_f64);
    let rows = move || {
        let last = newest.get();
        let t: Vec<f64> = (0..=last as i32).map(f64::from).collect();
        let v = t
            .iter()
            .map(|t| {
                if *t == 2.0 {
                    300.0
                } else {
                    40.0 + t % 7.0 * 10.0
                }
            })
            .collect();
        Rows::from_columns(t.len(), [("t".into(), t), ("v".into(), v)])
    };
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(rows)
                .x("t")
                .series(vec![ChartSeries::new("v", "V")])
                .live(true)
                .window(Some(10.0))
                .accessibility_label("Peaked")
                .child(chart_axis().placement(Placement::Left))
                .child(chart_line().curve(ChartCurve::Linear)),
        )
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || newest.update(|n| *n += 1.0)),
        )
}

#[test]
fn a_window_scales_the_values_in_view_and_moves_there_evenly() {
    let (mut app, seen) = watched::<Peaked>(true);
    let next = |app: &mut Headless| {
        app.press("label:Next").unwrap();
        app.run_for(Duration::from_millis(1_000)).unwrap();
    };
    assert!(app.screen().shows("300"), "{:?}", app.screen().texts());
    // The view from 2, the peak at its edge.
    for _ in 0..5 {
        next(&mut app);
    }
    assert!(app.screen().shows("300"), "{:?}", app.screen().texts());
    let plot = bounds(&app, "label:Peaked");
    let began = 1_000.0;
    let mut done = Vec::new();
    settle(&seen, began);
    let lowest = |app: &Headless| {
        let line = drawn(app, &seen)
            .into_iter()
            .find(|p| p.len() >= 10)
            .unwrap();
        line.last().unwrap().1
    };
    let mut at = vec![lowest(&app)];
    // The app's own clock would run the move to its end.
    app.pause_clock().unwrap();
    app.press("label:Next").unwrap();
    for i in 1..=100 {
        seen.lock()
            .unwrap()
            .graph
            .tick(began + f64::from(i) * 0.02, &mut done);
        at.push(lowest(&app));
    }
    assert!(!app.screen().shows("300"), "{:?}", app.screen().texts());
    let whole = at[0] - at[at.len() - 1];
    assert!(whole > plot.size.height.0 * 0.1, "the scale did not follow");
    let most = at
        .windows(2)
        .map(|p| (p[0] - p[1]).abs())
        .fold(0.0, f32::max);
    assert!(most <= whole * 0.15, "it jumps by {most} of {whole}");
}

// ---------------------------------------------------------------------------
// The values' texts, and a reference line over them

const EXACT: [f64; 7] = [
    0.1 + 0.2,
    86.5,
    100.1 * 3.0,
    31.41592653589793,
    1_234.25,
    -0.07,
    5.0,
];

#[component]
fn Precise() -> impl IntoElement {
    let own = Some(ChartScale::Linear {
        domain: Some([-200.0, 1_400.0]),
        reverse: false,
    });
    view()
        .w(px(700.0))
        .child(
            plain("Bars", columns(&[("v", &EXACT)]), &["v"])
                .y_scale(own.clone())
                .child(chart_axis().placement(Placement::Left))
                .child(chart_bar().label(true))
                .child(chart_tooltip())
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .label("Exact")
                        .default_value(Some(500.125)),
                )
                .child(chart_reference_line().label("Said").value(Some(0.7 + 0.1))),
        )
        .child(
            plain("Tag", columns(&[("v", &[3.0, 1.1 + 2.2])]), &["v"])
                .child(chart_line())
                .child(chart_end_label()),
        )
        .child(
            plain(
                "Left",
                columns(&[("v", &[250.0, 0.1 + 0.2 - 0.3, 123_456_789.5])]),
                &["v"],
            )
            .child(chart_bar().label(true)),
        )
}

#[test]
fn without_a_format_a_value_is_written_as_it_is_and_only_the_axis_rounds() {
    let (mut app, _) = watched_in::<Precise>(true, 900.0);
    let texts = app.screen().texts();
    for text in [
        "0.3",
        "86.5",
        "300.3",
        "1,234.25",
        "\u{2212}0.07",
        "Exact 500.125",
        "Said 0.8",
        "3.3",
        "250",
        "0",
        "123,456,789.5",
    ] {
        assert!(texts.iter().any(|t| **t == *text), "{text}: {texts:?}");
    }
    // The axis's own.
    assert!(
        texts.contains(&"1,000") && texts.contains(&"3.05"),
        "{texts:?}"
    );
    // The row under the pointer: in the tooltip, and for a screen reader.
    let count = |app: &Headless, text: &str| {
        let texts = app.screen().texts();
        texts.iter().filter(|t| ***t == *text).count()
    };
    let before = count(&app, "31.41592653589793");
    app.hover("label:Bars").unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    assert_eq!(count(&app, "31.41592653589793"), before + 1);
    assert_eq!(heard(&app, "Bars"), "3, v 31.41592653589793");
}

#[component]
fn Struck() -> impl IntoElement {
    let goal = |v: f64| {
        chart_reference_line()
            .draggable(true)
            .label("Goal")
            .default_value(Some(v))
    };
    view()
        .w(px(390.0))
        .child(
            plain("Across", week(), &["v"])
                .layout(Axis::Vertical)
                .child(chart_bar().label(true))
                .child(goal(190.0)),
        )
        .child(
            plain("Upright", week(), &["v"])
                .child(chart_bar().label(true))
                .child(goal(250.0)),
        )
        .child(
            plain("Bare", week(), &["v"])
                .child(chart_bar())
                .child(goal(250.0)),
        )
}

#[test]
fn a_reference_line_breaks_off_at_a_bars_label() {
    let (app, _) = watched_in::<Struck>(true, 900.0);
    let nodes = app.screen().layout_nodes();
    let edges = |b: Bounds<Points>| {
        let (o, s) = (b.origin, b.size);
        [o.x.0, o.y.0, o.x.0 + s.width.0, o.y.0 + s.height.0]
    };
    // The boxes that show a reference line: 4 points past the plot across it.
    let pieces = |label: &str, down: bool| -> Vec<[f32; 2]> {
        let p = edges(bounds(&app, &format!("label:{label}")));
        let across = usize::from(!down);
        let mut out: Vec<_> = nodes
            .iter()
            .filter(|n| n.clips)
            .map(|n| edges(n.bounds))
            .filter(|b| b[across] == p[across] - 4.0 && b[across + 2] == p[across + 2] + 4.0)
            .map(|b| [b[1 - across], b[3 - across]])
            .collect();
        out.sort_by(|a, b| a[0].total_cmp(&b[0]));
        // From one side of the plot to the other.
        assert_eq!(
            out.first().map(|o| o[0]),
            Some(p[1 - across] - 4.0),
            "{label}"
        );
        assert_eq!(
            out.last().map(|o| o[1]),
            Some(p[3 - across] + 4.0),
            "{label}"
        );
        out
    };
    for (label, value, down) in [("Across", 190.0, true), ("Upright", 250.0, false)] {
        let pieces = pieces(label, down);
        let p = edges(bounds(&app, &format!("label:{label}")));
        let goal = bounds(&app, &format!("label:Goal >> nth={}", usize::from(!down)));
        let at = if down { stood(goal).0 } else { stood(goal).1 };
        let mut struck = 0;
        for n in &nodes {
            let b = edges(n.bounds);
            let mine = n.text.is_some() && b[1] > p[1] - 20.0 && b[3] < p[3] + 1.0 && b[0] < p[2];
            let (over, long) = if down {
                ([b[0], b[2]], [b[1], b[3]])
            } else {
                ([b[1], b[3]], [b[0], b[2]])
            };
            if !mine || at <= over[0] || at >= over[1] {
                continue;
            }
            struck += 1;
            for [from, to] in &pieces {
                assert!(
                    *to <= long[0] + 0.5 || *from >= long[1] - 0.5,
                    "{label}: {long:?} {pieces:?}"
                );
            }
        }
        assert!(struck >= 1, "{label}: no label at {value}");
        assert!(pieces.len() >= 2, "{label}: {pieces:?}");
    }
    assert_eq!(pieces("Bare", false).len(), 1);
}

#[component]
fn Fenced() -> impl IntoElement {
    let range = signal(span(1, 4));
    // Bars narrower than their labels.
    let mut narrow = nsh_base::plot::BandScale::default();
    narrow.padding_inner = percentage(0.9);
    narrow.padding_outer = percentage(0.45);
    view()
        .w(px(390.0))
        .child(
            plain("Fenced", week(), &["v"])
                .x_scale(Some(ChartScale::Band(narrow)))
                .child(chart_bar().label(true))
                .child(
                    chart_brush()
                        .value(move || Some(range.get()))
                        .on_change(move |v: &ChartBrushValue| range.set(*v)),
                ),
        )
        .child(text(move || {
            let (a, b) = ends_of(&range.get());
            format!("range {a}-{b}")
        }))
}

#[test]
fn a_brushs_end_lines_break_off_at_the_labels_in_every_frame_of_a_drag() {
    let (mut app, seen) = watched_in::<Fenced>(true, 600.0);
    let nodes = app.screen().layout_nodes();
    let plot = bounds(&app, "label:Fenced");
    // A bar's label has the gap to its bar, the value axis's texts have not.
    let labels: Vec<_> = nodes
        .iter()
        .filter(|n| n.bounds.size.height.0 > 18.0)
        .filter_map(|n| Some((n.text.as_ref()?.text.text.to_string(), n.bounds)))
        .filter(|(text, _)| text.parse().is_ok_and(|v: f64| v > 99.0))
        .collect();
    assert_eq!(labels.len(), 7, "{labels:?}");
    let (top, bottom) = (plot.origin.y.0, plot.origin.y.0 + plot.size.height.0);
    let parent = |id: NodeId| nodes.iter().find(|n| n.id == id).map(|n| n.parent);
    let under = |mut id: NodeId, handle: NodeId| {
        while id != handle {
            match parent(id) {
                Some(up) => id = up,
                None => return false,
            }
        }
        true
    };
    // Each end's handle and the two pieces of its line.
    let ends = ["Range start", "Range end"].map(|name| {
        let handle = app.screen().id(&format!("label:{name}")).unwrap();
        let mut pieces: Vec<_> = nodes
            .iter()
            .filter(|n| n.clips && under(n.id, handle))
            .collect();
        pieces.sort_by(|a, b| a.bounds.origin.y.0.total_cmp(&b.bounds.origin.y.0));
        assert_eq!(pieces.len(), 2, "{name}");
        (name, handle, [pieces[0].id, pieces[1].id])
    });
    // A frame as the views are in it: each end's line stands on a label, and
    // is broken at that one.
    let check = |frames: &HashMap<NodeId, Bounds<Points>>, when: &str| -> [f32; 2] {
        let at = |mut id: NodeId| {
            let (mut x, mut y) = (0.0, 0.0);
            loop {
                if let Some(f) = frames.get(&id) {
                    (x, y) = (x + f.origin.x.0, y + f.origin.y.0);
                }
                match parent(id) {
                    Some(up) => id = up,
                    None => return (x, y),
                }
            }
        };
        ends.map(|(name, handle, pieces)| {
            let x = at(handle).0;
            let on: Vec<_> = labels
                .iter()
                .filter(|(_, b)| b.origin.x.0 < x && x < b.origin.x.0 + b.size.width.0)
                .collect();
            assert_eq!(on.len(), 1, "{when}, {name} at {x}: {labels:?}");
            let (text, b) = on[0];
            let [above, below] = pieces.map(|p| {
                // Base centers a handle with a transform, which no frame has:
                // it is as high as the plot.
                let y = at(p).1 - at(handle).1 + top;
                [y, y + frames[&p].size.height.0]
            });
            assert_eq!(
                (above[0], below[1]),
                (top - 4.0, bottom + 4.0),
                "{when}, {name}"
            );
            // The label's view is its text and the gap to the bar.
            let words = [b.origin.y.0, b.origin.y.0 + b.size.height.0];
            assert!(
                above[1] <= words[0] + 4.5 && below[0] >= words[1] - 4.5,
                "{when}, {name} at {text}: {above:?} {below:?}, {words:?}"
            );
            assert!((below[0] - above[1] - 16.0).abs() <= 1.0, "{when}, {name}");
            // As wide in every frame.
            for p in pieces {
                let line = nodes
                    .iter()
                    .find(|n| under(n.id, p) && n.id != p && frames[&n.id].size.width.0 < 4.0);
                let wide = line.map(|n| frames[&n.id].size.width.0);
                assert_eq!(wide, Some(2.0), "{when}, {name} at {x}");
            }
            x
        })
    };
    let step = plot.size.width.0 / 7.0;
    for (name, by, now) in [
        ("Range end", step * 2.0, "range 1-6"),
        ("Range start", step * 2.0, "range 3-6"),
        ("Range stretch", step * -3.0, "range 0-3"),
    ] {
        let first = seen.lock().unwrap().batches.len();
        app.drag(
            &format!("label:{name}"),
            point(px(by), px(0.0)),
            DragOptions::default(),
        )
        .unwrap();
        app.run_for(Duration::from_millis(100)).unwrap();
        assert!(says(&app, now), "{name}: {}", words(&app));
        // Every frame of it, as it was.
        let seen = seen.lock().unwrap();
        let mut frames = HashMap::new();
        let mut stood = Vec::new();
        for (i, batch) in seen.batches.iter().enumerate() {
            frames.extend(batch.iter().copied());
            if i + 1 >= first {
                stood.push(check(&frames, &format!("{name}, frame {i}")));
            }
        }
        stood.dedup();
        assert!(stood.len() >= 3, "{name} moved in {} steps", stood.len());
    }
    // No view was made or left out on the way.
    let ids = |all: &[nsh_testing::LayoutNode]| all.iter().map(|n| n.id).collect::<Vec<_>>();
    assert_eq!(ids(&app.screen().layout_nodes()), ids(&nodes));
}

/// The places the chart called `label` is dimmed outside of, from the masks of
/// its marks, in the root's coordinates.
fn undimmed(app: &Headless, seen: &Arc<Mutex<Seen>>, label: &str) -> Vec<[f32; 2]> {
    let plot = bounds(app, &format!("label:{label}"));
    let seen = seen.lock().unwrap();
    let nodes = app.screen().layout_nodes();
    let own = |b: &Bounds<Points>| {
        b.origin.y.0 <= plot.origin.y.0
            && b.origin.y.0 + 60.0 > plot.origin.y.0
            && b.size.height >= plot.size.height
    };
    let masked = nodes.iter().filter(|n| own(&n.bounds));
    masked
        .filter_map(|n| {
            let stops = seen.masks.get(&n.id)?;
            let at = n.bounds.origin.x.0;
            let [(a, from), (b, same), (c, to), (d, also)] = stops[..] else {
                panic!("{stops:?}")
            };
            assert!((a - 0.35).abs() < 0.01 && a == d, "{stops:?}");
            assert_eq!((b, c), (1.0, 1.0));
            assert_eq!((from, to), (same, also));
            // What passes the plot is in the mask's box, which would cut it.
            let b = n.bounds;
            assert!(b.origin.x.0 <= plot.origin.x.0 - 8.0, "{b:?} {plot:?}");
            assert!(b.origin.y.0 <= plot.origin.y.0 - 8.0, "{b:?} {plot:?}");
            Some([at + from, at + to])
        })
        .collect()
}

#[component]
fn Chosen() -> impl IntoElement {
    let range = signal(span(1, 4));
    let with = move |label: &'static str| {
        plain(label, week(), &["v"]).child(
            chart_brush()
                .value(move || Some(range.get()))
                .on_change(move |v: &ChartBrushValue| range.set(*v)),
        )
    };
    view()
        .w(px(600.0))
        .child(with("Bars").child(chart_bar().label(true)))
        .child(with("Lines").child(chart_line()).child(chart_area()))
        .child(plain("None", week(), &["v"]).child(chart_bar()))
        .child(text(move || {
            let (a, b) = ends_of(&range.get());
            format!("range {a}-{b}")
        }))
}

#[test]
fn a_brush_holds_its_end_bars_whole_and_dims_the_marks_outside() {
    for rtl in [false, true] {
        let mut config = nsh_engine::EngineConfig {
            viewport: nsh_core::Size::new(px(800.0), px(900.0)),
            clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
            ..nsh_engine::EngineConfig::new(nsh_testing::windowed_root::<Chosen>())
        };
        config.environment.os = nsh_core::platform::Os::MacOs;
        config.environment.rtl = rtl;
        let mut app = Headless::start(config).unwrap();
        let seen = watch(&mut app);
        app.first_render().unwrap();
        app.run_for(Duration::from_millis(100)).unwrap();
        let bars = filled(&app, &seen, "Bars");
        assert_eq!(bars.len(), 7);
        let line = bounds(&app, "label:Lines");
        let holds = |app: &Headless, a: usize, b: usize| {
            assert!(says(app, &format!("range {a}-{b}")), "{}", words(app));
            let (start, end) = (stands(app, "Range start"), stands(app, "Range end"));
            // Over bars the outer edges, over a line the points.
            let point = |i: usize| line.origin.x.0 + line.size.width.0 * i as f32 / 6.0;
            let want = [
                // Half a handle out, which so covers no bar and no label.
                [bars[a].left - 4.0, bars[b].right + 4.0],
                [point(a), point(b)],
                [point(a), point(b)],
            ];
            let near = |a: f32, b: f32| (a - b).abs() <= 1.0;
            for i in 0..2 {
                assert!(near(start[i].0, want[i][0]), "{a}-{b}: {start:?} {want:?}");
                assert!(near(end[i].0, want[i][1]), "{a}-{b}: {end:?} {want:?}");
            }
            // The masks: the bars', the line's and the area's.
            let mut masks = undimmed(app, &seen, "Bars");
            masks.extend(undimmed(app, &seen, "Lines"));
            assert_eq!(masks.len(), 3);
            for (mask, want) in masks.iter().zip(&want) {
                assert!(
                    near(mask[0], want[0]) && near(mask[1], want[1]),
                    "{a}-{b}: {masks:?} {want:?}"
                );
            }
            assert_eq!(undimmed(app, &seen, "None"), Vec::<[f32; 2]>::new());
            // The stretch between them is what the finger takes.
            let stretch = bounds(app, "label:Range stretch >> nth=0");
            assert!(near(stretch.origin.x.0, want[0][0]), "{stretch:?}");
            assert!(near(stretch.size.width.0, want[0][1] - want[0][0]));
            // Screen readers hear the rows.
            assert_eq!(value(app, "Range start >> nth=0"), Some(a as f32));
            assert_eq!(value(app, "Range end >> nth=0"), Some(b as f32));
        };
        holds(&app, 1, 4);
        let step = bars[1].left - bars[0].left;
        let drag = |app: &mut Headless, name: &str, rows: f32| {
            let by = point(px(step * rows), px(0.0));
            let name = format!("label:Range {name} >> nth=0");
            app.drag(&name, by, DragOptions::default()).unwrap();
            app.run_for(Duration::from_millis(100)).unwrap();
        };
        drag(&mut app, "end", 2.0);
        holds(&app, 1, 6);
        drag(&mut app, "start", 1.4);
        holds(&app, 2, 6);
        // An end stops at the other: one row, its whole band.
        drag(&mut app, "end", -6.0);
        holds(&app, 2, 2);
        drag(&mut app, "stretch", 1.0);
        holds(&app, 3, 3);
        // Of one row, both ends still move away from the other.
        drag(&mut app, "start", -1.0);
        holds(&app, 2, 3);
        drag(&mut app, "start", 5.0);
        holds(&app, 3, 3);
        drag(&mut app, "end", 1.0);
        holds(&app, 3, 4);
        if rtl {
            continue;
        }
        // The keys: the first chart, then its brush's ends.
        let key = |app: &mut Headless, key: &str| {
            app.press_key(key).unwrap();
            app.run_for(Duration::from_millis(50)).unwrap();
        };
        key(&mut app, "Tab");
        key(&mut app, "Tab");
        key(&mut app, "ArrowLeft");
        holds(&app, 2, 4);
        key(&mut app, "End");
        holds(&app, 4, 4);
        key(&mut app, "Home");
        holds(&app, 0, 4);
        key(&mut app, "Tab");
        key(&mut app, "ArrowRight");
        holds(&app, 0, 5);
        key(&mut app, "Home");
        holds(&app, 0, 0);
        key(&mut app, "End");
        holds(&app, 0, 6);
    }
}

// ---------------------------------------------------------------------------
// The row's parts move together

/// A line, a dot or the tooltip as it is on screen, from the plot's corner.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Part {
    /// Its left and top, unscaled.
    x: f32,
    y: f32,
    size: [f32; 2],
    scale: f32,
    opacity: f32,
}

impl Part {
    fn center(&self) -> [f32; 2] {
        [self.x + self.size[0] / 2.0, self.y + self.size[1] / 2.0]
    }
}

/// What shows at the row, now.
#[derive(Debug, Clone, PartialEq)]
struct AtRow {
    cross: Part,
    dots: Vec<Part>,
    tip: Part,
}

/// The parts at the row of the chart `label`, none while they are gone.
fn at_row(app: &Headless, seen: &Arc<Mutex<Seen>>, label: &str) -> Option<AtRow> {
    let plot = bounds(app, &format!("label:{label}"));
    let root = common::node_of(app, &format!("label:{label}"));
    let nodes = app.screen().layout_nodes();
    let seen = seen.lock().unwrap();
    let (mut cross, mut dots, mut tip) = (None, Vec::new(), None);
    for n in nodes.iter() {
        let mut up = n.parent;
        while up != root {
            match nodes.iter().find(|n| n.id == up) {
                Some(n) => up = n.parent,
                None => break,
            }
        }
        let (Some(bound), true) = (seen.bound.get(&n.id), up == root) else {
            continue;
        };
        let Some(transform) = seen.looks.get(&n.id) else {
            continue;
        };
        let value = |prop| {
            let bound = bound.iter().find(|(p, _)| *p == prop)?;
            Some(seen.graph.eval(bound.1).number())
        };
        let Some(opacity) = value(AnimationProp::Opacity) else {
            continue;
        };
        let scaled = transform
            .ops()
            .iter()
            .any(|op| op.kind == TransformKind::Scale);
        // The line and the dots are drawn by the view inside.
        let inside = nodes.iter().find(|c| c.parent == n.id && !scaled);
        let drawn = inside.unwrap_or(n).bounds;
        let mut part = Part {
            x: drawn.origin.x.0 - plot.origin.x.0,
            y: drawn.origin.y.0 - plot.origin.y.0,
            size: [drawn.size.width.0, drawn.size.height.0],
            scale: 1.0,
            opacity,
        };
        let mut moved = [false; 2];
        for (i, op) in transform.ops().iter().enumerate() {
            let now = value(AnimationProp::Transform(i as u8));
            let by = now.unwrap_or(op.value);
            match op.kind {
                TransformKind::TranslateX => {
                    (part.x, moved[0]) = (part.x + by, moved[0] || now.is_some())
                }
                TransformKind::TranslateY => {
                    (part.y, moved[1]) = (part.y + by, moved[1] || now.is_some())
                }
                TransformKind::Scale => part.scale = by,
                kind => panic!("{kind:?}"),
            }
        }
        match (scaled, moved) {
            (true, _) => tip = Some(part),
            (_, [true, true]) => dots.push(part),
            _ => cross = Some(part),
        }
    }
    let (cross, tip) = (cross?, tip?);
    (tip.size[0] > 0.0).then_some(AtRow { cross, dots, tip })
}

/// How high the middle of `text` is in the chart `label`, with what the animator
/// has moved the views around it by.
fn height_of(app: &Headless, seen: &Arc<Mutex<Seen>>, text: &str, label: &str) -> f32 {
    let words = bounds(app, &format!("text:{text}"));
    let plot = bounds(app, &format!("label:{label}"));
    let mut y = words.origin.y.0 + words.size.height.0 / 2.0 - plot.origin.y.0;
    let nodes = app.screen().layout_nodes();
    let seen = seen.lock().unwrap();
    let mut at = common::node_of(app, &format!("text:{text}"));
    while let Some(node) = nodes.iter().find(|n| n.id == at) {
        if let (Some(bound), Some(look)) = (seen.bound.get(&at), seen.looks.get(&at)) {
            for (i, op) in look.ops().iter().enumerate() {
                let slot = |(prop, _): &&(_, u32)| *prop == AnimationProp::Transform(i as u8);
                if let (TransformKind::TranslateY, Some(slot)) = (op.kind, bound.iter().find(slot))
                {
                    y += seen.graph.eval(slot.1).number();
                }
            }
        }
        at = node.parent;
    }
    y
}

/// Stacks, and marks that stand where the stacks end.
#[component]
fn PiledEnds() -> impl IntoElement {
    let piled = |label, rows| plain(label, rows, &["a", "b"]).y_scale(up_to_400());
    let own = |last: f64| columns(&[("a", &[90.0, 100.0]), ("b", &[70.0, last])]);
    view()
        .w(px(600.0))
        .child(
            piled("Ends", own(251.0))
                .child(chart_line())
                .child(chart_end_label()),
        )
        .child(
            piled("Areas", own(151.0))
                .child(chart_area().stack("s"))
                .child(chart_end_label()),
        )
        .child(
            piled("Bars", own(151.0))
                .child(chart_bar().stack("s"))
                .child(chart_end_label()),
        )
        .child(
            piled("Both", own(151.0))
                .child(chart_bar().stack("s"))
                .child(chart_line())
                .child(chart_end_label()),
        )
}

fn up_to_400() -> Option<ChartScale> {
    Some(ChartScale::Linear {
        domain: Some([0.0, 400.0]),
        reverse: false,
    })
}

/// In a stack a series' tag says its own value, at the end of its mark: on top
/// of what lies under it.
#[test]
fn a_tag_in_a_stack_stands_at_the_end_of_its_mark() {
    let (app, seen) = watched_in::<PiledEnds>(true, 1400.0);
    let end = height_of(&app, &seen, "251", "Ends");
    for (i, label) in ["Areas", "Bars", "Both"].into_iter().enumerate() {
        let is = height_of(&app, &seen, &format!("151 >> nth={i}"), label);
        match label {
            // At the end of the line, which piles on nothing.
            "Both" => assert!(is - end > 40.0, "{label}: {is} and {end}"),
            _ => assert!((is - end).abs() < 0.6, "{label}: {is} and {end}"),
        }
    }
}

/// The next frame: 1/60 s on, for the app and the animator, which start what
/// is asked for now at the same time.
fn frame(app: &mut Headless, seen: &Arc<Mutex<Seen>>) {
    let tick = |by: f64| {
        let mut seen = seen.lock().unwrap();
        seen.clock += by;
        let now = seen.clock;
        seen.graph.tick(now, &mut Vec::new());
    };
    tick(0.0);
    app.run_for(Duration::from_micros(16_667)).unwrap();
    tick(1.0 / 60.0);
}

/// The frames of `n` sixtieths of a second.
fn frames(app: &mut Headless, seen: &Arc<Mutex<Seen>>, label: &str, n: usize) -> Vec<AtRow> {
    (0..n)
        .filter_map(|_| {
            frame(app, seen);
            at_row(app, seen, label)
        })
        .collect()
}

/// A mark the pointer goes to, `at` of the way along the plot.
fn spot(name: String, at: f32, down: f32) -> impl IntoElement {
    view()
        .accessible(true)
        .label(name)
        .absolute()
        .left(relative(at))
        .top(relative(down))
        .size(px(1.0))
}

fn spots(c: ChartElement) -> ChartElement {
    (0..7).fold(c, |c, i| {
        c.child(spot(format!("row {i}"), i as f32 / 6.0, 0.5))
    })
}

#[component]
fn Walked() -> impl IntoElement {
    view()
        .w(px(600.0))
        .child(spots(
            plain("Walk", week(), &["v", "w"])
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_tooltip().placement(ChartTooltipPlacement::Top)),
        ))
        .child(view().accessible(true).label("Away").size(px(10.0)))
}

/// Where the rows of the week and their values are in a plot as large as
/// `label`'s.
fn week_at(app: &Headless, label: &str) -> impl Fn(f32) -> [f32; 3] + use<> {
    let size = bounds(app, &format!("label:{label}")).size;
    move |row: f32| {
        let (i, t) = ((row.floor() as usize).min(5), row - row.floor().min(5.0));
        let v = WEEK[i] as f32 * (1.0 - t) + WEEK[i + 1] as f32 * t;
        // The scale goes from 50 to 350.
        let y = |v: f32| size.height.0 * (350.0 - v) / 300.0;
        [size.width.0 * row / 6.0, y(v), y(v / 2.0)]
    }
}

/// The line, the dots and the box are at one place, the dots on their lines.
fn together(at: &AtRow, on: &impl Fn(f32) -> [f32; 3], width: f32) -> f32 {
    let x = at.dots[0].center()[0];
    // A line a point wide lies on whole points: half of one off the row.
    let line = at.cross.center()[0];
    assert!((line - x).abs() < 0.51, "the line is off its row: {at:?}");
    let [_, v, w] = on(x / width * 6.0);
    let mut dots: Vec<_> = at.dots.iter().map(Part::center).collect();
    dots.sort_by(|a, b| a[1].total_cmp(&b[1]));
    assert_eq!(dots.len(), 2);
    for (dot, y) in dots.iter().zip([v, w]) {
        assert!((dot[0] - x).abs() < 0.1, "a dot left the line: {at:?}");
        assert!((dot[1] - y).abs() < 0.6, "a dot off its line, {y}: {at:?}");
    }
    for part in at.dots.iter().chain([&at.tip]) {
        assert_eq!(part.opacity, at.cross.opacity);
    }
    x
}

#[test]
fn a_rows_parts_come_at_the_row_and_go_in_place() {
    let (mut app, seen) = watched::<Walked>(true);
    app.pause_clock().unwrap();
    let on = week_at(&app, "Walk");
    let width = bounds(&app, "label:Walk").size.width.0;
    assert_eq!(at_row(&app, &seen, "Walk"), None);
    for (row, name) in [(2.0, "2"), (4.0, "4")] {
        app.hover(&format!("label:row {name}")).unwrap();
        let came = frames(&mut app, &seen, "Walk", 12);
        println!("{:?}", came.iter().map(|f| f.tip).collect::<Vec<_>>());
        assert!(came.len() >= 11, "{}", came.len());
        for f in &came {
            let x = together(f, &on, width);
            assert!((x - on(row)[0]).abs() < 0.1, "{x}, not at row {row}");
        }
        // It fades in and grows, for about 120 ms.
        let seen_of = |f: &AtRow| [f.tip.opacity, f.tip.scale];
        assert!(came[0].tip.opacity < 0.35 && came[0].tip.scale < 0.97);
        assert!(
            came.windows(2)
                .all(|f| f[0].tip.opacity <= f[1].tip.opacity)
        );
        assert!(came[5].tip.opacity < 1.0);
        assert_eq!(seen_of(&came[9]), [1.0, 1.0]);
        let still = came[9].tip;
        // It goes for about 100 ms, where it is, with its words.
        app.hover("label:Away").unwrap();
        let mut went = 0;
        for _ in 0..12 {
            frame(&mut app, &seen);
            let Some(f) = at_row(&app, &seen, "Walk") else {
                break;
            };
            went += 1;
            assert_eq!([f.tip.x, f.tip.y, f.tip.scale], [still.x, still.y, 1.0]);
            assert_eq!(f.tip.size, still.size);
            let texts = app.screen().texts();
            assert!(
                texts
                    .iter()
                    .any(|t| **t == *format!("{}", WEEK[row as usize]))
            );
        }
        assert!((5..=8).contains(&went), "{went} frames");
        assert_eq!(app.screen().count("text:v").unwrap(), 0);
    }
}

#[test]
fn a_rows_parts_glide_together_from_wherever_they_are() {
    let (mut app, seen) = watched::<Walked>(true);
    app.pause_clock().unwrap();
    let on = week_at(&app, "Walk");
    let width = bounds(&app, "label:Walk").size.width.0;
    app.hover("label:row 1").unwrap();
    frames(&mut app, &seen, "Walk", 12);
    let mut last = on(1.0)[0];
    let mut tip = last + 12.0;
    // On to row 4, half way back to row 0, then to row 6, where the box turns
    // to the other side.
    for (row, most) in [(4.0_f32, 4), (0.0, 5), (6.0, 14)] {
        app.hover(&format!("label:row {row}")).unwrap();
        let to = on(row)[0];
        // The words are the new row's at once.
        frame(&mut app, &seen);
        let name = common::parent_of(&app, "text:v");
        assert!(name != NodeId::default());
        let texts = app.screen().texts();
        let value = format!("{}", WEEK[row as usize]);
        assert!(texts.iter().any(|t| **t == *value), "{texts:?}");
        let far = (to - last).abs();
        for i in 0..most {
            if i > 0 {
                frame(&mut app, &seen);
            }
            let f = at_row(&app, &seen, "Walk").unwrap();
            let x = together(&f, &on, width);
            println!("to {row}: line {x:.1}, box {:.1}", f.tip.x);
            assert!((to - x).abs() <= (to - last).abs() + 0.1, "away from it");
            // Nothing jumps: no frame makes more than a third of the way.
            assert!((x - last).abs() < far / 3.0, "{last} to {x} of {far}");
            assert!((f.tip.x - tip).abs() < far / 2.0, "{tip} to {}", f.tip.x);
            assert_eq!((f.tip.opacity, f.tip.scale), (1.0, 1.0));
            if row < 5.0 {
                let after = (x + 12.0).min(width - f.tip.size[0]);
                assert!((f.tip.x - after).abs() < 0.1, "{x} {:?}", f.tip);
            }
            (last, tip) = (x, f.tip.x);
        }
    }
    let f = at_row(&app, &seen, "Walk").unwrap();
    assert!((last - width).abs() < 0.1, "{last}");
    assert!((f.tip.x + f.tip.size[0] - (width - 12.0)).abs() < 0.1);
}

#[test]
fn coming_back_while_it_fades_goes_on_from_there() {
    let (mut app, seen) = watched::<Walked>(true);
    app.pause_clock().unwrap();
    let on = week_at(&app, "Walk");
    let width = bounds(&app, "label:Walk").size.width.0;
    app.hover("label:row 1").unwrap();
    frames(&mut app, &seen, "Walk", 12);
    app.hover("label:Away").unwrap();
    let faded = frames(&mut app, &seen, "Walk", 3);
    println!("{faded:?}");
    let faded = faded.into_iter().next_back().unwrap();
    assert!((0.05..0.8).contains(&faded.tip.opacity), "{faded:?}");
    app.hover("label:row 3").unwrap();
    let back = frames(&mut app, &seen, "Walk", 14);
    let (first, last) = (&back[0], &back[back.len() - 1]);
    let x = together(first, &on, width);
    assert!(x < on(1.9)[0], "{x}");
    assert!((first.tip.opacity - faded.tip.opacity).abs() < 0.35);
    assert_eq!((last.tip.opacity, last.tip.scale), (1.0, 1.0));
    assert!((together(last, &on, width) - on(3.0)[0]).abs() < 0.1);
    assert_eq!(app.screen().count("text:v").unwrap(), 1);
}

/// Nothing is sent to the platform while the parts move, but what starts it.
#[test]
fn a_glide_runs_without_the_app() {
    let (mut app, seen) = watched::<Walked>(true);
    app.pause_clock().unwrap();
    app.hover("label:row 1").unwrap();
    frames(&mut app, &seen, "Walk", 12);
    app.hover("label:row 5").unwrap();
    frame(&mut app, &seen);
    let sent = seen.lock().unwrap().batches.len();
    let moves = frames(&mut app, &seen, "Walk", 7);
    assert!(moves[0].cross.x + 20.0 < moves[6].cross.x);
    assert_eq!(seen.lock().unwrap().batches.len(), sent);
}

#[test]
fn with_reduced_motion_the_rows_parts_are_there_and_gone_at_once() {
    let (mut app, seen) = watched::<Walked>(true);
    app.pause_clock().unwrap();
    app.set_environment("still", |e| e.reduce_motion = true)
        .unwrap();
    let on = week_at(&app, "Walk");
    for row in [1.0, 5.0, 2.0] {
        app.hover(&format!("label:row {row}")).unwrap();
        frame(&mut app, &seen);
        let f = at_row(&app, &seen, "Walk").unwrap();
        assert!((f.dots[0].center()[0] - on(row)[0]).abs() < 0.1, "{f:?}");
        assert!((f.cross.center()[0] - on(row)[0]).abs() < 0.51, "{f:?}");
        assert_eq!((f.tip.opacity, f.tip.scale), (1.0, 1.0));
    }
    app.hover("label:Away").unwrap();
    frame(&mut app, &seen);
    assert_eq!(at_row(&app, &seen, "Walk"), None);
}

/// A stream of the last ten rows, each a second on.
fn stream_with(placement: ChartTooltipPlacement) -> impl IntoElement {
    let newest = signal(9.0_f64);
    let rows = move || {
        let t: Vec<f64> = (0..10).map(|i| newest.get() - 9.0 + f64::from(i)).collect();
        let v = t.iter().map(|t| 20.0 + (t * 37.0) % 60.0).collect();
        Rows::from_columns(10, [("t".into(), t), ("v".into(), v)])
    };
    // Without taking the focus from the plot.
    on_key("f5", move |_| newest.update(|n| *n += 1.0));
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(rows)
                .x("t")
                .series(vec![ChartSeries::new("v", "V")])
                .live(true)
                .window(Some(8.0))
                .y_scale(Some(ChartScale::Linear {
                    domain: Some([0.0, 100.0]),
                    reverse: false,
                }))
                .accessibility_label("Ride")
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_tooltip().placement(placement))
                .child(spot("here".into(), 0.5, 0.5)),
        )
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || newest.update(|n| *n += 1.0)),
        )
}

#[test]
fn a_streams_row_keeps_its_parts_as_the_view_scrolls() {
    let (mut app, seen) = watched::<Ridden>(true);
    app.pause_clock().unwrap();
    for _ in 0..2 {
        app.press("label:Next").unwrap();
        for _ in 0..62 {
            frame(&mut app, &seen);
        }
    }
    // The keys' row: one under the pointer is another one with each new row.
    app.press_key("Tab").unwrap();
    app.press_key("End").unwrap();
    for _ in 0..3 {
        app.press_key("ArrowLeft").unwrap();
    }
    frames(&mut app, &seen, "Ride", 12);
    let plot = bounds(&app, "label:Ride");
    let size = [plot.size.width.0, plot.size.height.0];
    let first = at_row(&app, &seen, "Ride").unwrap().dots[0].center();
    let value = 100.0 * (1.0 - first[1] / size[1]);
    let words = format!("{}", value.round());
    let shown = |app: &Headless| app.screen().texts().iter().any(|t| **t == *words);
    assert!(shown(&app), "{words}");
    let mut last = first[0];
    for turn in 0..3 {
        app.press_key("F5").unwrap();
        for i in 0..60 {
            frame(&mut app, &seen);
            let f = at_row(&app, &seen, "Ride").unwrap();
            let at = f.dots[0].center();
            assert!((at[1] - first[1]).abs() < 0.1, "another row: {f:?}");
            assert!((f.cross.center()[0] - at[0]).abs() < 0.51);
            assert!((f.tip.x - at[0] - 12.0).abs() < 0.1, "{f:?}");
            // The line has its corner under the dot.
            let near = drawn(&app, &seen)
                .into_iter()
                .flatten()
                .map(|(x, y)| [x - plot.origin.x.0, y - plot.origin.y.0])
                .map(|p| (p[0] - at[0]).hypot(p[1] - at[1]))
                .fold(f32::MAX, f32::min);
            assert!(near < 0.6, "turn {turn}, frame {i}: {near} from the line");
            assert!(at[0] <= last + 0.1 && last - at[0] < size[0] / 8.0 / 20.0);
            last = at[0];
        }
        assert!(shown(&app), "{words}");
    }
    let step = size[0] / 8.0;
    assert!((first[0] - last - 3.0 * step).abs() < step / 4.0, "{last}");
}

// ---------------------------------------------------------------------------
// The tooltip follows the pointer

/// How far the tooltip is from the pointer, from a finger, from a row's value.
const POINTER: f32 = 16.0;
const FINGER: f32 = 24.0;
const VALUE: f32 = 12.0;

/// Marks the pointer goes to, named by where they are in the plot, in points.
fn aims(c: ChartElement, at: impl IntoIterator<Item = [i32; 2]>) -> ChartElement {
    at.into_iter().fold(c, |c, [x, y]| {
        c.child(
            view()
                .accessible(true)
                .label(format!("{x},{y}"))
                .absolute()
                .left(px(x as f32 - 0.5))
                .top(px(y as f32 - 0.5))
                .size(px(1.0)),
        )
    })
}

fn aim(app: &mut Headless, [x, y]: [i32; 2]) {
    app.hover(&format!("label:{x},{y}")).unwrap();
}

fn plot_size(app: &Headless, label: &str) -> [f32; 2] {
    let size = bounds(app, &format!("label:{label}")).size;
    [size.width.0, size.height.0]
}

/// The tooltip is in the plot and not over the point.
fn clear_of(tip: &Part, [x, y]: [i32; 2], plot: [f32; 2]) {
    let (at, end) = ([tip.x, tip.y], [tip.x + tip.size[0], tip.y + tip.size[1]]);
    for k in 0..2 {
        assert!(
            at[k] >= -0.05 && end[k] <= plot[k] + 0.05,
            "{tip:?}, {plot:?}"
        );
    }
    let over = (at[0]..end[0]).contains(&(x as f32)) && (at[1]..end[1]).contains(&(y as f32));
    assert!(!over, "over the pointer at {x},{y}: {tip:?}");
}

fn near(tip: &Part, x: f32, y: f32) {
    let off = (tip.x - x).abs().max((tip.y - y).abs());
    // The marks are a point wide, on whole points.
    assert!(off < 0.6, "not at {x},{y}: {tip:?}");
}

/// The next frame's tooltip.
fn next(app: &mut Headless, seen: &Arc<Mutex<Seen>>, label: &str) -> AtRow {
    frame(app, seen);
    at_row(app, seen, label).expect("the tooltip shows")
}

#[component]
fn Followed() -> impl IntoElement {
    let ys = [20, 60, 90, 138, 143, 148, 180];
    let xs = [120, 140, 170, 440, 455, 459, 464, 480, 590];
    let at = xs.into_iter().flat_map(|x| ys.map(|y| [x, y]));
    view()
        .w(px(600.0))
        .child(aims(
            chart()
                .data(week())
                .x("i")
                .series(vec![ChartSeries::new("v", "v"), ChartSeries::new("w", "w")])
                .accessibility_label("Free")
                .child(chart_line().curve(ChartCurve::Linear))
                .child(chart_tooltip()),
            at,
        ))
        .child(view().accessible(true).label("Away").size(px(10.0)))
}

#[test]
fn the_tooltip_follows_the_pointer_both_ways_and_the_line_stays_on_the_row() {
    let (mut app, seen) = watched::<Followed>(true);
    app.pause_clock().unwrap();
    let plot = plot_size(&app, "Free");
    // It comes beside the pointer, grown in 120 ms.
    aim(&mut app, [140, 60]);
    for (i, f) in frames(&mut app, &seen, "Free", 9).iter().enumerate() {
        near(&f.tip, 140.0 + POINTER, 60.0 + POINTER);
        assert_eq!(f.tip.opacity < 1.0, i < 7, "{i}: {f:?}");
    }
    // On the same row and on to another it is there in the same frame, the
    // line on its row, and nothing is laid out while the row is the same.
    let mut row = 100.0_f32;
    for at in [
        [120, 90],
        [120, 20],
        [140, 90],
        [170, 20],
        [440, 90],
        [120, 60],
    ] {
        let sent = seen.lock().unwrap().batches.len();
        aim(&mut app, at);
        let f = next(&mut app, &seen, "Free");
        near(&f.tip, at[0] as f32 + POINTER, at[1] as f32 + POINTER);
        clear_of(&f.tip, at, plot);
        assert_eq!(f.tip.opacity, 1.0);
        let to = (at[0] as f32 / plot[0] * 6.0).round() * plot[0] / 6.0;
        if to == row {
            let seen = seen.lock().unwrap();
            assert!(seen.batches[sent..].iter().all(Vec::is_empty));
            assert!((f.dots[0].center()[0] - row).abs() < 0.1);
        }
        row = to;
        let rest = frames(&mut app, &seen, "Free", 10).pop().unwrap();
        assert!((rest.dots[0].center()[0] - row).abs() < 0.1, "{rest:?}");
        assert_eq!((rest.tip.x, rest.tip.y), (f.tip.x, f.tip.y));
    }
    // It goes where it is.
    let at = at_row(&app, &seen, "Free").unwrap().tip;
    app.hover("label:Away").unwrap();
    let went = frames(&mut app, &seen, "Free", 12);
    assert!((5..=8).contains(&went.len()), "{}", went.len());
    assert!(went.iter().all(|f| (f.tip.x, f.tip.y) == (at.x, at.y)));
    // And comes at once where the pointer is by then, not from there.
    aim(&mut app, [590, 180]);
    let f = next(&mut app, &seen, "Free");
    near(
        &f.tip,
        590.0 - POINTER - f.tip.size[0],
        180.0 - POINTER - f.tip.size[1],
    );
    assert!(f.tip.opacity < 0.5);
}

#[test]
fn the_tooltip_turns_over_at_each_edge_once_and_never_over_the_pointer() {
    let (mut app, seen) = watched::<Followed>(true);
    app.pause_clock().unwrap();
    let plot = plot_size(&app, "Free");
    aim(&mut app, [440, 20]);
    let own = frames(&mut app, &seen, "Free", 10).pop().unwrap().tip.size;
    println!("plot {plot:?}, tooltip {own:?}");
    // It fits right of 456 and below 146 here: the marks below are about these.
    assert_eq!(own, [128.0, 78.0]);
    assert!((plot[0] - 600.0).abs() < 0.1 && (200.0..250.0).contains(&plot[1]));
    let [right, below] = [|x: i32| x as f32 + POINTER, |y: i32| y as f32 + POINTER];
    let left = |x: i32| x as f32 - POINTER - own[0];
    let above = |y: i32| y as f32 - POINTER - own[1];
    // Over the right edge: a glide to the other side, clear of the pointer.
    aim(&mut app, [459, 20]);
    let turn = frames(&mut app, &seen, "Free", 11);
    assert!(turn[0].tip.x > left(459) + 60.0, "it jumped: {:?}", turn[0]);
    assert!(turn.windows(2).all(|f| f[1].tip.x <= f[0].tip.x));
    turn.iter().for_each(|f| clear_of(&f.tip, [459, 20], plot));
    near(&turn[10].tip, left(459), below(20));
    // A hand that trembles there does not turn it back; the way back does.
    for x in [455, 459, 455, 464, 455] {
        aim(&mut app, [x, 20]);
        near(&next(&mut app, &seen, "Free").tip, left(x), below(20));
    }
    aim(&mut app, [440, 20]);
    let back = frames(&mut app, &seen, "Free", 11);
    back.iter().for_each(|f| clear_of(&f.tip, [440, 20], plot));
    near(&back[10].tip, right(440), below(20));
    // The same at the bottom.
    let [last, past] = [138, 180];
    aim(&mut app, [440, past]);
    let turn = frames(&mut app, &seen, "Free", 11);
    assert!(turn[0].tip.y > above(past) + 30.0, "{:?}", turn[0]);
    turn.iter()
        .for_each(|f| clear_of(&f.tip, [440, past], plot));
    near(&turn[10].tip, right(440), above(past));
    for y in [last, 143, 148, 143, last] {
        aim(&mut app, [440, y]);
        let f = next(&mut app, &seen, "Free");
        clear_of(&f.tip, [440, y], plot);
        near(&f.tip, right(440), above(y));
    }
    aim(&mut app, [440, 60]);
    let back = frames(&mut app, &seen, "Free", 11);
    near(&back[10].tip, right(440), below(60));
    // Into the corner, and out of it: both at once.
    for (at, x, y) in [
        ([590, 180], left(590), above(180)),
        ([120, 20], right(120), below(20)),
    ] {
        aim(&mut app, at);
        let turn = frames(&mut app, &seen, "Free", 11);
        turn.iter().for_each(|f| clear_of(&f.tip, at, plot));
        near(&turn[10].tip, x, y);
    }
    // One corner's turn while the other's is on its way.
    aim(&mut app, [480, 20]);
    frames(&mut app, &seen, "Free", 3);
    aim(&mut app, [480, 180]);
    let turn = frames(&mut app, &seen, "Free", 11);
    turn.iter().for_each(|f| clear_of(&f.tip, [480, 180], plot));
    near(&turn[10].tip, left(480), above(180));
}

/// A chart in a small card, its tooltip nearly as tall as the plot.
#[component]
fn Tight() -> impl IntoElement {
    const KEYS: [&str; 5] = ["a", "b", "c", "d", "e"];
    let rows = columns(&KEYS.map(|k| (k, WEEK.as_slice())));
    let at = (0..=26).flat_map(|x| (0..=7).map(move |y| [x * 10 + 5, y * 20 + 4]));
    view().w(px(264.0)).child(aims(
        chart()
            .data(rows)
            .x("i")
            .series(KEYS.map(|k| ChartSeries::new(k, k)).to_vec())
            .accessibility_label("Tight")
            .h(px(150.0))
            .child(chart_bar())
            .child(chart_tooltip()),
        at,
    ))
}

#[test]
fn in_a_small_card_a_tall_tooltip_stays_in_the_plot_and_off_the_pointer() {
    let (mut app, seen) = watched::<Tight>(true);
    app.pause_clock().unwrap();
    let plot = plot_size(&app, "Tight");
    let mut sides = Vec::new();
    // Across at each height, there and back, a few frames at each point.
    for y in 0..=7 {
        for x in (0..=26).chain((0..=26).rev()) {
            let at = [x * 10 + 5, y * 20 + 4];
            if at[0] as f32 >= plot[0] || at[1] as f32 >= plot[1] {
                continue;
            }
            aim(&mut app, at);
            for _ in 0..2 {
                let f = next(&mut app, &seen, "Tight");
                clear_of(&f.tip, at, plot);
                let left = f.tip.x < at[0] as f32;
                if sides.last() != Some(&left) {
                    sides.push(left);
                }
            }
        }
    }
    let tip = at_row(&app, &seen, "Tight").unwrap().tip;
    println!("plot {plot:?}, tooltip {tip:?}, turns {}", sides.len());
    // Tall enough that it is neither over nor under a pointer in the middle.
    assert!(tip.size[1] * 2.0 > plot[1] && tip.size[1] < plot[1]);
    // One turn on the way there, one on the way back, at each height.
    assert!(sides.len() <= 2 * 8 + 1, "{}", sides.len());
}

#[test]
fn the_keys_put_the_tooltip_beside_the_rows_value() {
    let (mut app, seen) = watched::<Followed>(true);
    app.pause_clock().unwrap();
    let on = week_at(&app, "Free");
    let [width, height] = plot_size(&app, "Free");
    let place = move |row: f32, own: [f32; 2]| {
        let [x, y, _] = on(row);
        let after = |at: f32, own: f32, all: f32| match at + VALUE + own > all {
            true => at - VALUE - own,
            false => at + VALUE,
        };
        [after(x, own[0], width), after(y, own[1], height)]
    };
    app.press_key("Tab").unwrap();
    app.press_key("ArrowRight").unwrap();
    let f = frames(&mut app, &seen, "Free", 9);
    let own = f[8].tip.size;
    // It comes there, and glides from row to row.
    let [x, y] = place(0.0, own);
    f.iter().for_each(|f| near(&f.tip, x, y));
    for row in 1..=6 {
        let was = at_row(&app, &seen, "Free").unwrap().tip;
        app.press_key("ArrowRight").unwrap();
        let f = frames(&mut app, &seen, "Free", 11);
        let [x, y] = place(row as f32, own);
        assert!(
            (f[0].tip.x - was.x).abs() < (x - was.x).abs() / 2.0 + 0.1,
            "{row}"
        );
        near(&f[10].tip, x, y);
    }
    // The pointer takes it at once, the keys take it back in a glide, though
    // the pointer still rests there.
    aim(&mut app, [120, 90]);
    near(&next(&mut app, &seen, "Free").tip, 136.0, 106.0);
    frames(&mut app, &seen, "Free", 11);
    app.press_key("ArrowRight").unwrap();
    let f = frames(&mut app, &seen, "Free", 11);
    let [x, y] = place(2.0, own);
    assert!(
        (f[0].tip.x - 136.0).abs() < (x - 136.0).abs() / 2.0,
        "{:?}",
        f[0]
    );
    near(&f[10].tip, x, y);
    aim(&mut app, [120, 60]);
    near(&next(&mut app, &seen, "Free").tip, 136.0, 76.0);
}

/// So narrow that a tooltip beside a finger in the middle is nearer to it than
/// elsewhere, and too tall to be over or under it.
#[test]
fn in_a_small_card_a_finger_does_not_hide_the_tooltip() {
    let (mut app, seen) = watched::<Tight>(false);
    app.pause_clock().unwrap();
    let plot = plot_size(&app, "Tight");
    let mut to = |at: [i32; 2]| {
        let by = point(
            px(at[0] as f32 - plot[0] / 2.0),
            px(at[1] as f32 - plot[1] / 2.0),
        );
        app.drag_and_hold("label:Tight", by, DragOptions::default())
            .unwrap();
        for f in frames(&mut app, &seen, "Tight", 12) {
            clear_of(&f.tip, at, plot);
        }
        app.drop_held().unwrap();
        frames(&mut app, &seen, "Tight", 12);
    };
    for y in [20, 60, 90] {
        for x in [30, 90, 115, 125, 135, 145, 180, 240] {
            to([x, y]);
        }
    }
}

#[test]
fn a_finger_has_the_tooltip_over_it() {
    let (mut app, seen) = watched::<Followed>(false);
    app.pause_clock().unwrap();
    let plot = plot_size(&app, "Free");
    // From the plot's middle: to where, and whether there is room over it.
    for (to, over) in [
        ([400, 180], true),
        ([170, 110], true),
        ([590, 200], true),
        ([400, 60], false),
        ([590, 20], false),
    ] {
        let by = point(
            px(to[0] as f32 - plot[0] / 2.0),
            px(to[1] as f32 - plot[1] / 2.0),
        );
        app.drag_and_hold("label:Free", by, DragOptions::default())
            .unwrap();
        let f = frames(&mut app, &seen, "Free", 12);
        for f in &f {
            clear_of(&f.tip, to, plot);
            assert!(f.tip.y <= to[1] as f32, "under the finger: {f:?}");
        }
        let (tip, own) = (f[11].tip, f[11].tip.size);
        let x = match to[0] as f32 + FINGER + own[0] > plot[0] {
            true => to[0] as f32 - FINGER - own[0],
            false => to[0] as f32 + FINGER,
        };
        // Without room over it, beside it as high as the plot goes.
        let y = if over {
            to[1] as f32 - FINGER - own[1]
        } else {
            0.0
        };
        near(&tip, x, y);
        // It lifts: the tooltip goes where it is.
        app.drop_held().unwrap();
        let went = frames(&mut app, &seen, "Free", 12);
        assert!(went.len() < 9, "{}", went.len());
        assert!(went.iter().all(|f| (f.tip.x, f.tip.y) == (tip.x, tip.y)));
    }
}

#[component]
fn Pointed() -> impl IntoElement {
    let of = |label: &'static str, at: Vec<[i32; 2]>| {
        let c = plain(label, week(), &["v"])
            .child(chart_bar())
            .child(chart_tooltip());
        aims(c, at)
    };
    view()
        .w(px(600.0))
        .gap(px(20.0))
        .child(of("Up", vec![[190, 30], [205, 110], [360, 40]]))
        .child(of("Across", vec![[100, 70], [260, 78], [260, 160]]).layout(Axis::Vertical))
}

#[test]
fn over_bars_the_band_fills_the_row_and_the_tooltip_follows_the_pointer() {
    for (k, label, stops) in [
        (0, "Up", [[190, 30], [205, 110], [360, 40]]),
        (1, "Across", [[100, 70], [260, 78], [260, 160]]),
    ] {
        let (mut app, seen) = watched::<Pointed>(true);
        app.pause_clock().unwrap();
        let size = plot_size(&app, label);
        let row = |i: f32| size[k] * i / 7.0;
        let middle = |at: [i32; 2]| row((at[k] as f32 / row(1.0)).floor() + 0.5);
        for (i, at) in stops.into_iter().enumerate() {
            aim(&mut app, at);
            let f = frames(&mut app, &seen, label, 12);
            println!("{label} {size:?} {:?}", f[11]);
            for f in &f {
                clear_of(&f.tip, at, size);
                assert!(f.dots.is_empty());
            }
            near_or_turned(&f[11].tip, at, size);
            // The band is all of the row's, the plot's whole other way, and
            // glides to another row.
            let band = &f[11].cross;
            assert!((band.center()[k] - middle(at)).abs() < 1.0, "{band:?}");
            assert!((row(0.6)..=row(1.0)).contains(&band.size[k]));
            assert!((band.size[1 - k] - size[1 - k]).abs() < 0.1);
            if i == 2 {
                assert!((f[0].cross.center()[k] - middle(at)).abs() > row(0.3));
            }
        }
    }
}

/// It is beside the point, on the side with room for it.
fn near_or_turned(tip: &Part, at: [i32; 2], plot: [f32; 2]) {
    clear_of(tip, at, plot);
    let place = [0, 1].map(|k| {
        let at = at[k] as f32;
        match at + POINTER + tip.size[k] > plot[k] {
            true => at - POINTER - tip.size[k],
            false => at + POINTER,
        }
    });
    near(tip, place[0], place[1].max(0.0));
}

#[component]
fn Ridden() -> impl IntoElement {
    stream_with(ChartTooltipPlacement::Top)
}

#[component]
fn Rested() -> impl IntoElement {
    stream_with(ChartTooltipPlacement::Pointer)
}

#[test]
fn over_a_stream_the_row_stays_under_a_pointer_that_rests() {
    let (mut app, seen) = watched::<Rested>(true);
    app.pause_clock().unwrap();
    app.hover("label:here").unwrap();
    let first = frames(&mut app, &seen, "Ride", 12).pop().unwrap();
    let [width, height] = plot_size(&app, "Ride");
    near(&first.tip, width / 2.0 + POINTER, height / 2.0 + POINTER);
    let texts = |app: &Headless| app.screen().texts().join(" ");
    for _ in 0..3 {
        let was = texts(&app);
        app.press("label:Next").unwrap();
        // They are on the next row, and the rows pass as the line stands still.
        for f in frames(&mut app, &seen, "Ride", 60) {
            assert_eq!((f.tip.x, f.tip.y), (first.tip.x, first.tip.y));
            let [cross, dot] = [f.cross.center()[0], f.dots[0].center()[0]];
            assert!((cross - first.cross.center()[0]).abs() < 1.0, "{f:?}");
            assert!((cross - dot).abs() < 0.51);
        }
        assert_ne!(texts(&app), was, "the values of another row");
    }
    // Past the plot it is on none.
    app.hover("label:Next").unwrap();
    frames(&mut app, &seen, "Ride", 30);
    assert!(at_row(&app, &seen, "Ride").is_none());
}

// ---------------------------------------------------------------------------
// The class and the style of every part, from Rust

/// The parts that take a class and a style, each with a color of its own.
const PARTS: [&str; 32] = [
    "Chart crossLine",
    "Chart crossLine, a band",
    "ChartGrid line",
    "ChartAxis label",
    "ChartAxis label, live",
    "ChartLine line",
    "ChartLine line, dashed",
    "ChartLine dot",
    "ChartLine hoverDot",
    "ChartArea background",
    "ChartArea background, solid",
    "ChartArea line",
    "ChartArea hoverDot",
    "ChartBar bar",
    "ChartBar bar, segmented",
    "ChartBar label",
    "ChartTooltip name",
    "ChartTooltip swatch",
    "ChartTooltip label",
    "ChartTooltip value",
    "ChartLegend",
    "ChartLegend swatch",
    "ChartLegend label",
    "ChartEndLabel dot",
    "ChartEndLabel tag",
    "ChartEndLabel label",
    "ChartBrush line",
    "ChartBrush thumb",
    "ChartReferenceLine line",
    "ChartReferenceLine tag",
    "ChartReferenceLine label",
    "ChartReferenceLine tag, still",
];

/// `part`'s color.
fn own(part: &str) -> nsh_core::Color {
    let i = PARTS.iter().position(|p| *p == part).expect(part);
    nsh_core::Color(0x2a00_e7ff | (0x40 + i as u32) << 16)
}

/// The kinds of parts: what of one is colored.
#[derive(Clone, Copy)]
enum Paint {
    Fill,
    Shape,
    Line,
    Words,
}
use Paint::*;

/// `part`'s color as its class, or as its style: the other is left out.
#[derive(Clone, Copy)]
struct Given {
    by_class: bool,
}

impl Given {
    fn class(self, paint: Paint, part: &'static str) -> Option<SharedString> {
        let color = own(part).0 >> 8;
        let utility = match paint {
            Fill => "bg",
            Shape => "fill",
            Line => "stroke",
            Words => "text",
        };
        self.by_class
            .then(|| format!("{utility}-[#{color:06x}]").into())
    }

    fn style(
        self,
        paint: Paint,
        part: &'static str,
    ) -> impl FnOnce(StyleRefinement) -> StyleRefinement {
        let color = own(part);
        move |s| match paint {
            _ if self.by_class => s,
            Fill => s.bg(color),
            Shape => s.fill_color(color),
            Line => s.stroke_color(color),
            Words => s.text_color(color),
        }
    }
}

fn every_part(given: Given) -> impl IntoElement {
    let of = |label: &'static str| {
        plain(label, week(), &["v"])
            .child(spot(format!("on {label}"), 0.4, 0.5))
            .child(chart_tooltip())
    };
    view()
        .w(px(600.0))
        .child(
            chart()
                .data(week())
                .x("i")
                .series(vec![ChartSeries::new("v", "v")])
                .accessibility_label("Lines")
                .cross_line_class(given.class(Fill, "Chart crossLine"))
                .cross_line_style(given.style(Fill, "Chart crossLine"))
                .child(
                    chart_grid()
                        .line_class(given.class(Line, "ChartGrid line"))
                        .line_style(given.style(Line, "ChartGrid line")),
                )
                .child(
                    chart_axis()
                        .label_class(given.class(Words, "ChartAxis label"))
                        .label_style(given.style(Words, "ChartAxis label")),
                )
                .child(
                    chart_line()
                        .dot(true)
                        .line_class(given.class(Line, "ChartLine line"))
                        .line_style(given.style(Line, "ChartLine line"))
                        .dot_class(given.class(Fill, "ChartLine dot"))
                        .dot_style(given.style(Fill, "ChartLine dot"))
                        .hover_dot_class(given.class(Fill, "ChartLine hoverDot"))
                        .hover_dot_style(given.style(Fill, "ChartLine hoverDot")),
                )
                .child(
                    chart_end_label()
                        .dot_class(given.class(Fill, "ChartEndLabel dot"))
                        .dot_style(given.style(Fill, "ChartEndLabel dot"))
                        .tag_class(given.class(Fill, "ChartEndLabel tag"))
                        .tag_style(given.style(Fill, "ChartEndLabel tag"))
                        .label_class(given.class(Words, "ChartEndLabel label"))
                        .label_style(given.style(Words, "ChartEndLabel label")),
                )
                .child(
                    chart_brush()
                        .default_value(Some(ChartBrushValue::new(1, 4)))
                        .line_class(given.class(Fill, "ChartBrush line"))
                        .line_style(given.style(Fill, "ChartBrush line"))
                        .thumb_class(given.class(Fill, "ChartBrush thumb"))
                        .thumb_style(given.style(Fill, "ChartBrush thumb")),
                )
                .child(
                    chart_reference_line()
                        .draggable(true)
                        .default_value(Some(200.0))
                        .line_class(given.class(Line, "ChartReferenceLine line"))
                        .line_style(given.style(Line, "ChartReferenceLine line"))
                        .tag_class(given.class(Fill, "ChartReferenceLine tag"))
                        .tag_style(given.style(Fill, "ChartReferenceLine tag"))
                        .label_class(given.class(Words, "ChartReferenceLine label"))
                        .label_style(given.style(Words, "ChartReferenceLine label")),
                )
                .child(
                    chart_legend()
                        .class(given.class(Fill, "ChartLegend"))
                        .style(given.style(Fill, "ChartLegend"))
                        .swatch_class(given.class(Fill, "ChartLegend swatch"))
                        .swatch_style(given.style(Fill, "ChartLegend swatch"))
                        .label_class(given.class(Words, "ChartLegend label"))
                        .label_style(given.style(Words, "ChartLegend label")),
                )
                .child(
                    chart_tooltip()
                        .name_class(given.class(Words, "ChartTooltip name"))
                        .name_style(given.style(Words, "ChartTooltip name"))
                        .swatch_class(given.class(Fill, "ChartTooltip swatch"))
                        .swatch_style(given.style(Fill, "ChartTooltip swatch"))
                        .label_class(given.class(Words, "ChartTooltip label"))
                        .label_style(given.style(Words, "ChartTooltip label"))
                        .value_class(given.class(Words, "ChartTooltip value"))
                        .value_style(given.style(Words, "ChartTooltip value")),
                )
                .child(spot("on Lines".into(), 0.4, 0.5)),
        )
        .child(
            of("Areas").child(
                chart_area()
                    .background_class(given.class(Fill, "ChartArea background"))
                    .background_style(given.style(Fill, "ChartArea background"))
                    .line_class(given.class(Line, "ChartArea line"))
                    .line_style(given.style(Line, "ChartArea line"))
                    .hover_dot_class(given.class(Fill, "ChartArea hoverDot"))
                    .hover_dot_style(given.style(Fill, "ChartArea hoverDot")),
            ),
        )
        .child(
            of("Solid").child(
                chart_area()
                    .variant(ChartAreaVariant::Solid)
                    .background_class(given.class(Fill, "ChartArea background, solid"))
                    .background_style(given.style(Fill, "ChartArea background, solid")),
            ),
        )
        .child(
            of("Bars")
                .cross_line_class(given.class(Fill, "Chart crossLine, a band"))
                .cross_line_style(given.style(Fill, "Chart crossLine, a band"))
                .child(
                    chart_bar()
                        .label(true)
                        .bar_class(given.class(Shape, "ChartBar bar"))
                        .bar_style(given.style(Shape, "ChartBar bar"))
                        .label_class(given.class(Words, "ChartBar label"))
                        .label_style(given.style(Words, "ChartBar label")),
                )
                .child(
                    chart_reference_line()
                        .default_value(Some(200.0))
                        .tag_class(given.class(Fill, "ChartReferenceLine tag, still"))
                        .tag_style(given.style(Fill, "ChartReferenceLine tag, still")),
                ),
        )
        .child(
            of("Pieces").child(
                chart_bar()
                    .variant(ChartBarVariant::Segmented)
                    .bar_class(given.class(Shape, "ChartBar bar, segmented"))
                    .bar_style(given.style(Shape, "ChartBar bar, segmented")),
            ),
        )
        .child(
            plain("Dashes", week(), &["v"])
                .live(true)
                .child(
                    chart_line()
                        .variant(ChartLineVariant::Dashed)
                        .line_class(given.class(Line, "ChartLine line, dashed"))
                        .line_style(given.style(Line, "ChartLine line, dashed")),
                )
                .child(
                    chart_axis()
                        .placement(Placement::Bottom)
                        .label_class(given.class(Words, "ChartAxis label, live"))
                        .label_style(given.style(Words, "ChartAxis label, live")),
                ),
        )
}

#[component]
fn PartsByStyle() -> impl IntoElement {
    every_part(Given { by_class: false })
}

#[component]
fn PartsByClass() -> impl IntoElement {
    every_part(Given { by_class: true })
}

/// The parts of `C` whose color is never drawn.
fn undrawn(root: nsh_core::element::Root) -> Vec<&'static str> {
    let mut config = nsh_engine::EngineConfig {
        viewport: nsh_core::Size::new(px(800.0), px(2400.0)),
        clock: nsh_engine::Clock::manual(std::time::SystemTime::now()),
        ..nsh_engine::EngineConfig::new(root)
    };
    config.environment.os = nsh_core::platform::Os::MacOs;
    let mut app = Headless::start(config).unwrap();
    let sent = Arc::new(Mutex::new(String::new()));
    let all = sent.clone();
    app.observe(move |_, batch| {
        for item in &batch.items {
            all.lock().unwrap().push_str(&format!("{item:?}\n"));
        }
    });
    app.first_render().unwrap();
    for chart in ["Lines", "Areas", "Bars"] {
        app.hover(&format!("label:on {chart}")).unwrap();
        app.run_for(Duration::from_millis(300)).unwrap();
    }
    let sent = sent.lock().unwrap();
    let mut parts = PARTS.to_vec();
    parts.retain(|p| !sent.contains(&format!("{:?}", own(p))));
    parts
}

#[test]
fn a_parts_style_from_rust_goes_over_its_default() {
    let lost = undrawn(nsh_testing::windowed_root::<PartsByStyle>());
    assert!(lost.is_empty(), "their styles do nothing: {lost:#?}");
}

#[test]
fn a_parts_class_from_rust_goes_over_its_default() {
    let lost = undrawn(nsh_testing::windowed_root::<PartsByClass>());
    assert!(lost.is_empty(), "their classes do nothing: {lost:#?}");
}
