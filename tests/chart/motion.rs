//! What a chart does on the way from one picture to the next. Each page has two
//! charts of the same state: one that moves, and one with `animated={false}`,
//! which is where the other has to end.

use std::rc::Rc;

use nsh_core::{canvas::Paint, element::RowText};

use super::*;

const NAMES: [&str; 3] = ["a", "b", "c"];

#[derive(Debug, Clone, Copy, PartialEq)]
enum Mark {
    Bar,
    Labeled,
    Piled,
    Cut,
    Line,
    Dots,
    Area,
    PiledArea,
}

/// All that changes in these charts.
#[derive(Debug, Clone, PartialEq)]
struct State {
    /// Each row's name, and its values.
    rows: Vec<(u32, [f64; 3])>,
    series: usize,
    mark: Mark,
    curve: ChartCurve,
    goal: f64,
    most: Option<f64>,
    /// In the default look, the highest row lit.
    lit: bool,
}

/// `n` rows whose values are not each other's.
fn rows(n: u32) -> Vec<(u32, [f64; 3])> {
    let value = |i: u32, by: u32| f64::from(100 + (i * by) % 311);
    (0..n)
        .map(|i| (i, [value(i, 173), value(i, 97), value(i, 211)]))
        .collect()
}

fn any(e: impl IntoElement) -> AnyElement {
    e.into_element()
}

const fn first() -> State {
    State {
        rows: Vec::new(),
        series: 1,
        mark: Mark::Bar,
        curve: ChartCurve::Natural,
        goal: 200.0,
        most: None,
        lit: false,
    }
}

type Shared = &'static Mutex<State>;
type Turn = fn(&mut State);

fn chart_of(label: &'static str, now: Signal<State>, animated: bool) -> impl IntoElement {
    let data = move || {
        now.with(|s| {
            let column = |i: usize| s.rows.iter().map(|r| r.1[i]).collect::<Vec<_>>();
            let columns = (0..3).map(|i| (NAMES[i].into(), column(i)));
            Rows::from_columns(s.rows.len(), columns)
        })
    };
    let names = move || {
        let ids: Vec<u32> = now.with(|s| s.rows.iter().map(|r| r.0).collect());
        RowText::from_fn(move |i| {
            ids.get(i)
                .map(|id| format!("R{id}"))
                .unwrap_or_default()
                .into()
        })
    };
    let series = move || {
        let all = &NAMES[..now.with(|s| s.series)];
        all.iter()
            .map(|k| ChartSeries::new(*k, *k))
            .collect::<Vec<_>>()
    };
    let scale = move || {
        now.with(|s| s.most).map(|most| ChartScale::Linear {
            domain: Some([0.0, most]),
            reverse: false,
        })
    };
    let curve = move || now.with(|s| s.curve);
    let marks = dynamic(move || match now.with(|s| s.mark) {
        Mark::Bar => any(chart_bar()),
        Mark::Labeled => any(chart_bar().label(true)),
        Mark::Piled => any(chart_bar().stack("s")),
        Mark::Cut => any(chart_bar().variant(ChartBarVariant::Segmented)),
        Mark::Line => any(chart_line().curve(curve)),
        Mark::Dots => any(chart_line().curve(curve).dot(true)),
        Mark::Area => any(chart_area().curve(curve)),
        Mark::PiledArea => any(chart_area().curve(curve).stack("s")),
    });
    let lit = move || now.with(|s| s.lit);
    let c = nsh_ui::chart()
        .variant(move || match lit() {
            true => ChartVariant::Default,
            false => ChartVariant::Colored,
        })
        .data(data)
        .x(names)
        .series(series)
        .y_scale(scale)
        .animated(animated)
        .accessibility_label(label)
        .child(chart_grid())
        .child(chart_axis().placement(Placement::Left))
        .child(chart_axis())
        .child(marks)
        // With it the newest values are what is lit.
        .child(when(move || !lit(), chart_end_label))
        .child(chart_tooltip())
        .child(
            chart_reference_line()
                .label("Goal")
                .value(move || Some(now.with(|s| s.goal))),
        );
    let c = aims(c, [[80, 60], [250, 60], [420, 60]]);
    view().test_id(label).child(c)
}

fn page(state: Shared, one: bool) -> impl IntoElement {
    let now = signal(state.lock().unwrap().clone());
    view()
        .w(px(600.0))
        .child(chart_of("Moves", now, true))
        .children((!one).then(|| chart_of("Still", now, false)))
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || now.set(state.lock().unwrap().clone())),
        )
}

/// A page of its own for each test: they run at the same time.
macro_rules! page_of {
    ($page:ident, $state:ident) => {
        page_of!($page, $state, false);
    };
    ($page:ident, $state:ident, $one:literal) => {
        static $state: Mutex<State> = Mutex::new(first());

        #[component]
        fn $page() -> impl IntoElement {
            page(&$state, $one)
        }
    };
}

/// `C` on a clock that only [`wait`] and [`moment`] move: a press would let
/// what it starts come to its end.
fn opened<C: Component<Props = ()>>(height: f32) -> (Headless, Arc<Mutex<Seen>>) {
    let (mut app, seen) = watched_in::<C>(true, height);
    app.pause_clock().unwrap();
    (app, seen)
}

/// The state is `to` now, on the page and in the next frame.
fn turn(app: &mut Headless, state: Shared, to: impl FnOnce(&mut State)) {
    to(&mut state.lock().unwrap());
    app.press("label:Next").unwrap();
}

/// What there is of the chart in the box `id`, as it is drawn now: each view's
/// place with the transforms on it, how much of it shows, its text and its
/// drawing.
#[derive(Debug)]
pub(super) struct Shown {
    pub(super) at: [f32; 2],
    pub(super) size: [f32; 2],
    pub(super) alpha: f32,
    clips: bool,
    pub(super) text: Option<String>,
    pub(super) color: Option<u32>,
    /// What the view it is in is filled with.
    pub(super) ground: Option<u32>,
    pub(super) drawing: Option<Arc<Drawing>>,
}

impl Shown {
    pub(super) fn middle(&self) -> [f32; 2] {
        [0, 1].map(|i| self.at[i] + self.size[i] / 2.0)
    }
}

pub(super) fn shown(app: &Headless, seen: &Arc<Mutex<Seen>>, id: &str) -> Vec<Shown> {
    let seen = seen.lock().unwrap();
    let mut from: HashMap<NodeId, ([f32; 2], f32)> = HashMap::new();
    let mut origin = [0.0; 2];
    let mut out = Vec::new();
    for n in app.screen().layout_nodes() {
        let is = n.test_id.as_deref() == Some(id);
        if is {
            origin = [n.bounds.origin.x.0, n.bounds.origin.y.0];
        }
        let around = match from.get(&n.parent) {
            Some(around) => *around,
            None if is => ([0.0; 2], 1.0),
            None => continue,
        };
        let bound = seen.bound.get(&n.id);
        let value = |prop| {
            let bound = bound?.iter().find(|(p, _)| *p == prop)?;
            Some(seen.graph.eval(bound.1).number())
        };
        let ([mut x, mut y], mut alpha) = around;
        if let Some(look) = seen.looks.get(&n.id) {
            for (i, op) in look.ops().iter().enumerate() {
                let by = value(AnimationProp::Transform(i as u8)).unwrap_or(op.value);
                match op.kind {
                    TransformKind::TranslateX => x += by,
                    TransformKind::TranslateY => y += by,
                    _ => {}
                }
            }
        }
        let own = seen.alphas.get(&n.id).copied().unwrap_or(1.0);
        alpha *= value(AnimationProp::Opacity).unwrap_or(own);
        from.insert(n.id, ([x, y], alpha));
        if n.hidden {
            continue;
        }
        let bounds = n.bounds;
        out.push(Shown {
            at: [
                bounds.origin.x.0 + x - origin[0],
                bounds.origin.y.0 + y - origin[1],
            ],
            size: [bounds.size.width.0, bounds.size.height.0],
            alpha,
            clips: n.clips,
            text: seen.texts.get(&n.id).cloned(),
            color: seen.inks.get(&n.id).copied(),
            ground: seen.grounds.get(&n.parent).copied(),
            drawing: seen.drawings.get(&n.id).cloned(),
        });
    }
    out
}

/// `text` with its numbers to a tenth.
fn tenths(text: &str) -> String {
    let mut out = String::new();
    let mut number = String::new();
    for c in text.chars().chain(['\n']) {
        let goes_on = !number.is_empty() && matches!(c, '.' | 'e');
        let sign = c == '-' && (number.is_empty() || number.ends_with('e'));
        if c.is_ascii_digit() || sign || goes_on {
            number.push(c);
            continue;
        }
        match number.parse::<f64>() {
            Ok(n) => out += &format!("{:.1}", (n * 10.0).round() / 10.0 + 0.0),
            Err(_) => out += &number,
        }
        number.clear();
        out.push(c);
    }
    out
}

/// All that shows, the same for the same picture.
pub(super) fn picture(app: &Headless, seen: &Arc<Mutex<Seen>>, id: &str) -> Vec<String> {
    let mut all: Vec<_> = shown(app, seen, id)
        .into_iter()
        .filter(|s| s.alpha > 0.0 && (s.text.is_some() || s.drawing.is_some()))
        .map(|s| {
            let what = match (&s.text, &s.drawing) {
                (Some(text), _) => text.clone(),
                // The lines of a grid are in any order.
                (_, Some(d)) => {
                    let all = tenths(&format!("{:?}", d.ops));
                    let all = all.replace(['[', ']', ' ', '\n'], "");
                    let strokes = all.matches("Stroke(None)").count();
                    let all = all.replace("Stroke(None)", "");
                    let mut paths: Vec<_> = all.split("Path(MoveTo").collect();
                    paths.sort_unstable();
                    format!("{strokes} {}", paths.concat())
                }
                _ => String::new(),
            };
            tenths(&format!("{:?} {:?} {} {what}", s.at, s.size, s.alpha))
        })
        .collect();
    all.sort();
    all
}

/// Both charts of the page show the same.
pub(super) fn same(app: &Headless, seen: &Arc<Mutex<Seen>>, what: &str) {
    let (a, b) = (picture(app, seen, "Moves"), picture(app, seen, "Still"));
    let less = |a: &[String], b: &[String]| -> Vec<String> {
        a.iter().filter(|x| !b.contains(x)).cloned().collect()
    };
    let (over, missing) = (less(&a, &b), less(&b, &a));
    assert!(
        over.is_empty() && missing.is_empty() && a.len() == b.len(),
        "{what}\nmoves: {over:#?}\nstill: {missing:#?}\n{} {}",
        a.len(),
        b.len()
    );
}

/// The bars filled in the box `id`, from its corner.
fn bars_in(all: &[Shown]) -> Vec<([f32; 4], f32)> {
    let mut out = Vec::new();
    for s in all {
        let Some(d) = &s.drawing else { continue };
        let num = |n: &Num| match *n {
            Num::Const(c) => c,
            Num::Slot(_) => f32::NAN,
        };
        let ([mut dx, mut dy], mut alpha) = (s.at, 1.0);
        let mut path = None;
        for op in &d.ops {
            match op {
                CanvasOp::Translate(x, y) => (dx, dy) = (dx + num(x), dy + num(y)),
                CanvasOp::GlobalAlpha(a) => alpha = num(a),
                CanvasOp::Path(PathOp::Rect(r) | PathOp::RoundRect(r, _)) => path = Some(r),
                CanvasOp::FillRect(_) | CanvasOp::Fill(..) => {
                    let r = match op {
                        CanvasOp::FillRect(r) => Some(r),
                        _ => path.take(),
                    };
                    if let Some([x, y, w, h]) = r.map(|r| r.each_ref().map(num)) {
                        out.push(([x + dx, y + dy, x + dx + w, y + dy + h], alpha * s.alpha));
                    }
                }
                _ => {}
            }
        }
    }
    out.sort_by(|a, b| a.0[0].total_cmp(&b.0[0]));
    out
}

/// The middle of the text `words`, and how much of it shows.
fn text_at(all: &[Shown], words: &str) -> Option<([f32; 2], f32)> {
    let s = all.iter().find(|s| s.text.as_deref() == Some(words))?;
    let [x, y] = s.at;
    Some(([x + s.size[0] / 2.0, y + s.size[1] / 2.0], s.alpha))
}

pub(super) fn wait(app: &mut Headless, ms: u64) {
    app.run_for(Duration::from_millis(ms)).unwrap();
}

/// A frame of the app; the animator's graph goes along.
pub(super) fn moment(app: &mut Headless, seen: &Arc<Mutex<Seen>>, id: &str) -> Vec<Shown> {
    frame(app, seen);
    shown(app, seen, id)
}

/// Whether there is a mark in any drawing.
pub(super) fn draws(all: &[Shown]) -> bool {
    use CanvasOp::{Fill, FillRect, Path};
    let mark = |op: &CanvasOp| matches!(op, Fill(..) | FillRect(_) | Path(_));
    let mut drawings = all.iter().filter_map(|s| s.drawing.as_ref());
    drawings.any(|d| d.ops.iter().any(mark))
}

page_of!(EndsPage, ENDS);

/// Each change there is, one after the other: where the chart ends is where one
/// that does not move is.
#[test]
fn every_change_ends_in_the_picture_of_a_chart_that_does_not_move() {
    *ENDS.lock().unwrap() = State {
        rows: rows(8),
        ..first()
    };
    let (mut app, seen) = opened::<EndsPage>(1200.0);
    same(&app, &seen, "at the start");
    type Turn = fn(&mut State);
    let turns: [(&str, Turn); 20] = [
        ("values", |s| {
            s.rows.iter_mut().for_each(|r| r.1[0] = 500.0 - r.1[0])
        }),
        ("order", |s| {
            s.rows.sort_by(|a, b| b.1[0].total_cmp(&a.1[0]))
        }),
        ("rows go", |s| s.rows.retain(|r| r.0 % 3 != 1)),
        ("rows come", |s| s.rows.extend(rows(12).into_iter().skip(8))),
        ("a series comes", |s| s.series = 3),
        ("a pile", |s| s.mark = Mark::Piled),
        ("areas in a pile", |s| s.mark = Mark::PiledArea),
        ("a series goes", |s| s.series = 2),
        ("lines", |s| s.mark = Mark::Line),
        ("straight", |s| s.curve = ChartCurve::Linear),
        ("order of a line", |s| s.rows.reverse()),
        ("steps", |s| s.curve = ChartCurve::StepAfter),
        ("dots", |s| s.mark = Mark::Dots),
        ("bars", |s| s.mark = Mark::Labeled),
        ("the scale", |s| s.most = Some(1_000.0)),
        ("the goal", |s| s.goal = 700.0),
        ("cut bars", |s| s.mark = Mark::Cut),
        ("an area", |s| s.mark = Mark::Area),
        ("no rows", |s| s.rows.clear()),
        ("rows again", |s| {
            (s.rows, s.most, s.mark) = (rows(5), None, Mark::Bar)
        }),
    ];
    for (what, to) in turns {
        turn(&mut app, &ENDS, to);
        wait(&mut app, 60);
        let half = picture(&app, &seen, "Moves");
        // Dots, and cuts in bars that stay, are there or not.
        let moves = half != picture(&app, &seen, "Still");
        assert!(
            moves || ["dots", "cut bars"].contains(&what),
            "{what} does not move"
        );
        wait(&mut app, 3_000);
        settle(&seen, 1e6);
        same(&app, &seen, what);
    }
}

/// Numbers that look like any, the same in every run.
pub(super) struct Dice(pub(super) u64);

impl Dice {
    pub(super) fn roll(&mut self, sides: u64) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0 % sides
    }
}

page_of!(RandomPageA, RANDOM_A);
page_of!(RandomPageB, RANDOM_B);
page_of!(RandomPageC, RANDOM_C);
page_of!(RandomPageD, RANDOM_D);
page_of!(RandomPageE, RANDOM_E);

#[test]
fn a_hundred_changes_in_the_middle_of_each_other_end_right() {
    changes_in_changes::<RandomPageA>(&RANDOM_A, false, 0x9e37_79b9_7f4a_7c15);
}

#[test]
fn another_hundred_changes_end_right() {
    changes_in_changes::<RandomPageB>(&RANDOM_B, false, 0xd1b5_4a32_d192_ed03);
}

#[test]
fn a_third_hundred_changes_end_right() {
    changes_in_changes::<RandomPageC>(&RANDOM_C, false, 0x2545_f491_4f6c_dd1d);
}

#[test]
fn a_hundred_changes_of_a_lit_chart_end_right() {
    changes_in_changes::<RandomPageD>(&RANDOM_D, true, 0xdaa6_6d2c_7ddf_743f);
}

#[test]
fn another_hundred_changes_of_a_lit_chart_end_right() {
    changes_in_changes::<RandomPageE>(&RANDOM_E, true, 0x78dd_e6e5_fd29_f054);
}

/// Changes one after the other, most of them in the middle of the one before:
/// nothing is left where it does not belong, and no frame is without marks.
fn changes_in_changes<C: Component<Props = ()>>(state: Shared, lit: bool, seed: u64) {
    *state.lock().unwrap() = State {
        rows: rows(9),
        lit,
        ..first()
    };
    let (mut app, seen) = opened::<C>(1200.0);
    let mut dice = Dice(seed);
    let marks = [
        Mark::Bar,
        Mark::Labeled,
        Mark::Piled,
        Mark::Cut,
        Mark::Line,
        Mark::Dots,
        Mark::Area,
        Mark::PiledArea,
    ];
    let curves = [
        ChartCurve::Natural,
        ChartCurve::Linear,
        ChartCurve::StepAfter,
    ];
    let mut did = Vec::new();
    for round in 0..100 {
        let what = dice.roll(9);
        did.push(what);
        turn(&mut app, state, |s| match what {
            0 | 1 => {
                for row in &mut s.rows {
                    row.1 = row.1.map(|_| dice.roll(600) as f64 - 60.0);
                }
            }
            2 => {
                let long = s.rows.len();
                let at = dice.roll(long.max(1) as u64) as usize;
                s.rows.rotate_left(at.min(long));
            }
            3 => s.rows.sort_by(|a, b| b.1[0].total_cmp(&a.1[0])),
            4 => {
                let keep = dice.roll(7) as u32 + 1;
                s.rows.retain(|r| r.0 % 8 != keep);
            }
            5 => {
                for (id, values) in rows(12) {
                    if !s.rows.iter().any(|r| r.0 == id) && dice.roll(2) == 0 {
                        s.rows.push((id, values));
                    }
                }
            }
            6 => s.series = dice.roll(3) as usize + 1,
            7 => s.mark = marks[dice.roll(8) as usize],
            _ => {
                s.curve = curves[dice.roll(3) as usize];
                s.goal = dice.roll(900) as f64;
            }
        });
        let ends = round % 4 == 3;
        for _ in 0..dice.roll(12) + 1 {
            let all = moment(&mut app, &seen, "Moves");
            assert!(draws(&all), "round {round}: nothing is drawn");
        }
        if ends {
            wait(&mut app, 3_500);
            settle(&seen, 1e6 * f64::from(round));
            let state = state.lock().unwrap().clone();
            same(
                &app,
                &seen,
                &format!("round {round}, after {did:?}, {state:?}"),
            );
            did.clear();
        }
    }
}

page_of!(ScalePage, SCALE, true);

/// A bar, the label and the line of the grid at its value, the reference line,
/// the newest value and the bar's own label are at one height in every frame
/// of a change of the scale.
#[test]
fn what_stands_at_a_value_is_there_in_every_frame() {
    let of = |v: f64| [v, 0.0, 0.0];
    *SCALE.lock().unwrap() = State {
        rows: vec![
            (0, of(200.0)),
            (1, of(390.0)),
            (2, of(330.0)),
            (3, of(200.0)),
        ],
        mark: Mark::Labeled,
        ..first()
    };
    let (mut app, seen) = opened::<ScalePage>(600.0);
    let check = |app: &mut Headless, frames: usize| {
        let mut heights = Vec::new();
        for i in 0..frames {
            let all = moment(app, &seen, "Moves");
            let bars = bars_in(&all);
            let bars: Vec<_> = bars.iter().filter(|b| b.0[2] - b.0[0] > 60.0).collect();
            let top = bars.first().expect("a bar").0[1];
            let last = bars.last().expect("a bar").0[1];
            let near = |y: f32, what: &str| {
                assert!(
                    (y - top).abs() < 0.6,
                    "frame {i}: {what} at {y}, the bar at {top}"
                );
            };
            near(last, "the other bar of the same value");
            let twos = |from: f32, to: f32| {
                let all = all.iter().filter(|s| s.text.as_deref() == Some("200"));
                let middle = all.map(|s| [s.at[0], s.at[1] + s.size[1] / 2.0]);
                middle
                    .filter(|p| (from..to).contains(&p[0]))
                    .map(|p| p[1])
                    .collect::<Vec<_>>()
            };
            near(twos(-10.0, 30.0)[0], "the axis's label");
            let goal = text_at(&all, "Goal 200").expect("the line's tag").0[1];
            near(goal, "the reference line's tag");
            let tag = twos(480.0, 600.0);
            assert!((tag[0] - top).abs() < 40.0, "{tag:?}");
            let own = twos(30.0, 480.0);
            assert_eq!(own.len(), 2, "{own:?}");
            assert!(
                (own[0] - top + 12.0).abs() < 4.0,
                "its label at {own:?}, the bar at {top}"
            );
            // The lines of the grid are on whole points.
            let line = |s: &Shown| {
                let d = s.drawing.as_ref()?;
                let mut dy = s.at[1];
                let mut ys = Vec::new();
                for op in &d.ops {
                    match op {
                        CanvasOp::Translate(_, Num::Const(y)) => dy += y,
                        CanvasOp::Path(PathOp::MoveTo(Num::Const(x), Num::Const(y)))
                            if *x == 0.0 =>
                        {
                            ys.push(y + dy);
                        }
                        _ => {}
                    }
                }
                ys.iter().map(|y| (y - top).abs()).min_by(f32::total_cmp)
            };
            let off = all.iter().filter_map(line).min_by(f32::total_cmp);
            assert!(
                off.is_some_and(|off| off <= 1.01),
                "frame {i}: the grid is {off:?} off {top}"
            );
            heights.push(top);
        }
        heights
    };
    let at = check(&mut app, 1)[0];
    turn(&mut app, &SCALE, |s| s.most = Some(1_000.0));
    let heights = check(&mut app, 12);
    println!("{at} {heights:?}");
    assert!(heights.windows(2).all(|h| h[1] > h[0]), "{heights:?}");
    // Back in the middle of it: it slows down first, from where it was.
    turn(&mut app, &SCALE, |s| s.most = None);
    let back = check(&mut app, 90);
    println!("{back:?}");
    let last = heights[11] - heights[10];
    let on = back[0] - heights[11];
    assert!((on - last).abs() < last.abs() * 0.7, "{last} then {on}");
    assert!((back[89] - at).abs() < 0.1, "{at} {back:?}");
}

/// Between which values the scale goes, and whether the rows go down.
static AXES: Mutex<([f64; 2], bool)> = Mutex::new(([0.0, 400.0], false));

/// Labels of the values on both sides of the plot, and the grid's lines.
#[component]
fn AxesPage() -> impl IntoElement {
    let now = signal(*AXES.lock().unwrap());
    let sides = move |first: bool| match (now.get().1, first) {
        (false, true) => Placement::Left,
        (false, false) => Placement::Right,
        (true, true) => Placement::Top,
        (true, false) => Placement::Bottom,
    };
    let rows = Rows::from_columns(3, [("a".into(), vec![120.0, -40.0, 180.0])]);
    let c = chart()
        .data(rows)
        .x(RowText::from_fn(|i| format!("R{i}").into()))
        .series(vec![ChartSeries::new("a", "a")])
        .layout(move || match now.get().1 {
            true => Axis::Vertical,
            false => Axis::Horizontal,
        })
        .y_scale(move || {
            Some(ChartScale::Linear {
                domain: Some(now.get().0),
                reverse: false,
            })
        })
        .accessibility_label("Moves")
        .child(chart_grid())
        .child(chart_axis().placement(move || sides(true)))
        .child(chart_axis().placement(move || sides(false)))
        .child(chart_bar());
    view()
        .w(px(600.0))
        .child(view().test_id("Moves").child(c))
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || now.set(*AXES.lock().unwrap())),
        )
}

/// Where the lines of the grid are along the values, and how much of each
/// shows.
fn grid_in(all: &[Shown], down: bool) -> Vec<(f32, f32)> {
    let mut out = Vec::new();
    for s in all {
        let Some(d) = &s.drawing else { continue };
        let ([mut dx, mut dy], mut alpha) = (s.at, 1.0);
        let mut from = None;
        let mut lines = Vec::new();
        for op in &d.ops {
            match op {
                CanvasOp::Translate(Num::Const(x), Num::Const(y)) => (dx, dy) = (dx + x, dy + y),
                CanvasOp::GlobalAlpha(Num::Const(a)) => alpha = *a,
                CanvasOp::Path(PathOp::MoveTo(Num::Const(x), Num::Const(y))) => {
                    from = Some([x + dx, y + dy]);
                }
                CanvasOp::Path(PathOp::LineTo(Num::Const(x), Num::Const(y))) => {
                    let (Some([a, b]), [x, y]) = (from.take(), [x + dx, y + dy]) else {
                        continue;
                    };
                    let (same, long) = match down {
                        true => (a == x, (b - y).abs()),
                        false => (b == y, (a - x).abs()),
                    };
                    if same && long > 100.0 {
                        lines.push(if down { a } else { b });
                    }
                }
                CanvasOp::Stroke(_) => {
                    out.extend(lines.drain(..).map(|at| (at, alpha * s.alpha)));
                }
                _ => {}
            }
        }
    }
    out
}

/// The values of a scale that goes and of one that comes leave and come at the
/// scale's own pace: each label, on either side, and each line of the grid is
/// where the scale has its value by then, whatever it is by the end, and goes
/// one way only.
#[test]
fn a_scales_values_go_out_as_far_apart_as_they_are() {
    let (mut app, seen) = opened::<AxesPage>(700.0);
    let value = |s: &Shown| -> Option<f64> {
        let text = s.text.as_ref()?.replace('\u{2212}', "-");
        text.replace(',', "").parse().ok()
    };
    for down in [false, true] {
        *AXES.lock().unwrap() = ([0.0, 400.0], down);
        app.press("label:Next").unwrap();
        wait(&mut app, 3_000);
        let changes = [
            [0.0, 200.0],
            [0.0, 400.0],
            [-400.0, 400.0],
            [-100.0, 400.0],
            [0.0, 4_000.0],
            [0.0, 400.0],
        ];
        for to in changes {
            let from = std::mem::replace(&mut AXES.lock().unwrap().0, to);
            // The labels of a value, one on each side; the middle of each, and
            // how much of it shows.
            let labels = |all: &[Shown], v: f64| -> Vec<(f32, f32)> {
                let of = all.iter().filter(|s| value(s) == Some(v) && s.alpha > 0.0);
                let along = usize::from(!down);
                of.map(|s| (s.at[along] + s.size[along] / 2.0, s.alpha))
                    .collect()
            };
            let all = shown(&app, &seen, "Moves");
            let mut ticks: Vec<f64> = all.iter().filter_map(value).collect();
            ticks.sort_by(f64::total_cmp);
            ticks.dedup();
            assert!(ticks.len() > 2, "{ticks:?}");
            let rest: Vec<f32> = ticks.iter().map(|v| labels(&all, *v)[0].0).collect();
            app.press("label:Next").unwrap();
            let mut before = rest;
            let mut ways = vec![None; ticks.len()];
            for i in 0..45 {
                let all = moment(&mut app, &seen, "Moves");
                // The ends of the last row's bar say where all values are.
                let bars = bars_in(&all).into_iter().map(|b| b.0);
                let across = usize::from(down);
                let bar = bars.max_by(|a, b| a[across].total_cmp(&b[across]));
                let [l, t, r, b] = bar.expect("a bar");
                let (zero, end) = if down { (l, r) } else { (b, t) };
                let each = f64::from(end - zero) / 180.0;
                let place = |v: f64| zero + (v * each) as f32;
                let what = format!("{from:?} to {to:?}, down {down}, frame {i}");
                for (n, v) in ticks.iter().enumerate() {
                    let is = labels(&all, *v);
                    for (at, _) in &is {
                        // At the ends of a row of labels they stay within it.
                        let near = match down && !(20.0..580.0).contains(&place(*v)) {
                            true => 16.0,
                            false => 0.6,
                        };
                        let off = (at - place(*v)).abs();
                        assert!(off < near, "{what}: {v} at {at}, not {}", place(*v));
                    }
                    if let Some((at, _)) = is.first() {
                        let step = *at - before[n];
                        if step.abs() > 0.5 {
                            let way = *ways[n].get_or_insert(step.signum());
                            assert!(way == step.signum(), "{what}: {v} turns around at {at}");
                        }
                        before[n] = *at;
                    }
                }
                // Every line has a label on each side.
                let values: Vec<f64> = all.iter().filter_map(value).collect();
                for (at, alpha) in grid_in(&all, down) {
                    let off = |v: f64| (at - place(v)).abs();
                    let nearest = values.iter().map(|v| off(*v)).min_by(f32::total_cmp);
                    let nearest = nearest.expect("a label");
                    assert!(
                        alpha < 0.05 || nearest < 1.1,
                        "{what}: a line at {at}, {nearest} from any value"
                    );
                }
            }
        }
    }
}

page_of!(OrderPage, ORDER, true);

/// The rows change places: each name stays under its bar, and none of them
/// jumps.
#[test]
fn a_name_stays_under_its_bar() {
    *ORDER.lock().unwrap() = State {
        rows: rows(5),
        ..first()
    };
    let (mut app, seen) = opened::<OrderPage>(600.0);
    // Each row by its height, which a change of places leaves as it is.
    let places = |all: &[Shown]| -> Vec<(f32, f32, f32)> {
        let heights: Vec<(f32, u32)> = {
            let mut own: Vec<_> = rows(5).iter().map(|r| (r.1[0] as f32, r.0)).collect();
            own.sort_by(|a, b| a.0.total_cmp(&b.0));
            own
        };
        let mut bars: Vec<_> = bars_in(all).into_iter().filter(|b| b.1 > 0.0).collect();
        assert_eq!(bars.len(), 5);
        bars.sort_by(|a, b| (a.0[3] - a.0[1]).total_cmp(&(b.0[3] - b.0[1])));
        let of = |(bar, (_, id)): (&([f32; 4], f32), &(f32, u32))| {
            let name = text_at(all, &format!("R{id}")).expect("a name");
            (f32::midpoint(bar.0[0], bar.0[2]), name.0[0], name.1)
        };
        bars.iter().zip(&heights).map(of).collect()
    };
    let mut last = places(&shown(&app, &seen, "Moves"));
    let mut most = 0.0_f32;
    for turns in 0..3 {
        turn(&mut app, &ORDER, |s| match turns {
            0 => s.rows.sort_by(|a, b| b.1[0].total_cmp(&a.1[0])),
            1 => s.rows.reverse(),
            _ => s.rows.sort_by_key(|r| r.0),
        });
        for i in 0..if turns == 2 { 120 } else { 14 } {
            let now = places(&moment(&mut app, &seen, "Moves"));
            for ((bar, name, _), (was, _, _)) in now.iter().zip(&last) {
                assert!(
                    (bar - name).abs() < 0.6,
                    "{turns}, frame {i}: {name} under {bar}"
                );
                most = most.max((bar - was).abs());
            }
            last = now;
        }
    }
    println!("at most {most} points in a frame");
    assert!((5.0..45.0).contains(&most), "{most}");
    assert!(last.iter().all(|(_, _, alpha)| *alpha == 1.0), "{last:?}");
}

page_of!(QuietPage, QUIET);

/// The frames of the app in the next second.
pub(super) fn busy(app: &mut Headless, seen: &Arc<Mutex<Seen>>) -> usize {
    let before = seen.lock().unwrap().batches.len();
    wait(app, 1_000);
    seen.lock().unwrap().batches.len() - before
}

#[test]
fn at_rest_nothing_runs() {
    *QUIET.lock().unwrap() = State {
        rows: rows(12),
        series: 2,
        ..first()
    };
    let (mut app, seen) = opened::<QuietPage>(1200.0);
    assert_eq!(busy(&mut app, &seen), 0, "before any change");
    turn(&mut app, &QUIET, |s| s.rows.reverse());
    let ran = busy(&mut app, &seen);
    assert!(ran > 20, "it moves: {ran}");
    wait(&mut app, 2_000);
    assert_eq!(busy(&mut app, &seen), 0, "after it");
    // No display frame either that the app asked for.
    app.resume_clock().unwrap();
    let moved = app.next_frame(Duration::from_secs(1)).unwrap();
    assert_eq!(moved, Duration::from_secs(1));
}

static AWAY: Mutex<State> = Mutex::new(first());

/// A chart far down a scroll view, and one that is not shown.
#[component]
fn AwayPage() -> impl IntoElement {
    let now = signal(AWAY.lock().unwrap().clone());
    let hidden = signal(false);
    let press = |label: &'static str, on: Rc<dyn Fn()>| {
        view().label(label).size(px(10.0)).on_press(move || on())
    };
    view()
        .w(px(600.0))
        .child(press(
            "Next",
            Rc::new(move || now.set(AWAY.lock().unwrap().clone())),
        ))
        .child(press("Hide", Rc::new(move || hidden.set(!hidden.get()))))
        .child(
            view()
                .style_with(move |s| if hidden.get() { s.hidden() } else { s })
                .child(chart_of("Moves", now, true)),
        )
        .child(
            scroll()
                .label("Scroll")
                .h(px(200.0))
                .child(view().h(px(900.0)).flex_none())
                .child(chart_of("Still", now, true)),
        )
}

/// A chart nobody sees asks for no frames, and is where it belongs once it is
/// seen.
#[test]
fn a_chart_out_of_sight_does_not_move() {
    *AWAY.lock().unwrap() = State {
        rows: rows(8),
        ..first()
    };
    let (mut app, seen) = opened::<AwayPage>(700.0);
    app.press("label:Hide").unwrap();
    wait(&mut app, 100);
    turn(&mut app, &AWAY, |s| s.rows.reverse());
    let ran = busy(&mut app, &seen);
    println!("{ran} batches");
    assert!(ran <= 2, "{ran} batches");
    app.press("label:Hide").unwrap();
    wait(&mut app, 100);
    assert_eq!(busy(&mut app, &seen), 0);
    turn(&mut app, &AWAY, |s| s.rows.sort_by_key(|r| r.0));
    assert!(busy(&mut app, &seen) > 20, "in sight again, it moves");
    wait(&mut app, 2_000);
    app.set_environment("background", |e| {
        e.lifecycle = nsh_core::platform::Lifecycle::Background
    })
    .unwrap();
    turn(&mut app, &AWAY, |s| s.rows.reverse());
    let ran = busy(&mut app, &seen);
    assert!(ran <= 2, "in the background: {ran} batches");
}

page_of!(FirstPage, FIRST);

/// A chart is there with its first rows, also where they come after it.
#[test]
fn the_first_rows_are_there_at_once_and_later_ones_grow() {
    *FIRST.lock().unwrap() = first();
    let (mut app, seen) = opened::<FirstPage>(1200.0);
    turn(&mut app, &FIRST, |s| s.rows = rows(6));
    wait(&mut app, 34);
    same(&app, &seen, "the first rows");
    assert_eq!(busy(&mut app, &seen), 0);
    turn(&mut app, &FIRST, |s| s.rows = rows(7));
    // After the rows before it.
    wait(&mut app, 170);
    let bars = bars_in(&shown(&app, &seen, "Moves"));
    let [_, top, _, bottom] = bars.last().unwrap().0;
    assert!(bars.len() == 7 && bottom - top < 40.0, "{bars:?}");
}

page_of!(TurnPage, TURN);

/// Bars that become a line, and a line that becomes bars, keep their values:
/// with the same scale the end label does not move, and the line runs along the
/// bars' ends.
#[test]
fn a_value_stays_where_it_is_while_bars_and_lines_turn_into_each_other() {
    *TURN.lock().unwrap() = State {
        rows: vec![
            (0, [120.0, 0.0, 0.0]),
            (1, [260.0, 0.0, 0.0]),
            (2, [310.0, 0.0, 0.0]),
            (3, [280.0, 0.0, 0.0]),
        ],
        most: Some(400.0),
        ..first()
    };
    let (mut app, seen) = opened::<TurnPage>(1200.0);
    let label = |all: &[Shown]| text_at(all, "280").expect("the end label").0[1];
    let there = label(&shown(&app, &seen, "Moves"));
    for to in [Mark::Line, Mark::Bar, Mark::Area, Mark::Bar] {
        TURN.lock().unwrap().mark = to;
        app.press("label:Next").unwrap();
        for i in 0..60 {
            let is = label(&moment(&mut app, &seen, "Moves"));
            assert!(
                (is - there).abs() < 0.6,
                "to {to:?}, frame {i}: {is} and {there}"
            );
        }
    }
}

static LEAVES: Mutex<State> = Mutex::new(first());

/// A chart the app takes away.
#[component]
fn LeavesPage() -> impl IntoElement {
    let now = signal(LEAVES.lock().unwrap().clone());
    let there = signal(true);
    let press = |label: &'static str, on: Rc<dyn Fn()>| {
        view().label(label).size(px(10.0)).on_press(move || on())
    };
    view()
        .w(px(600.0))
        .child(press(
            "Next",
            Rc::new(move || now.set(LEAVES.lock().unwrap().clone())),
        ))
        .child(press("Leave", Rc::new(move || there.set(!there.get()))))
        .child(press(
            "Both",
            Rc::new(move || {
                now.set(LEAVES.lock().unwrap().clone());
                there.set(false);
            }),
        ))
        .child(when(
            move || there.get(),
            move || chart_of("Moves", now, true),
        ))
}

/// A chart that is taken away on its way, or in the turn of the change, takes
/// its frames with it; the next one is there at once.
#[test]
fn a_chart_that_goes_on_its_way_leaves_nothing_running() {
    *LEAVES.lock().unwrap() = State {
        rows: rows(8),
        ..first()
    };
    let (mut app, seen) = opened::<LeavesPage>(700.0);
    for ms in [0, 16, 120] {
        turn(&mut app, &LEAVES, |s| s.rows.reverse());
        wait(&mut app, ms);
        app.press("label:Leave").unwrap();
        wait(&mut app, 34);
        assert!(shown(&app, &seen, "Moves").is_empty());
        assert_eq!(busy(&mut app, &seen), 0, "gone after {ms} ms");
        app.press("label:Leave").unwrap();
        wait(&mut app, 34);
        assert!(!bars_in(&shown(&app, &seen, "Moves")).is_empty());
        assert_eq!(busy(&mut app, &seen), 0, "back after {ms} ms");
    }
    LEAVES.lock().unwrap().rows.reverse();
    app.press("label:Both").unwrap();
    wait(&mut app, 34);
    assert_eq!(busy(&mut app, &seen), 0);
}

page_of!(CalmPage, CALM);

/// With reduced motion each change is there at once, whatever `animated` says.
#[test]
fn with_reduced_motion_each_change_is_there_at_once() {
    *CALM.lock().unwrap() = State {
        rows: rows(8),
        ..first()
    };
    let (mut app, seen) = opened::<CalmPage>(1200.0);
    app.set_environment("reduced motion", |e| e.reduce_motion = true)
        .unwrap();
    let turns: [Turn; 5] = [
        |s| s.rows.reverse(),
        |s| s.mark = Mark::Line,
        |s| s.series = 2,
        |s| s.most = Some(900.0),
        |s| s.mark = Mark::Piled,
    ];
    for to in turns {
        turn(&mut app, &CALM, to);
        wait(&mut app, 34);
        same(&app, &seen, "at once");
        assert_eq!(busy(&mut app, &seen), 0);
    }
}

page_of!(PilesPage, PILES, true);

/// The tag of a series in a stack is at the end of its mark, on top of what
/// lies under it: at rest, and in every frame of a change.
#[test]
fn a_tag_in_a_stack_goes_with_the_end_of_its_mark() {
    let of = |id: u32, v: [f64; 3]| (id, v);
    let year = vec![
        of(0, [210.0, 180.0, 260.0]),
        of(1, [320.0, 240.0, 190.0]),
        of(2, [311.0, 257.0, 342.0]),
    ];
    *PILES.lock().unwrap() = State {
        rows: year.clone(),
        series: 3,
        mark: Mark::Piled,
        ..first()
    };
    let (mut app, seen) = opened::<PilesPage>(600.0);
    // The heights at which the marks of the last row end, from the base up.
    let ends = |all: &[Shown], mark: Mark| -> Vec<f32> {
        let mut out: Vec<f32> = if mark == Mark::Piled {
            let bars = bars_in(all).into_iter().map(|b| b.0);
            let bars: Vec<_> = bars.filter(|b| b[2] - b[0] > 40.0).collect();
            let last = bars.iter().map(|b| b[0]).fold(0.0, f32::max);
            let row = bars.iter().filter(|b| (b[0] - last).abs() < 1.0);
            row.map(|b| b[1]).collect()
        } else {
            let mut lines = lines_in(all);
            // The goal's line has two points.
            lines.retain(|l| l.len() > 2);
            let last = lines.iter().flatten().map(|p| p.0).fold(0.0, f32::max);
            let there = lines.iter().flatten().filter(|p| last - p.0 < 0.01);
            there.map(|p| p.1).collect()
        };
        out.sort_by(|a, b| b.total_cmp(a));
        if mark != Mark::Piled {
            // Each is a line's and an area's; an area goes down to its base.
            out.dedup_by(|a, b| (*a - *b).abs() < 0.05);
            out.remove(0);
        }
        out
    };
    let mut before: Option<Vec<f32>> = None;
    // `with`: from which frame on the tags are at the marks.
    let mut check = |app: &mut Headless, mark: Mark, (frames, with): (usize, usize), what: &str| {
        let last = PILES.lock().unwrap().rows.last().unwrap().1;
        if what == "at rest" {
            before = None;
        }
        for i in 0..frames {
            let all = moment(app, &seen, "Moves");
            let tags: Vec<f32> = (last.iter())
                .map(|v| {
                    let words = format!("{v}");
                    let is = |s: &&Shown| s.text.as_deref() == Some(&words) && s.at[0] > 480.0;
                    let tag = all.iter().find(is).expect("the tag");
                    tag.at[1] + tag.size[1] / 2.0
                })
                .collect();
            let ends = ends(&all, mark);
            assert!(i < with || ends.len() == 3, "{mark:?}, {what}: {ends:?}");
            for (tag, end) in tags.iter().zip(&ends).filter(|_| i >= with) {
                let off = (tag - end).abs();
                assert!(
                    off < 0.7,
                    "{mark:?}, {what}, frame {i}: {tags:?} at {ends:?}"
                );
            }
            if let Some(before) = before.replace(tags.clone()) {
                let step = before.iter().zip(&tags).map(|(a, b)| (a - b).abs());
                let step = step.fold(0.0, f32::max);
                assert!(step < 16.0, "{mark:?}, {what}, frame {i}: a jump of {step}");
            }
        }
    };
    for mark in [Mark::Piled, Mark::PiledArea] {
        turn(&mut app, &PILES, |s| {
            (s.mark, s.rows) = (mark, year.clone())
        });
        wait(&mut app, 3_000);
        check(&mut app, mark, (2, 0), "at rest");
        turn(&mut app, &PILES, |s| s.rows[2].1 = [205.0, 333.0, 187.0]);
        check(&mut app, mark, (60, 0), "other values");
        turn(&mut app, &PILES, |s| s.most = Some(1_500.0));
        check(&mut app, mark, (6, 0), "another scale");
        // Back in the middle of it.
        turn(&mut app, &PILES, |s| s.most = None);
        check(&mut app, mark, (60, 0), "the first scale again");
        // A line's end goes on to its new last point. A bar's tag goes over to
        // the next bar, which it cannot be at on its way.
        let with = if mark == Mark::Piled { 45 } else { 0 };
        turn(&mut app, &PILES, |s| {
            s.rows.push((3, [281.0, 163.0, 304.0]))
        });
        check(&mut app, mark, (60, with), "one more row");
        turn(&mut app, &PILES, |s| s.rows.truncate(3));
        check(&mut app, mark, (60, with), "one row less");
    }
}

page_of!(DotsPage, DOTS);

/// Where a chart's dots that are views stand along the rows, in the order they
/// are drawn, and the centers of those on a canvas.
fn dots_in(all: &[Shown]) -> (Vec<f32>, Vec<(f32, f32)>) {
    let views = all.iter().filter(|s| s.size == [8.0, 8.0]);
    let mut views: Vec<_> = views.map(|s| s.at[0]).collect();
    // The last one is the end label's.
    views.pop();
    let mut drawn = Vec::new();
    for s in all {
        let Some(d) = &s.drawing else { continue };
        let [mut dx, mut dy] = s.at;
        for op in &d.ops {
            match op {
                CanvasOp::Translate(Num::Const(x), Num::Const(y)) => (dx, dy) = (dx + x, dy + y),
                CanvasOp::Path(PathOp::Arc { x, y, .. }) => {
                    if let (Num::Const(x), Num::Const(y)) = (x, y) {
                        drawn.push((x + dx, y + dy));
                    }
                }
                _ => {}
            }
        }
    }
    (views, drawn)
}

/// Hundreds of dots are drawn while they move, on their line, and are views
/// where they rest; a few are views all the way.
#[test]
fn many_dots_are_drawn_while_they_move() {
    *DOTS.lock().unwrap() = State {
        rows: rows(300),
        mark: Mark::Dots,
        ..first()
    };
    let (mut app, seen) = opened::<DotsPage>(1200.0);
    let count = |app: &Headless| {
        let (views, drawn) = dots_in(&shown(app, &seen, "Moves"));
        let rises = views.windows(2).all(|two| two[0] < two[1]);
        assert!(rises, "each dot is over the one before: {views:?}");
        [views.len(), drawn.len()]
    };
    assert_eq!(count(&app), [300, 0]);
    turn(&mut app, &DOTS, |s| {
        s.rows.iter_mut().for_each(|r| r.1[0] = 420.0 - r.1[0])
    });
    for i in 0..20 {
        let all = moment(&mut app, &seen, "Moves");
        let (views, drawn) = dots_in(&all);
        // A ring and what is in it.
        assert_eq!([views.len(), drawn.len()], [0, 600], "frame {i}");
        let line = line_in(&all);
        for (x, y) in drawn {
            let on = height_at(&line, x);
            assert!(
                (on - y).abs() < 0.6,
                "frame {i}: {x}, {y} and the line at {on}"
            );
        }
    }
    wait(&mut app, 3_000);
    assert_eq!(count(&app), [300, 0]);
    same(&app, &seen, "at rest again");
    turn(&mut app, &DOTS, |s| s.rows.truncate(12));
    wait(&mut app, 3_000);
    assert_eq!(count(&app), [12, 0]);
    turn(&mut app, &DOTS, |s| s.rows.reverse());
    wait(&mut app, 100);
    assert_eq!(count(&app), [12, 0], "so few are views");
}

page_of!(HoverPage, HOVER, true);

/// The points the longest line is drawn through, from the box's corner.
fn line_in(all: &[Shown]) -> Vec<(f32, f32)> {
    let lines = lines_in(all).into_iter();
    lines.max_by_key(Vec::len).unwrap_or_default()
}

/// The points each line and each area's edge is drawn through.
pub(super) fn lines_in(all: &[Shown]) -> Vec<Vec<(f32, f32)>> {
    let line = |s: &Shown| {
        let num = |n: &Num| match *n {
            Num::Const(c) => c,
            Num::Slot(_) => f32::NAN,
        };
        let [mut dx, mut dy] = s.at;
        let mut out: Vec<(f32, f32)> = Vec::new();
        let ops = &s.drawing.as_ref()?.ops;
        let starts = |op: &&CanvasOp| matches!(op, CanvasOp::Path(PathOp::MoveTo(..)));
        // A grid is many lines.
        if ops.iter().filter(starts).count() != 1 {
            return None;
        }
        for op in ops {
            match op {
                CanvasOp::Translate(x, y) => (dx, dy) = (dx + num(x), dy + num(y)),
                CanvasOp::Path(PathOp::MoveTo(x, y) | PathOp::LineTo(x, y)) => {
                    out.push((num(x) + dx, num(y) + dy));
                }
                CanvasOp::Path(PathOp::CubicTo(all)) => {
                    let all = all.each_ref().map(num);
                    let from = *out.last()?;
                    let on = |t: f32, a: f32, [b, c, d]: [f32; 3]| {
                        let u = 1.0 - t;
                        u * u * u * a + 3.0 * u * t * (u * b + t * c) + t * t * t * d
                    };
                    for t in 1..=32 {
                        let t = t as f32 / 32.0;
                        let x = on(t, from.0, [all[0] + dx, all[2] + dx, all[4] + dx]);
                        let y = on(t, from.1, [all[1] + dy, all[3] + dy, all[5] + dy]);
                        out.push((x, y));
                    }
                }
                _ => {}
            }
        }
        Some(out)
    };
    all.iter().filter_map(line).collect()
}

/// How high `line` is at `x`.
fn height_at(line: &[(f32, f32)], x: f32) -> f32 {
    let i = line.partition_point(|p| p.0 <= x).clamp(1, line.len() - 1);
    let (a, b) = (line[i - 1], line[i]);
    a.1 + (b.1 - a.1) * (x - a.0) / (b.0 - a.0)
}

/// The pointer rests on the chart while it changes: the line of the hover stays
/// upright at its row, its dot on the line, in every frame.
#[test]
fn the_hovers_parts_go_with_the_marks() {
    *HOVER.lock().unwrap() = State {
        rows: rows(8),
        mark: Mark::Line,
        ..first()
    };
    let (mut app, seen) = opened::<HoverPage>(600.0);
    aim(&mut app, [250, 60]);
    for _ in 0..30 {
        frame(&mut app, &seen);
    }
    let corner = bounds(&app, "label:Moves").origin;
    let mut last: Option<[f32; 2]> = None;
    let mut most = 0.0_f32;
    let turns: [(&str, Turn); 6] = [
        ("values", |s| {
            s.rows.iter_mut().for_each(|r| r.1[0] = 500.0 - r.1[0])
        }),
        ("a row more", |s| s.rows.push((20, [330.0, 0.0, 0.0]))),
        ("the scale", |s| s.most = Some(900.0)),
        ("two rows less", |s| s.rows.truncate(7)),
        ("another curve", |s| s.curve = ChartCurve::Linear),
        ("order", |s| s.rows.reverse()),
    ];
    for (n, (what, to)) in turns.into_iter().enumerate() {
        turn(&mut app, &HOVER, to);
        for i in 0..if n % 2 == 0 { 9 } else { 80 } {
            let all = moment(&mut app, &seen, "Moves");
            let at = at_row(&app, &seen, "Moves").expect("the hover shows");
            let [x, y] = at.dots[0].center();
            let line = line_in(&all);
            // The plot's corner in the box.
            let on = height_at(&line, x + corner.x.0) - corner.y.0;
            assert!(
                (y - on).abs() < 1.2,
                "{what}, frame {i}: the dot at {y}, the line at {on}"
            );
            let cross = at.cross.center()[0];
            assert!(
                (cross - x).abs() < 0.6,
                "{what}, frame {i}: {cross} and {x}"
            );
            if let Some([a, b]) = last {
                most = most.max((x - a).abs()).max((y - b).abs());
            }
            last = Some([x, y]);
        }
    }
    println!("at most {most} points in a frame");
    assert!(most < 25.0, "{most}");
}

page_of!(RidePage, RIDE, true);

/// The pointer comes to a row in the middle of changes, and more come while it
/// is there: the line at the row is where the row's name is in every frame.
#[test]
fn the_line_at_the_row_goes_with_its_name() {
    let mut dice = Dice(20);
    let values: Turn = |s| s.rows.iter_mut().for_each(|r| r.1[0] = 500.0 - r.1[0]);
    let looks: [Turn; 6] = [
        values,
        |s| s.mark = Mark::Line,
        |s| s.mark = Mark::Piled,
        |s| s.mark = Mark::Area,
        |s| s.mark = Mark::Bar,
        |s| s.most = s.most.is_none().then_some(900.0),
    ];
    // Another row at the same index: the line goes there, on its own.
    let others: [Turn; 3] = [
        |s| s.rows.retain(|r| r.0 != 2),
        |s| {
            s.rows
                .insert(3, (20 + s.rows.len() as u32, [330.0, 90.0, 40.0]))
        },
        |s| s.rows.reverse(),
    ];
    *RIDE.lock().unwrap() = State {
        rows: rows(8),
        mark: Mark::Piled,
        ..first()
    };
    // Bars become a line, whose points a spring takes past no width at all just
    // as the rows close a gap.
    let known = [(3, 1, 8), (3, 0, 10), (0, 0, 4)];
    let (mut app, seen) = opened::<RidePage>(600.0);
    let plot = bounds(&app, "label:Moves");
    let (left, bottom) = (plot.origin.x.0, plot.origin.y.0 + plot.size.height.0);
    for round in 0..40 {
        // Off the chart until its parts are gone: from a row they glide.
        app.hover("label:Next").unwrap();
        for _ in 0..12 {
            frame(&mut app, &seen);
        }
        turn(&mut app, &RIDE, |s| s.rows = rows(8));
        let mut log = Vec::new();
        for known in known {
            let (other, look, n) = match round {
                0 => known,
                _ => (
                    dice.roll(4) as usize,
                    dice.roll(6) as usize,
                    1 + dice.roll(14),
                ),
            };
            turn(&mut app, &RIDE, |s| match others.get(other) {
                Some(to) => to(s),
                None => looks[look](s),
            });
            log.push((other, look, n));
            for _ in 0..n {
                frame(&mut app, &seen);
            }
        }
        aim(&mut app, [250, 60]);
        let mut ways: HashMap<u32, Vec<f32>> = HashMap::new();
        for _ in 0..40 {
            // The names under the plot, without the tooltip's title. On a line
            // a row that changes its place has two for a while: the one that
            // goes and the one that comes.
            let all = moment(&mut app, &seen, "Moves");
            let at = at_row(&app, &seen, "Moves").expect("the hover shows");
            let x = at.cross.center()[0];
            for (id, _) in &RIDE.lock().unwrap().rows {
                let name = format!("R{id}");
                let own = all
                    .iter()
                    .filter(|s| s.at[1] >= bottom && s.text.as_deref() == Some(&*name));
                let off = own.map(|s| (s.at[0] + s.size[0] / 2.0 - left - x).abs());
                ways.entry(*id)
                    .or_default()
                    .push(off.fold(f32::MAX, f32::min));
            }
        }
        // The row is the one whose name it is at in the end.
        let end = |way: &[f32]| *way.last().expect("frames");
        let (id, way) = ways
            .iter()
            .min_by(|a, b| end(a.1).total_cmp(&end(b.1)))
            .expect("rows");
        let far = way.iter().copied().fold(0.0_f32, f32::max);
        assert!(
            far < 0.6,
            "round {round}, {log:?}: {far} from R{id}, {way:?}"
        );
    }
}

page_of!(GlidePage, GLIDE, true);

static STILL_GLIDE: Mutex<State> = Mutex::new(first());

/// One chart, which does not move.
#[component]
fn StillGlidePage() -> impl IntoElement {
    let now = signal(STILL_GLIDE.lock().unwrap().clone());
    view()
        .w(px(600.0))
        .child(chart_of("Still", now, false))
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || now.set(STILL_GLIDE.lock().unwrap().clone())),
        )
}

/// Rows change, and before a frame shows it the pointer is on another row: the
/// parts glide to that row, and not to as far from it as the marks were then.
fn glides_to_its_row<C: Component<Props = ()>>(label: &str, state: Shared) {
    *state.lock().unwrap() = State {
        rows: rows(8),
        mark: Mark::Line,
        ..first()
    };
    let (mut app, seen) = opened::<C>(600.0);
    for gone in [2, 4, 1] {
        aim(&mut app, [420, 60]);
        for _ in 0..30 {
            frame(&mut app, &seen);
        }
        turn(&mut app, state, |s| drop(s.rows.drain(gone..=gone)));
        aim(&mut app, [250, 60]);
        for _ in 0..90 {
            frame(&mut app, &seen);
        }
        let all = shown(&app, &seen, label);
        let left = bounds(&app, &format!("label:{label}")).origin.x.0;
        let at = at_row(&app, &seen, label).expect("the hover shows");
        let x = at.cross.center()[0];
        let near = |r: &(u32, [f64; 3])| {
            let ([name, _], _) = text_at(&all, &format!("R{}", r.0))?;
            Some((name - left - x).abs())
        };
        let rows = state.lock().unwrap().rows.clone();
        let off = rows.iter().filter_map(near).fold(f32::MAX, f32::min);
        assert!(off < 0.6, "without row {gone}: {off} from the nearest name");
        for dot in &at.dots {
            assert!(
                (dot.center()[0] - x).abs() < 0.6,
                "{dot:?}, the line at {x}"
            );
        }
    }
}

#[test]
fn a_glide_ends_at_its_row() {
    glides_to_its_row::<GlidePage>("Moves", &GLIDE);
    glides_to_its_row::<StillGlidePage>("Still", &STILL_GLIDE);
}

static LOOKS: Mutex<State> = Mutex::new(first());

/// Each mark in each variant, and each part with a class of the app's.
#[component]
fn LooksPage() -> impl IntoElement {
    let now = signal(LOOKS.lock().unwrap().clone());
    let one = |name: &'static str, mark: AnyElement| {
        let data = move || {
            now.with(|s| {
                let column = |i: usize| s.rows.iter().map(|r| r.1[i]).collect::<Vec<_>>();
                Rows::from_columns(s.rows.len(), [("a".into(), column(0))])
            })
        };
        let ids = move || now.with(|s| s.rows.iter().map(|r| r.0).collect::<Vec<_>>());
        let names = move || {
            let ids = ids();
            RowText::from_fn(move |i| {
                ids.get(i)
                    .map(|id| format!("R{id}"))
                    .unwrap_or_default()
                    .into()
            })
        };
        let c = chart()
            .data(data)
            .x(names)
            .series(vec![ChartSeries::new("a", "a")])
            .y_scale(move || {
                now.with(|s| s.most).map(|most| ChartScale::Linear {
                    domain: Some([0.0, most]),
                    reverse: false,
                })
            })
            .child(chart_grid().line_class("stroke-red-500 stroke-2"))
            .child(
                chart_axis()
                    .placement(Placement::Left)
                    .label_class("text-green-500"),
            )
            .child(chart_axis().label_class("text-blue-500"))
            .child(mark)
            .child(
                chart_reference_line()
                    .value(Some(150.0))
                    .line_class("stroke-pink-500"),
            );
        view().test_id(name).child(c)
    };
    view()
        .w(px(500.0))
        .child(one(
            "whole",
            any(chart_bar()
                .label(true)
                .bar_class("fill-orange-500")
                .label_class("text-purple-500")),
        ))
        .child(one(
            "cut",
            any(chart_bar().variant(ChartBarVariant::Segmented)),
        ))
        .child(one(
            "line",
            any(chart_line().line_class("stroke-orange-500 stroke-3")),
        ))
        .child(one(
            "dashed",
            any(chart_line().variant(ChartLineVariant::Dashed)),
        ))
        .child(one(
            "faded",
            any(chart_area().line_class("stroke-orange-500")),
        ))
        .child(one(
            "solid",
            any(chart_area().variant(ChartAreaVariant::Solid)),
        ))
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || now.set(LOOKS.lock().unwrap().clone())),
        )
}

/// How the drawings and the texts of a box look, wherever they are.
fn looks(app: &Headless, seen: &Arc<Mutex<Seen>>, id: &str) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for s in shown(app, seen, id) {
        for op in s.drawing.iter().flat_map(|d| &d.ops) {
            // Where a gradient begins goes with what it fills.
            if let CanvasOp::FillStyle(Paint::Gradient(g)) = op {
                out.push(format!("{:?}", g.stops));
                continue;
            }
            let is = matches!(
                op,
                CanvasOp::FillStyle(_)
                    | CanvasOp::StrokeStyle(_)
                    | CanvasOp::LineWidth(_)
                    | CanvasOp::LineDash(..)
            );
            if is {
                out.push(format!("{op:?}"));
            }
        }
    }
    for n in app.screen().layout_nodes() {
        let Some(text) = &n.text else { continue };
        let color = text.text.spans.first().map(|s| s.style.color);
        out.push(format!("text {color:?}"));
    }
    out.sort();
    out.dedup();
    out
}

#[test]
fn classes_and_variants_hold_on_the_way() {
    *LOOKS.lock().unwrap() = State {
        rows: rows(6),
        ..first()
    };
    let (mut app, seen) = opened::<LooksPage>(2400.0);
    let all = ["whole", "cut", "line", "dashed", "faded", "solid"];
    let rest = all.map(|id| looks(&app, &seen, id));
    assert!(
        format!("{:?}", rest[3]).contains("LineDash"),
        "{:?}",
        rest[3]
    );
    let turns: [Turn; 3] = [
        |s| s.rows.iter_mut().for_each(|r| r.1[0] = 500.0 - r.1[0]),
        |s| s.rows.reverse(),
        |s| s.most = Some(800.0),
    ];
    for to in turns {
        turn(&mut app, &LOOKS, to);
        for _ in 0..6 {
            frame(&mut app, &seen);
            for (id, rest) in all.iter().zip(&rest) {
                assert_eq!(&looks(&app, &seen, id), rest, "{id}");
            }
        }
        wait(&mut app, 2_000);
    }
}

static KEYS: Mutex<State> = Mutex::new(first());

/// A press on a button would take the focus, and the row with it.
#[component]
fn KeysPage() -> impl IntoElement {
    let now = signal(KEYS.lock().unwrap().clone());
    drop(set_timeout(Duration::from_secs(1), move || {
        now.set(KEYS.lock().unwrap().clone())
    }));
    view().w(px(600.0)).child(chart_of("Moves", now, true))
}

/// Without a pointer the tooltip is beside the row's value, and goes with it.
#[test]
fn with_the_keys_the_tooltip_goes_with_the_bar() {
    *KEYS.lock().unwrap() = State {
        rows: rows(8),
        ..first()
    };
    let (mut app, seen) = opened::<KeysPage>(600.0);
    app.press_key("Tab").unwrap();
    app.press_key("ArrowRight").unwrap();
    for _ in 0..30 {
        frame(&mut app, &seen);
    }
    let corner = bounds(&app, "label:Moves").origin;
    // The first bar's middle and its top, in the plot.
    let bar = |all: &[Shown]| {
        let r = bars_in(all)[0].0;
        [f32::midpoint(r[0], r[2]) - corner.x.0, r[1] - corner.y.0]
    };
    let now = shown(&app, &seen, "Moves");
    let at = at_row(&app, &seen, "Moves").expect("the hover shows");
    let from = [0, 1].map(|k| [at.tip.x, at.tip.y][k] - bar(&now)[k]);
    let mut heights = Vec::new();
    KEYS.lock().unwrap().most = Some(700.0);
    for i in 0..70 {
        let all = moment(&mut app, &seen, "Moves");
        let at = at_row(&app, &seen, "Moves").expect("the hover shows");
        let [x, y] = bar(&all);
        let off = [at.tip.x - x - from[0], at.tip.y - y - from[1]];
        assert!(off[0].abs() < 1.0, "frame {i}: {off:?}");
        // It stays in the plot, whose floor is near.
        let low = at.tip.y + at.tip.size[1] > 190.0;
        assert!(low || off[1].abs() < 1.0, "frame {i}: {off:?} {:?}", at.tip);
        heights.push(at.tip.y);
    }
    println!("{from:?} {heights:?}");
    assert!(heights.windows(2).any(|h| h[1] > h[0]), "{heights:?}");
}

/// Rows with a field that says which is which, and names that may be others or
/// the same.
#[component]
fn KeyedPage() -> impl IntoElement {
    let turns = signal(0);
    let of = move |label: &'static str| {
        let ids = move || match turns.get() {
            0 | 1 => vec![1.0, 2.0, 3.0, 4.0],
            _ => vec![4.0, 2.0, 3.0, 1.0],
        };
        let data = move || {
            let v = ids().iter().map(|id| id * 50.0).collect();
            Rows::from_columns(4, [("id".into(), ids()), ("v".into(), v)])
        };
        let name = move || {
            let turn = turns.get();
            RowText::from_fn(move |i| match turn {
                0 => format!("R{i}").into(),
                _ => "Same".into(),
            })
        };
        chart()
            .data(data)
            .x(name)
            .series(vec![ChartSeries::new("v", "Value")])
            .accessibility_label(label)
            .child(chart_bar())
    };
    let boxed = |label: &'static str, c: AnyElement| view().test_id(label).child(c);
    view()
        .w(px(600.0))
        .child(boxed("Keyed", any(of("Keyed").row_key(Some("id".into())))))
        .child(boxed("Named", any(of("Named"))))
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || turns.update(|n| *n += 1)),
        )
}

#[test]
fn a_row_is_known_by_its_key() {
    let (mut app, seen) = opened::<KeyedPage>(1200.0);
    let tall = |all: &[Shown]| {
        let bars = bars_in(all).into_iter();
        bars.map(|(r, _)| (r[0], r[3] - r[1])).collect::<Vec<_>>()
    };
    let near = |a: &[(f32, f32)], b: &[(f32, f32)]| {
        let pairs = a.iter().zip(b);
        a.len() == b.len()
            && pairs
                .into_iter()
                .all(|(a, b)| (a.0 - b.0).abs() < 0.5 && (a.1 - b.1).abs() < 0.5)
    };
    wait(&mut app, 100);
    let before = tall(&shown(&app, &seen, "Keyed"));
    assert_eq!(before.len(), 4, "{before:?}");
    // Other names: the rows are the same ones, and nothing moves. Without the
    // key they are other rows, which grow.
    app.press("label:Next").unwrap();
    let mut others = 0;
    for i in 0..30 {
        let now = tall(&moment(&mut app, &seen, "Keyed"));
        assert!(near(&now, &before), "frame {i}: {now:?}");
        others += usize::from(!near(&tall(&shown(&app, &seen, "Named")), &before));
    }
    assert!(others > 10, "{others}");
    wait(&mut app, 2_000);
    // The first and the last change places: each goes there with its height,
    // though they have one name. By their order alone the bars stay and are of
    // other heights.
    app.press("label:Next").unwrap();
    let mut between = 0;
    for i in 0..90 {
        let now = tall(&moment(&mut app, &seen, "Keyed"));
        let mut heights: Vec<_> = now.iter().map(|b| b.1).collect();
        heights.sort_by(f32::total_cmp);
        let whole = heights.len() == 4
            && heights
                .iter()
                .zip(&before)
                .all(|(h, b)| (h - b.1).abs() < 0.5);
        assert!(whole, "frame {i}: {now:?}");
        let places = now
            .iter()
            .all(|b| before.iter().any(|a| (a.0 - b.0).abs() < 0.5));
        between += usize::from(!places);
        let named = tall(&shown(&app, &seen, "Named"));
        let stay = named
            .iter()
            .zip(&before)
            .all(|(a, b)| (a.0 - b.0).abs() < 0.5);
        assert!(stay, "frame {i}: {named:?}");
    }
    assert!(between > 10, "{between}");
}

/// A chart whose scale follows its rows, with a line for the user to drag.
#[component]
fn DraggedPage() -> impl IntoElement {
    let most = signal(300.0);
    let data = move || {
        let v = (1..=6).map(|i| most.get() * f64::from(i) / 6.0).collect();
        Rows::from_columns(6, [("v".into(), v)])
    };
    let c = chart()
        .data(data)
        .x(move || RowText::from_fn(|i| format!("R{i}").into()))
        .series(vec![ChartSeries::new("v", "Value")])
        .accessibility_label("Dragged")
        .child(chart_axis().placement(Placement::Left))
        .child(chart_bar())
        .child(
            chart_reference_line()
                .label("Goal")
                .draggable(true)
                .default_value(Some(200.0)),
        );
    view()
        .w(px(600.0))
        .child(view().test_id("Dragged").child(c))
        .child(
            view()
                .label("Next")
                .size(px(10.0))
                .on_press(move || most.set(900.0)),
        )
}

#[test]
fn a_line_under_the_hand_stays_there_while_the_marks_move() {
    let (mut app, seen) = opened::<DraggedPage>(700.0);
    wait(&mut app, 100);
    let tag = |all: &[Shown]| {
        let is = |s: &&Shown| s.text.as_deref().is_some_and(|t| t.starts_with("Goal"));
        let s = all.iter().find(is).expect("the line has a tag");
        (s.at[1], s.text.clone().unwrap_or_default())
    };
    let first = tag(&shown(&app, &seen, "Dragged")).0;
    app.press("label:Next").unwrap();
    let mut from = first;
    for _ in 0..12 {
        from = tag(&moment(&mut app, &seen, "Dragged")).0;
    }
    assert!(from > first + 5.0, "the scale moves it: {first} {from}");
    let by = point(px(0.0), px(-40.0));
    app.drag_and_hold("label:Goal", by, DragOptions::default())
        .unwrap();
    let mut held = Vec::new();
    let mut heights = Vec::new();
    for _ in 0..40 {
        let all = moment(&mut app, &seen, "Dragged");
        held.push(tag(&all));
        heights.push(bars_in(&all)[0].0[1]);
    }
    println!("{from} {held:?}");
    println!("{heights:?}");
    let off = |y: f32| (y - held[0].0).abs();
    assert!(held.iter().all(|(y, _)| off(*y) < 0.5), "{held:?}");
    app.drop_held().unwrap();
    wait(&mut app, 2_000);
    let value = held[39].1.clone();
    assert_eq!(tag(&shown(&app, &seen, "Dragged")).1, value);
}

page_of!(BrokenPage, BROKEN, true);

/// The reference line leaves a bar's label free wherever that is by now, and is
/// whole where it is no more.
#[test]
fn a_line_breaks_off_where_the_labels_are_by_now() {
    *BROKEN.lock().unwrap() = State {
        rows: rows(9),
        mark: Mark::Labeled,
        ..first()
    };
    let (mut app, seen) = opened::<BrokenPage>(600.0);
    wait(&mut app, 100);
    let plot = bounds(&app, "label:Moves");
    let page = app.screen().layout_nodes();
    let page = page.iter().find(|n| n.test_id.as_deref() == Some("Moves"));
    let page = page.unwrap().bounds.origin;
    let left = plot.origin.x.0 - page.x.0;
    let high = plot.size.height.0 + 8.0;
    let mut struck = [0; 2];
    let check = |all: &[Shown], when: &str| {
        let line = all.iter().find(|s| s.text.as_deref() == Some("Goal 200"));
        let line = line.map(|s| s.at[1] + s.size[1] / 2.0).expect("a line");
        let mut pieces: Vec<_> = all
            .iter()
            .filter(|s| s.clips && (s.size[1] - high).abs() < 0.1)
            .map(|s| [s.at[0], s.at[0] + s.size[0]])
            .collect();
        pieces.sort_by(|a, b| a[0].total_cmp(&b[0]));
        // The bars' labels at the line's height, past those of the axis. A
        // label's view is its text and the gap to its bar.
        let at_line = |near: f32| -> Vec<[f32; 2]> {
            let all = all
                .iter()
                .filter(|s| s.text.as_ref().is_some_and(|t| t.parse::<f64>().is_ok()))
                .filter(|s| s.at[0] > left - 5.0 && s.size[1] > 18.0)
                .filter(|s| s.at[1] < line + near && line - near < s.at[1] + s.size[1] - 4.0);
            all.map(|s| [s.at[0], s.at[0] + s.size[0]]).collect()
        };
        // Those that touch it, and those that may, to a rounding.
        let (labels, close) = (at_line(0.5), at_line(2.0));
        for [a, b] in &labels {
            let free = pieces.iter().all(|p| p[1] <= a + 0.5 || p[0] >= b - 0.5);
            assert!(free, "{when}: {labels:?} {pieces:?}");
        }
        for gap in pieces.windows(2) {
            let [from, to] = [gap[0][1], gap[1][0]];
            let has = |l: &&[f32; 2]| from < l[1] && l[0] < to;
            assert!(
                close.iter().any(|l| has(&l)),
                "{when}: {close:?} {pieces:?}"
            );
        }
        labels.len()
    };
    struck[0] += check(&shown(&app, &seen, "Moves"), "at rest");
    let turns: [Turn; 4] = [
        |s| s.rows.reverse(),
        |s| s.rows.iter_mut().for_each(|r| r.1[0] = 500.0 - r.1[0]),
        |s| s.rows.retain(|r| r.0 != 3),
        |s| s.rows.insert(1, (40, [190.0; 3])),
    ];
    for (i, to) in turns.into_iter().enumerate() {
        turn(&mut app, &BROKEN, to);
        for k in 0..80 {
            let all = moment(&mut app, &seen, "Moves");
            struck[1] += check(&all, &format!("turn {i}, frame {k}"));
        }
        wait(&mut app, 2_000);
    }
    println!("{struck:?} labels on the line");
    assert!(struck[1] > 100, "{struck:?}");
}

page_of!(BandPage, BAND, true);

/// The band at the user's row is around the row's bar in every frame, also
/// while the bar waits for those before it to go.
#[test]
fn the_band_at_the_row_stays_around_its_bar() {
    *BAND.lock().unwrap() = State {
        rows: rows(9),
        ..first()
    };
    let (mut app, seen) = opened::<BandPage>(600.0);
    aim(&mut app, [420, 60]);
    for _ in 0..30 {
        frame(&mut app, &seen);
    }
    let corner = bounds(&app, "label:Moves").origin.x.0;
    let on = |all: &[Shown], at: &AtRow| {
        let center = at.cross.center()[0] + corner;
        let bars = bars_in(all)
            .into_iter()
            .map(|(r, _)| f32::midpoint(r[0], r[2]));
        bars.map(|x| (x - center).abs()).fold(f32::MAX, f32::min)
    };
    let at = at_row(&app, &seen, "Moves").expect("the hover shows");
    assert!(on(&shown(&app, &seen, "Moves"), &at) < 0.6);
    // The rows after the new last ones keep their index, and move aside.
    let turns: [Turn; 2] = [|s| s.rows.push((30, [250.0; 3])), |s| s.rows.truncate(9)];
    for (n, to) in turns.into_iter().enumerate() {
        turn(&mut app, &BAND, to);
        let mut most = 0.0_f32;
        for i in 0..80 {
            let all = moment(&mut app, &seen, "Moves");
            let at = at_row(&app, &seen, "Moves").expect("the hover shows");
            let off = on(&all, &at);
            assert!(off < 1.5, "turn {n}, frame {i}: {off}");
            most = most.max(off);
        }
        println!("turn {n}: at most {most} points off");
        wait(&mut app, 2_000);
    }
}
